/*!
 * cv-extract.js - turn an uploaded CV into clean plain text, entirely in the browser.
 * No server, no paid API, no AI model. PDFs go through pdf.js; DOCX is unzipped with the
 * platform's own DecompressionStream; TXT/RTF are decoded directly.
 *
 *   import { extractCvText, EXTRACTOR_VERSION } from './cv-extract.js';
 *   const r = await extractCvText(file, { pdfjs });        // pdfjs optional, see below
 *   if (r.ok) await sb.rpc('ats_save_cv_text', { p_application_id: id, p_text: r.text, p_pages: r.pages, p_extractor: r.extractor });
 *
 * pdf.js is the only outside code. Either hand it in (recommended: vendor pdf.min.mjs in the
 * repo and `import * as pdfjs from './vendor/pdf.min.mjs'`) or let the module import it from
 * the CDN in opts.pdfjsUrl. The worker URL follows the same choice.
 */

export const EXTRACTOR_VERSION = 'cv-extract 1.0.0';
export const MAX_CHARS = 200000;      // matches the check constraint on application_cv_text.content
export const MAX_BYTES = 15 * 1024 * 1024;
export const DEFAULT_PDFJS_URL = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs';
export const DEFAULT_PDFJS_WORKER = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs';

const utf8 = new TextDecoder('utf-8');
const cp1256 = new TextDecoder('windows-1256');

/* ------------------------------------------------------------------ public entry point */

export async function extractCvText(file, opts = {}) {
  const out = { ok: false, text: '', kind: 'unknown', pages: null, chars: 0, truncated: false,
                warnings: [], error: null, extractor: EXTRACTOR_VERSION };
  try {
    if (!file) { out.error = 'no_file'; return out; }
    if (file.size > MAX_BYTES) { out.error = 'too_large'; return out; }

    const buf = await file.arrayBuffer();
    const name = (opts.filename || file.name || '').toLowerCase();
    const kind = detectKind(buf, name);
    out.kind = kind;

    if (kind === 'pdf') return await fromPdf(buf, out, opts);
    if (kind === 'docx') return await fromDocx(buf, out);
    if (kind === 'doc') { out.error = 'legacy_doc'; out.warnings.push('Word 97-2003 (.doc) cannot be read in the browser; ask for PDF or DOCX.'); return out; }
    if (kind === 'rtf') return finish(out, rtfToText(utf8.decode(buf)));
    if (kind === 'txt') return finish(out, decodeText(buf));
    if (kind === 'image') { out.error = 'image_no_ocr'; out.warnings.push('Scanned image: no text layer. This build has no OCR.'); return out; }
    out.error = 'unsupported';
    return out;
  } catch (e) {
    out.error = e && e.name === 'PasswordException' ? 'pdf_password' : 'failed';
    out.warnings.push(String(e && e.message ? e.message : e).slice(0, 300));
    return out;
  }
}

export function detectKind(buf, name = '') {
  const b = new Uint8Array(buf.slice(0, 8));
  const sig = String.fromCharCode(...b);
  if (sig.startsWith('%PDF')) return 'pdf';
  if (b[0] === 0x50 && b[1] === 0x4b) return 'docx';            // PK zip: only .docx is expected here
  if (sig.startsWith('{\\rtf')) return 'rtf';
  if (b[0] === 0xff && b[1] === 0xd8) return 'image';
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'image';
  if (name.endsWith('.doc')) return 'doc';
  if (name.endsWith('.pdf')) return 'pdf';
  if (name.endsWith('.docx')) return 'docx';
  if (name.endsWith('.rtf')) return 'rtf';
  if (name.endsWith('.txt') || name.endsWith('.md') || name === '') return 'txt';
  return 'unknown';
}

/* ------------------------------------------------------------------ pdf */

async function loadPdfjs(opts) {
  let lib = opts.pdfjs;
  if (!lib) lib = await import(opts.pdfjsUrl || DEFAULT_PDFJS_URL);
  lib = lib.default && lib.default.getDocument ? lib.default : lib;
  if (!lib.GlobalWorkerOptions.workerSrc) {
    lib.GlobalWorkerOptions.workerSrc = opts.pdfjsWorkerUrl || DEFAULT_PDFJS_WORKER;
  }
  return lib;
}

async function fromPdf(buf, out, opts) {
  const pdfjs = await loadPdfjs(opts);
  const doc = await pdfjs.getDocument({
    data: new Uint8Array(buf),
    isEvalSupported: false,
    disableFontFace: true,
    useSystemFonts: false,
    verbosity: 0,
  }).promise;

  out.pages = doc.numPages;
  const pageTexts = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p);
    const tc = await page.getTextContent();
    pageTexts.push(itemsToText(tc.items));
    page.cleanup();
  }
  const text = pageTexts.join('\n\n');
  if (text.replace(/\s/g, '').length < 20) {
    out.warnings.push('No text layer in this PDF (probably a scan or an image-only export). No OCR in this build.');
  }
  return finish(out, text);
}

