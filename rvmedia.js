/* rvmedia.js - voice: hold to record, release to lock; custom audio player; in-chat previews */
(function(){
if(window.__rvMedia)return; window.__rvMedia=1;

function ar(){try{return lang==='ar'}catch(e){return false}}
function T(a,b){return ar()?a:b}
function fmt(s){s=Math.max(0,Math.round(s||0));var m=Math.floor(s/60),x=s%60;return m+':'+(x<10?'0':'')+x}
function mk(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
function q(s,r){return (r||document).querySelector(s)}
function qa(s,r){return [].slice.call((r||document).querySelectorAll(s))}

var SVG_PLAY='<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>';
var SVG_PAUSE='<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
var SVG_MIC='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M8 22h8"/></svg>';

/* ---------- styles ---------- */
(function(){
  if(document.getElementById('rvmedia-css'))return;
  var s=document.createElement('style');s.id='rvmedia-css';
  s.textContent=[
    '.rvvp{display:flex;align-items:center;gap:9px;min-width:186px;max-width:100%}',
    '.rvvp-play{width:34px;height:34px;flex:none;border:0;border-radius:50%;background:#7c3aed;color:#fff;display:grid;place-items:center;padding:0;cursor:pointer;box-shadow:0 2px 8px #0003}',
    '.rvvp-play:active{transform:scale(.94)}',
    '.rvvp-track{position:relative;flex:1;height:4px;min-width:60px;border-radius:2px;background:#ffffff3d;cursor:pointer;touch-action:none}',
    '.rvvp-fill{position:absolute;inset:0 auto 0 0;width:0;border-radius:2px;background:#d7c9ff}',
    '.rvvp-time{font-size:11px;line-height:1;opacity:.85;font-variant-numeric:tabular-nums;white-space:nowrap;direction:ltr}',
    '.dmlog .rvvoice{display:flex;flex-direction:column;gap:6px;min-width:200px}',
    '.dmlog .rvvoice .voicelabel{display:flex;align-items:center;gap:5px;font-size:12px;opacity:.85}',
    '.dmlog .rvimg{cursor:zoom-in;display:block;line-height:0}',
    '.dmlog .rvfile{display:flex;align-items:center;gap:10px;min-width:200px;max-width:250px;padding:8px 10px;border-radius:12px;background:#ffffff1f;cursor:pointer}',
    '.dmlog .rvfile:active{background:#ffffff33}',
    '.dmlog .rvfile-ic{width:34px;height:34px;flex:none;border-radius:9px;background:#7c3aed;color:#fff;display:grid;place-items:center;font-size:11px;font-weight:700}',
    '.dmlog .rvfile-tx{min-width:0;display:flex;flex-direction:column;gap:2px}',
    '.dmlog .rvfile-nm{font-size:13px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.dmlog .rvfile-sb{font-size:11px;opacity:.7}',
    '.rvlight{position:fixed;inset:0;z-index:99999;background:#000e;display:flex;align-items:center;justify-content:center;padding:14px}',
    '.rvlight img{max-width:100%;max-height:88vh;border-radius:14px}',
    '.rvlight-frame{width:100%;height:86vh;border:0;border-radius:14px;background:#fff}',
    '.rvlight-x{position:absolute;top:14px;inset-inline-end:14px;width:38px;height:38px;border:0;border-radius:50%;background:#ffffff26;color:#fff;font-size:17px;cursor:pointer}',
    '.rvlight-note{color:#fff;font-size:13px;opacity:.85;text-align:center;max-width:320px;line-height:1.6}',
    '.rvrecbar{display:flex;align-items:center;gap:10px;margin:6px 0 4px;padding:8px 10px;border-radius:16px;background:#1b1740;border:1px solid #ffffff1f}',
    '.rvrecbar.rec{border-color:#dc262655}',
    '.rvrecbar .rvvp{flex:1}',
    '.rvrec-dot{width:10px;height:10px;flex:none;border-radius:50%;background:#dc2626;animation:rvpulse 1s infinite}',
    '@keyframes rvpulse{50%{opacity:.25}}',
    '.rvrec-timer{font-variant-numeric:tabular-nums;font-size:13px;font-weight:700;color:#fff;min-width:38px}',
    '.rvrec-hint{font-size:11.5px;color:#cfc7ee;flex:1;text-align:start}',
    '.rvrec-x{width:32px;height:32px;flex:none;border:0;border-radius:50%;background:#ffffff1a;color:#fff;font-size:15px;cursor:pointer}',
    '.rvrec-send{height:32px;flex:none;border:0;border-radius:16px;padding:0 16px;background:linear-gradient(135deg,#8b5cf6,#6d28d9);color:#fff;font-weight:700;font-size:13px;cursor:pointer}',
    '#dmrecord.rvholding{background:#dc2626!important;color:#fff!important}',
    '#dmrecord{touch-action:none}'
  ].join('');
  document.head.appendChild(s);
})();

/* ---------- audio player ---------- */
function player(src,cls){
  var w=mk('div','rvvp'+(cls?' '+cls:''));
  var b=mk('button','rvvp-play',SVG_PLAY); b.type='button'; b.setAttribute('aria-label',T('تشغيل','Play'));
  var tr=mk('div','rvvp-track'), fi=mk('div','rvvp-fill'); tr.appendChild(fi);
  var tm=mk('span','rvvp-time','0:00');
  w.appendChild(b); w.appendChild(tr); w.appendChild(tm);
  var a=new Audio(); a.preload='metadata'; a.src=src;
  w.__audio=a;
  function total(){return (isFinite(a.duration)&&a.duration>0)?a.duration:null}
  a.addEventListener('loadedmetadata',function(){var d=total(); if(d)tm.textContent=fmt(d)});
  a.addEventListener('timeupdate',function(){var d=total(); fi.style.width=d?(a.currentTime/d*100)+'%':'0%'; tm.textContent=fmt(a.currentTime)+(d?' / '+fmt(d):'')});
  a.addEventListener('ended',function(){b.innerHTML=SVG_PLAY;fi.style.width='0%';var d=total();tm.textContent=fmt(d);a.currentTime=0});
  a.addEventListener('pause',function(){b.innerHTML=SVG_PLAY});
  a.addEventListener('play',function(){b.innerHTML=SVG_PAUSE});
  b.onclick=function(e){
    e.preventDefault(); e.stopPropagation();
    if(a.paused){
      try{var o=window.__rvPlaying; if(o&&o!==a)o.pause()}catch(_){}
      window.__rvPlaying=a;
      var p=a.play(); if(p&&p.catch)p.catch(function(){});
    } else a.pause();
  };
  function seekAt(x){
    var r=tr.getBoundingClientRect(); if(!r.width)return;
    var p=Math.min(1,Math.max(0,(x-r.left)/r.width));
    var d=total(); if(d){a.currentTime=p*d; fi.style.width=(p*100)+'%'; tm.textContent=fmt(a.currentTime)+' / '+fmt(d)}
  }
  var drag=false;
  tr.addEventListener('pointerdown',function(e){drag=true;e.preventDefault();e.stopPropagation();try{tr.setPointerCapture(e.pointerId)}catch(_){};seekAt(e.clientX)});
  tr.addEventListener('pointermove',function(e){if(drag){e.preventDefault();seekAt(e.clientX)}});
  tr.addEventListener('pointerup',function(){drag=false});
  tr.addEventListener('pointercancel',function(){drag=false});
  return w;
}

/* ---------- lightbox ---------- */
function closeLight(){var d=q('.rvlight'); if(d)d.remove()}
function lightbox(src,kind,name){
  closeLight();
  var d=mk('div','rvlight');
  d.addEventListener('click',function(e){if(e.target===d)closeLight()});
  if(kind==='img'){
    var im=mk('img'); im.src=src; im.alt=name||''; d.appendChild(im);
  }else if(kind==='pdf'){
    var f=mk('iframe','rvlight-frame'); f.src=src; d.appendChild(f);
  }else{
    var n=mk('div','rvlight-note',(name?('<b>'+esc(name)+'</b><br>'):'')+T('معاينة النوع ده مش متاحة جوه الشات.','This file type can\'t be previewed inside the chat.'));
    d.appendChild(n);
  }
  var x=mk('button','rvlight-x','✕'); x.type='button'; x.setAttribute('aria-label',T('إغلاق','Close')); x.onclick=closeLight;
  d.appendChild(x);
  document.body.appendChild(d);
}
function esc(s){return String(s==null?'':s).replace(/[<>&"]/g,function(c){return {'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]})}

/* ---------- rewrite rendered attachments ---------- */
function kindOf(type,name){
  var t=(type||'').toLowerCase(), n=(name||'').toLowerCase();
  if(t.indexOf('image/')===0||/\.(png|jpe?g|webp|gif|avif)$/.test(n))return 'img';
  if(t.indexOf('pdf')>-1||/\.pdf$/.test(n))return 'pdf';
  if(t.indexOf('audio/')===0)return 'audio';
  return 'file';
}
function iconFor(name,type){
  var n=(name||'').toLowerCase();
  if(/\.pdf$/.test(n)||(type||'').indexOf('pdf')>-1)return 'PDF';
  if(/\.(docx?|rtf)$/.test(n))return 'DOC';
  if(/\.(xlsx?|csv)$/.test(n))return 'XLS';
  if(/\.(zip|rar|7z)$/.test(n))return 'ZIP';
  return 'FILE';
}

function fixAudio(au){
  if(au.dataset.rvP)return; au.dataset.rvP='1';
  var src=au.getAttribute('src'); if(!src)return;
  var wrap=au.closest('.voicebubble')||au.parentNode;
  var p=player(src);
  au.style.display='none';
  au.setAttribute('aria-hidden','true');
  if(wrap&&wrap.classList){wrap.classList.add('rvvoice');}
  var lab=wrap?wrap.querySelector('.voicelabel'):null;
  if(lab)lab.innerHTML=SVG_MIC+' <span>'+T('رسالة صوتية','Voice message')+'</span>';
  if(wrap)wrap.appendChild(p);
}
function fixImageLink(a){
  if(a.dataset.rvP)return; a.dataset.rvP='1';
  var im=a.querySelector('img'); if(!im)return;
  var src=im.getAttribute('src');
  var holder=mk('span','rvimg');
  im.removeAttribute('loading');
  holder.appendChild(im);
  holder.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();lightbox(src,'img',im.getAttribute('alt')||'')});
  a.replaceWith(holder);
}
function fixFileLink(a){
  if(a.dataset.rvP)return; a.dataset.rvP='1';
  var href=a.getAttribute('href'); if(!href)return;
  var name=(a.textContent||'').replace(/^[^\w\u0600-\u06FF]+/,'').trim()||T('ملف','File');
  var k=kindOf('',name);
  var c=mk('div','rvfile');
  c.innerHTML='<span class="rvfile-ic">'+iconFor(name)+'</span><span class="rvfile-tx"><span class="rvfile-nm">'+esc(name)+'</span><span class="rvfile-sb">'+T('اضغط للمعاينة','Tap to preview')+'</span></span>';
  c.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();lightbox(href,k,name)});
  a.replaceWith(c);
}
function sweep(root){
  root=root||document;
  if(!root.querySelectorAll)return;
  qa('.dmlog audio[controls],.dmlog .voicebubble audio',root).forEach(fixAudio);
  qa('.dmlog .dmbubble a[href] img',root).forEach(function(im){var a=im.closest('a[href]'); if(a)fixImageLink(a)});
  qa('.dmlog .dmbubble a[href]',root).forEach(function(a){ if(!a.dataset.rvP)fixFileLink(a) });
}

/* ---------- voice recorder: hold to record, release to lock ---------- */
var rec=null,stream=null,chunks=[],t0=0,tick=null,blobUrl=null,voiceFile=null;
var pressing=false,starting=false,pendingStop=false,MAXMS=120000;

function micOK(){return !!(window.MediaRecorder&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)}
function errBox(msg){var e=q('#dmerr'); if(e)e.textContent=msg}

function barHost(){
  var room=q('.dmroom'); if(!room)return null;
  var b=document.getElementById('rvrecbar');
  if(b&&room.contains(b))return b;
  b=mk('div','rvrecbar'); b.id='rvrecbar';
  var comp=room.querySelector('.dmcompose');
  if(comp&&comp.parentNode)comp.parentNode.insertBefore(b,comp); else room.appendChild(b);
  return b;
}
function clearBar(){
  var b=document.getElementById('rvrecbar'); if(b)b.remove();
  if(tick){clearInterval(tick);tick=null}
}

function paintRecording(){
  var b=barHost(); if(!b)return;
  b.className='rvrecbar rec';
  b.innerHTML='<span class="rvrec-dot"></span><span class="rvrec-timer" id="rvrectimer">0:00</span><span class="rvrec-hint">'+T('بيسجل… سيب إيدك لما تخلص','Recording… release to lock')+'</span>';
  if(tick)clearInterval(tick);
  tick=setInterval(function(){
    var el=document.getElementById('rvrectimer');
    if(el)el.textContent=fmt((Date.now()-t0)/1000);
    if(Date.now()-t0>MAXMS)stopRec();
  },200);
}

function paintLocked(file){
  var b=barHost(); if(!b)return;
  b.className='rvrecbar locked';
  if(blobUrl){try{URL.revokeObjectURL(blobUrl)}catch(e){}}
  blobUrl=URL.createObjectURL(file);
  b.innerHTML='';
  var x=mk('button','rvrec-x','✕'); x.type='button'; x.setAttribute('aria-label',T('إلغاء','Cancel'));
  var p=player(blobUrl);
  var s=mk('button','rvrec-send',T('إرسال','Send')); s.type='button';
  b.appendChild(x); b.appendChild(p); b.appendChild(s);
  x.onclick=function(e){e.preventDefault();cancelVoice()};
  s.onclick=function(e){e.preventDefault();sendVoice(file)};
}

async function startRec(){
  if(rec||starting||!micOK())return;
  starting=true; errBox('');
  var st;
  try{ st=await navigator.mediaDevices.getUserMedia({audio:true}) }
  catch(e){ starting=false; pressing=false; errBox(T('مش قادر أوصل للمايك. اسمح للتسجيل وجرب تاني.','Can\'t reach the microphone. Allow recording and try again.')); return }
  starting=false;
  if(!pressing){ st.getTracks().forEach(function(t){t.stop()}); return }
  stream=st;
  var mt='';
  try{ mt=['audio/webm;codecs=opus','audio/mp4','audio/webm','audio/ogg'].filter(function(t){return MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t)})[0]||'' }catch(e){}
  var opt={audioBitsPerSecond:96000}; if(mt)opt.mimeType=mt;
  try{ rec=new MediaRecorder(st,opt) }catch(e){ try{ rec=new MediaRecorder(st) }catch(e2){ errBox(T('التسجيل مش متاح على المتصفح ده.','Recording is not available in this browser.')); return } }
  chunks=[];
  rec.ondataavailable=function(e){if(e.data&&e.data.size)chunks.push(e.data)};
  rec.onstop=function(){ finishRec() };
  t0=Date.now();
  rec.start();
  try{ dmRecorder=rec; dmStream=st }catch(e){}
  paintRecording();
  var btn=document.getElementById('dmrecord'); if(btn)btn.classList.add('rvholding');
  if(pendingStop){ pendingStop=false; stopRec() }
}

function stopRec(){
  if(!rec)return;
  var btn=document.getElementById('dmrecord'); if(btn)btn.classList.remove('rvholding');
  if(tick){clearInterval(tick);tick=null}
  try{ if(rec.state!=='inactive')rec.stop() }catch(e){ finishRec() }
}

function finishRec(){
  var dur=Date.now()-t0;
  try{ if(stream)stream.getTracks().forEach(function(t){t.stop()}) }catch(e){}
  try{ dmRecorder=null; dmStream=null }catch(e){}
  var type=(rec&&rec.mimeType?rec.mimeType.split(';')[0]:'')||'audio/webm';
  rec=null;
  var blob=new Blob(chunks,{type:type}); chunks=[];
  if(!blob.size||dur<700){
    clearBar(); errBox(T('التسجيل قصير جدًا، اضغط ودوس شوية.','Too short. Press and hold a bit longer.')); return;
  }
  var ext=type.indexOf('mp4')>-1?'m4a':(type.indexOf('ogg')>-1?'ogg':'webm');
  voiceFile=new File([blob],'voice-'+Date.now()+'.'+ext,{type:type});
  paintLocked(voiceFile);
}

function cancelVoice(){
  try{ if(blobUrl){URL.revokeObjectURL(blobUrl);blobUrl=null} }catch(e){}
  voiceFile=null;
  try{ dmVoice=null }catch(e){}
  try{ if(rec&&rec.state!=='inactive')rec.stop() }catch(e){}
  clearBar();
  errBox('');
}

async function sendVoice(file){
  var b=document.getElementById('rvrecbar');
  try{ dmVoice=file }catch(e){
    errBox(T('مش قادر أجهز التسجيل للإرسال.','Could not prepare the recording to send.')); return;
  }
  var s=b?b.querySelector('.rvrec-send'):null; if(s){s.disabled=true;s.textContent=T('بيتبعت…','Sending…')}
  try{
    if(typeof window.send==='function') await window.send();
  }catch(e){}
  var still=null;
  try{ still=dmVoice }catch(e){}
  if(!still){
    voiceFile=null;
    try{ if(blobUrl){URL.revokeObjectURL(blobUrl);blobUrl=null} }catch(e){}
    clearBar();
  }else{
    if(s){s.disabled=false;s.textContent=T('إرسال','Send')}
    errBox(T('الإرسال ماحصلش. جرّب تاني.','The send did not go through. Try again.'));
  }
}

function onDown(e){
  var b=e.target&&e.target.closest&&e.target.closest('#dmrecord');
  if(!b)return;
  if(rec||starting){ e.preventDefault(); e.stopPropagation(); return }
  e.preventDefault(); e.stopPropagation();
  pressing=true;
  startRec();
}
function onUp(e){
  if(!pressing&&!rec&&!starting)return;
  var wasHolding=document.getElementById('dmrecord');
  if(wasHolding)wasHolding.classList.remove('rvholding');
  pressing=false;
  if(starting){ pendingStop=true; return }
  if(rec) stopRec();
}

/* ---------- wiring ---------- */
function bindRecBtn(){
  var b=document.getElementById('dmrecord');
  if(!b||b.dataset.rvHold)return;
  b.dataset.rvHold='1';
  b.removeAttribute('onclick');
  b.setAttribute('aria-label',T('اضغط باستمرار لتسجيل رسالة صوتية','Press and hold to record a voice message'));
}
window.addEventListener('pointerdown',onDown,true);
window.addEventListener('pointerup',onUp,true);
window.addEventListener('pointercancel',onUp,true);
window.addEventListener('touchend',function(e){ if(pressing||rec||starting){ /* pointerup usually fires; this is a safety net */ } },true);

try{
  var mo=new MutationObserver(function(muts){
    var needBind=false,needSweep=false;
    for(var i=0;i<muts.length;i++){
      var a=muts[i].addedNodes||[];
      for(var j=0;j<a.length;j++){
        var n=a[j];
        if(n.nodeType!==1)continue;
        if(n.id==='dmrecord'||(n.querySelector&&n.querySelector('#dmrecord')))needBind=true;
        if(n.classList&&(n.classList.contains('dmlog')||n.classList.contains('dmentry')))needSweep=true;
        if(n.querySelector&&n.querySelector('.dmlog,.dmentry'))needSweep=true;
      }
    }
    if(needBind)bindRecBtn();
    if(needSweep)sweep(document);
  });
  mo.observe(document.documentElement,{childList:true,subtree:true});
}catch(e){}

function boot(){ bindRecBtn(); sweep(document) }
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot); else boot();
setTimeout(boot,600);
setTimeout(boot,1600);
window.rvMedia={player:player,lightbox:lightbox,sweep:sweep,previewVoice:function(f){paintLocked(f)}};
})();