// Rebuild lines from pdf.js text items: group by baseline y, order by x.
function itemsToText(items) {
  const lines = [];
  let cur = null;
  for (const it of items) {
    if (typeof it.str !== 'string') continue;
    const y = Math.round((it.transform ? it.transform[5] : 0) * 2) / 2;
    if (!cur || Math.abs(cur.y - y) > 1.5) {
      cur = { y, parts: [] };
      lines.push(cur);
    }
    cur.parts.push({ x: it.transform ? it.transform[4] : 0, s: it.str });
    if (it.hasEOL) cur = null;
  }
  return lines
    .map(l => l.parts.sort((a, b) => a.x - b.x).map(p => p.s).join('')
      .replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('\n');
}

/* ------------------------------------------------------------------ docx */

async function fromDocx(buf, out) {
  const entries = await unzip(buf);
  const doc = entries['word/document.xml'];
  if (!doc) { out.error = 'not_a_docx'; return out; }
  let xml = utf8.decode(doc);
  const extra = ['word/footnotes.xml', 'word/endnotes.xml']
    .map(k => entries[k]).filter(Boolean)
    .map(e => docxXmlToText(utf8.decode(e))).join('\n').trim();
  let text = docxXmlToText(xml);
  if (extra) text += '\n\n' + extra;
  return finish(out, text);
}

export function docxXmlToText(xml) {
  let s = xml
    .replace(/>\s*\n\s*</g, '><')                       // pretty-printed XML: whitespace between tags is not content
    .replace(/<w:instrText[\s\S]*?<\/w:instrText>/gi, '')
    .replace(/<w:delText[\s\S]*?<\/w:delText>/gi, '')
    .replace(/<w:tab\b[^>]*\/>/gi, '\t')
    .replace(/<w:(br|cr)\b[^>]*\/>/gi, '\n')
    .replace(/<\/w:p>/gi, '\n')
    .replace(/<\/w:tc>/gi, '\t')
    .replace(/<\/w:tr>/gi, '\n')
    .replace(/<a:br\b[^>]*\/>/gi, '\n')
    .replace(/<[^>]+>/g, '');
  return decodeXmlEntities(s);
}

function decodeXmlEntities(s) {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => safeChar(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => safeChar(parseInt(d, 10)))
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&');
}

function safeChar(n) {
  try { return Number.isFinite(n) && n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : ''; }
  catch { return ''; }
}

// Minimal ZIP reader: central directory -> local headers -> stored or deflate-raw entries.
export async function unzip(buf) {
  const dv = new DataView(buf);
  const u8 = new Uint8Array(buf);
  let eocd = -1;
  for (let i = u8.length - 22; i >= Math.max(0, u8.length - 65558); i--) {
    if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error('not a zip file');
  const count = dv.getUint16(eocd + 10, true);
  let off = dv.getUint32(eocd + 16, true);
  const files = {};
  for (let n = 0; n < count; n++) {
    if (dv.getUint32(off, true) !== 0x02014b50) break;
    const method = dv.getUint16(off + 10, true);
    const csize = dv.getUint32(off + 20, true);
    const nameLen = dv.getUint16(off + 28, true);
    const extraLen = dv.getUint16(off + 30, true);
    const commentLen = dv.getUint16(off + 32, true);
    const localOff = dv.getUint32(off + 42, true);
    const name = utf8.decode(u8.subarray(off + 46, off + 46 + nameLen));
    off += 46 + nameLen + extraLen + commentLen;

    const lnameLen = dv.getUint16(localOff + 26, true);
    const lextraLen = dv.getUint16(localOff + 28, true);
    const start = localOff + 30 + lnameLen + lextraLen;
    const raw = u8.subarray(start, start + csize);
    if (method === 0) files[name] = raw;
    else if (method === 8) files[name] = await inflateRaw(raw);
    // any other method (rare in docx) is skipped
  }
  return files;
}

async function inflateRaw(bytes) {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('This browser cannot unzip DOCX (needs DecompressionStream, Safari 16.4+). Ask for a PDF.');
  }
  const ds = new DecompressionStream('deflate-raw');
  const stream = new Blob([bytes]).stream().pipeThrough(ds);
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

/* ------------------------------------------------------------------ txt / rtf */

function decodeText(buf) {
  const bytes = new Uint8Array(buf);
  const utf = utf8.decode(bytes);
  if (!utf.includes('\uFFFD')) return utf;
  const arabic = cp1256.decode(bytes);      // legacy Windows-Arabic files
  return arabic.includes('\uFFFD') ? utf : arabic;
}

function rtfToText(rtf) {
  return rtf
    .replace(/\\'([0-9a-f]{2})/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/\\u(-?\d+)\??/g, (_, d) => safeChar(parseInt(d, 10) < 0 ? parseInt(d, 10) + 65536 : parseInt(d, 10)))
    .replace(/\\par[d]?\b/g, '\n')
    .replace(/\\tab\b/g, '\t')
    .replace(/\\[a-z]+-?\d*\s?/gi, '')
    .replace(/[{}]/g, '');
}

/* ------------------------------------------------------------------ cleaning */

function finish(out, raw) {
  let text = String(raw || '')
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\u00A0/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  if (text.length > MAX_CHARS) {
    text = text.slice(0, MAX_CHARS);
    out.truncated = true;
    out.warnings.push('Text cut at ' + MAX_CHARS + ' characters.');
  }
  out.text = text;
  out.chars = text.length;
  out.ok = text.replace(/\s/g, '').length >= 20;
  if (!out.ok && !out.error) out.error = 'no_text';
  return out;
}
