/*!
 * Recrova Talent - candidate pipeline board
 * Drop-in module. No framework, no build step, no dependency other than a
 * Supabase client you pass in (or your own data source object).
 *
 * Design rules baked in:
 *   - Zero re-render: the board is built once. A move touches one card node
 *     and two counters. Nothing else in the page is touched.
 *   - Zero layout shift: cards and columns have fixed dimensions; every text
 *     line is one line with ellipsis; the board height is fixed.
 *   - One settled value: the stage chip on a card is written once, from the
 *     same stage id that is sent to the server. There is no "pending" state
 *     and no second write of the label when the response arrives.
 *   - RTL Arabic, mobile first: stage pills + one column on a phone, columns
 *     side by side on desktop. Drag works on both; tap-to-move is always there.
 *
 * Usage:
 *   const board = RVPipelineBoard.create({
 *     el: document.getElementById('pipeline'),
 *     jobId: 8,
 *     lang: 'ar',
 *     source: RVPipelineBoard.supabaseSource(sb)
 *   });
 *   board.load();
 *
 * See INTEGRATION.md for the DOM contract and the exact DB calls.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else if (typeof define === 'function' && define.amd) define([], factory);
  else root.RVPipelineBoard = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var L = {
    ar: {
      board: 'لوحة المتقدمين',
      stages: 'المراحل',
      empty: 'لا يوجد متقدمون في هذه المرحلة',
      noHeadline: 'بلا مسمى وظيفي',
      cv: 'السيرة',
      cvTitle: 'فتح السيرة الذاتية',
      move: 'نقل',
      moveTitle: 'نقل إلى مرحلة',
      cancel: 'إلغاء',
      close: 'إغلاق',
      current: 'الحالية',
      unrated: 'غير مقيّم',
      rated: 'التقييم',
      rate: 'تقييم',
      rateTitle: 'تقييم المتقدم وملاحظاته',
      secRate: 'التقييم',
      secNotes: 'ملاحظات',
      secStage: 'نقل إلى مرحلة',
      noNotes: 'لا توجد ملاحظات بعد',
      notePlaceholder: 'اكتب ملاحظة قصيرة عن المتقدم',
      noteSave: 'حفظ الملاحظة',
      noteSaving: 'جارٍ الحفظ',
      noteSaved: 'تم حفظ الملاحظة',
      errNote: 'تعذر حفظ الملاحظة',
      errRate: 'تعذر حفظ التقييم',
      starTitle: 'تقييم {n} من ٥',
      retry: 'إعادة المحاولة',
      errMove: 'تعذر نقل المتقدم',
      errLoad: 'تعذر تحميل المتقدمين',
      loading: 'جارٍ التحميل',
      moved: 'تم نقل {name} إلى {stage}',
      of: 'من'
    },
    en: {
      board: 'Applicants pipeline',
      stages: 'Stages',
      empty: 'No applicants in this stage',
      noHeadline: 'No headline',
      cv: 'CV',
      cvTitle: 'Open CV',
      move: 'Move',
      moveTitle: 'Move to stage',
      cancel: 'Cancel',
      close: 'Close',
      current: 'current',
      unrated: 'Not rated',
      rated: 'Rating',
      rate: 'Rate',
      rateTitle: 'Rate this applicant and add notes',
      secRate: 'Rating',
      secNotes: 'Notes',
      secStage: 'Move to stage',
      noNotes: 'No notes yet',
      notePlaceholder: 'Write a short note about this applicant',
      noteSave: 'Save note',
      noteSaving: 'Saving',
      noteSaved: 'Note saved',
      errNote: 'Could not save the note',
      errRate: 'Could not save the rating',
      starTitle: 'Rate {n} of 5',
      retry: 'Retry',
      errMove: 'Could not move the applicant',
      errLoad: 'Could not load applicants',
      loading: 'Loading',
      moved: '{name} moved to {stage}',
      of: 'of'
    }
  };

  var SVG_NS = 'http://www.w3.org/2000/svg';

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function svg(path, size) {
    var s = document.createElementNS(SVG_NS, 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('width', size || 14);
    s.setAttribute('height', size || 14);
    s.setAttribute('aria-hidden', 'true');
    s.setAttribute('focusable', 'false');
    var p = document.createElementNS(SVG_NS, 'path');
    p.setAttribute('d', path);
    p.setAttribute('fill', 'currentColor');
    s.appendChild(p);
    return s;
  }

  var ICON = {
    check: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1.2 14.2-4-4 1.4-1.4 2.6 2.6 5.4-5.4 1.4 1.4-6.8 6.8z',
    doc: 'M6 2h8l4 4v16H6V2zm7 1.5V7h3.5L13 3.5zM8 11h8v1.6H8V11zm0 3.4h8v1.6H8v-1.6z',
    swap: 'M7 7h10l-3-3 1.4-1.4L20.8 8l-5.4 5.4L14 12l3-3H7V7zm10 10H7l3 3-1.4 1.4L3.2 16l5.4-5.4L10 12l-3 3h10v2z',
    drag: 'M9 5h2v2H9V5zm4 0h2v2h-2V5zM9 9h2v2H9V9zm4 0h2v2h-2V9zm-4 4h2v2H9v-2zm4 0h2v2h-2v-2z'
  };

  // The built-in stages are stored in the database in Arabic. Show them in the
  // site language; a stage the poster created keeps exactly what they typed.
  var STAGE_KEY = {
    'جديد': 'new', 'new': 'new', 'applied': 'new',
    'فرز': 'screen', 'screening': 'screen', 'قيد المراجعة': 'screen',
    'مراجعة': 'review', 'review': 'review', 'under review': 'review',
    'مقابلة': 'interview', 'interview': 'interview',
    'عرض': 'offer', 'offer': 'offer', 'عرض وظيفي': 'offer', 'job offer': 'offer',
    'مقبول': 'hired', 'تم التعيين': 'hired', 'hired': 'hired', 'accepted': 'hired',
    'مرفوض': 'rejected', 'rejected': 'rejected'
  };
  var STAGE_TEXT = {
    new: { ar: 'جديد', en: 'New' },
    screen: { ar: 'فرز', en: 'Screening' },
    review: { ar: 'مراجعة', en: 'Review' },
    interview: { ar: 'مقابلة', en: 'Interview' },
    offer: { ar: 'عرض', en: 'Offer' },
    hired: { ar: 'تم التعيين', en: 'Hired' },
    rejected: { ar: 'مرفوض', en: 'Rejected' }
  };
  function stageLabel(stage, lang) {
    var raw = stage && stage.name != null ? String(stage.name).trim() : '';
    if (!raw) return '';
    var key = STAGE_KEY[raw.toLowerCase()] || STAGE_KEY[raw];
    return key && STAGE_TEXT[key] ? STAGE_TEXT[key][lang === 'en' ? 'en' : 'ar'] : raw;
  }

  function initials(name) {
    var parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '?';
    if (parts.length === 1) return parts[0].slice(0, 2);
    return (parts[0][0] || '') + (parts[1][0] || '');
  }

  function numStr(v) {
    var out = String(v);
    if (lang !== 'ar') return out;
    return out.replace(/[0-9]/g, function (d) { return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'[+d]; });
  }

  function starsText(score) {
    var n = Math.max(0, Math.min(5, Number(score) || 0));
    var out = '';
    for (var i = 0; i < 5; i++) out += i < n ? '\u2605' : '\u2606';
    return out;
  }

  function fmt(tpl, map) {
    return String(tpl).replace(/\{(\w+)\}/g, function (_, k) { return map[k] != null ? map[k] : ''; });
  }

  // ------------------------------------------------------------------ data source

  /**
   * Adapter over a supabase-js client. Every call is read/write through RLS,
   * so the board inherits the same permissions as the rest of the site:
   * a job's poster and the company page team can read and move applications.
   */
  function supabaseSource(sb) {
    if (!sb) throw new Error('supabaseSource needs a supabase client');
    return {
      pipeline: function (jobId) {
        return Promise.resolve(sb.rpc('ats_job_pipeline', { p_job_id: jobId })).then(function (r) {
          if (r.error) throw r.error;
          return (r.data || []).map(function (x) {
            return { id: Number(x.stage_id), name: x.name, position: x.position, kind: x.kind, total: x.total };
          });
        });
      },
      applicants: function (jobId) {
        var base = 'id,applicant_id,created_at,stage_id,stage_changed_at,cv_path,status,profiles(name,headline,verified,avatar_path,photo_frame)';
        function run(select) {
          return Promise.resolve(
            sb.from('applications')
              .select(select)
              .eq('job_id', jobId)
              .order('stage_changed_at', { ascending: false, nullsFirst: false })
              .order('id', { ascending: false })
          );
        }
        function pick(a) {
          var rt = a.application_ratings;
          if (Array.isArray(rt)) rt = rt[0];
          var nt = a.application_notes, n = 0;
          if (Array.isArray(nt) && nt.length) n = Number((nt[0] && nt[0].count) || 0);
          return normalise(a, rt ? rt.score : null, n);
        }
        function hydrate(list) {
          var ids = list.map(function (a) { return a.applicant_id; }).filter(Boolean);
          if (!ids.length) return Promise.resolve(list);
          return Promise.resolve(sb.from('resumes').select('user_id,path,filename').in('user_id', ids)).then(function (rr) {
            var by = {};
            (rr && rr.data ? rr.data : []).forEach(function (x) { by[x.user_id] = x; });
            list.forEach(function (a) {
              var q = by[a.applicant_id];
              if (!q) return;
              a.cv_name = q.filename || null;
              if (!a.cv_path && q.path) a.cv_path = q.path;
            });
            return list;
          }, function () { return list; }).then(function (l) {
            var out = l || list;
            return Promise.resolve(window.rvNames ? window.rvNames(ids) : {}).then(function (pm) {
              try { out.forEach(function (a) { var p = pm[a.applicant_id]; if (p) a.profiles = p; }); } catch (e) {}
              return out;
            }, function () { return out; });
          });
        }
        return run(base + ',application_ratings(score),application_notes(count)').then(function (r) {
          if (!r.error) return Promise.resolve(r.data || []).then(function (rows) { var aids = rows.map(function (a) { return a.applicant_id; }).filter(Boolean); if (!aids.length || !window.rvNames) return rows; return Promise.resolve(window.rvNames(aids)).then(function (pm) { rows.forEach(function (a) { var p = pm[a.applicant_id]; if (p) a.profiles = p; }); return rows; }, function () { return rows; }); }).then(function (rows) { return hydrate(rows.map(pick)); });
          // a project without the notes embed still gets ratings
          return run(base + ',application_ratings(score)').then(function (r2) {
            if (!r2.error) return hydrate((r2.data || []).map(function (a) {
              var rt = a.application_ratings;
              if (Array.isArray(rt)) rt = rt[0];
              return normalise(a, rt ? rt.score : null, 0);
            }));
            return run(base).then(function (r3) {
              if (r3.error) throw r3.error;
              return (r3.data || []).map(function (a) { return normalise(a, null, 0); });
            });
          });
        });
      },
      move: function (appId, stageId) {
        return Promise.resolve(
          sb.from('applications')
            .update({ stage_id: stageId })
            .eq('id', appId)
            .select('id,stage_id,stage_changed_at')
            .single()
        ).then(function (r) {
          if (r.error) throw r.error;
          return r.data;
        });
      },
      rate: function (appId, score, byId) {
        return withUser(byId).then(function (uid) {
          return Promise.resolve(
            sb.from('application_ratings')
              .upsert({ application_id: Number(appId), score: Number(score), rated_by: uid }, { onConflict: 'application_id' })
              .select('application_id,score')
              .single()
          ).then(function (r) {
            if (r.error) throw r.error;
            return Number(r.data.score);
          });
        });
      },
      notes: function (appId) {
        return Promise.resolve(
          sb.from('application_notes')
            .select('id,body,created_at,author_id,profiles(name)')
            .eq('application_id', Number(appId))
            .order('created_at', { ascending: false })
        ).then(async function (r) {
          if (r.error) throw r.error;
          var rows = r.data || [];
          return await (window.rvWithNames ? window.rvWithNames(rows, 'author_id') : rows);
        });
      },
      addNote: function (appId, body, byId) {
        return withUser(byId).then(function (uid) {
          return Promise.resolve(
            sb.from('application_notes')
              .insert({ application_id: Number(appId), body: String(body), author_id: uid })
              .select('id,body,created_at,author_id,profiles(name)')
              .single()
          ).then(async function (r) {
            if (r.error) throw r.error;
            var row = r.data;
            try { if (row && window.rvNames) { var pm = await window.rvNames([row.author_id]); if (pm[row.author_id]) row.profiles = pm[row.author_id]; } } catch (e) {}
            return row;
          });
        });
      },
      cvUrl: function (app) {
        return Promise.resolve(sb.storage.from('recrova-cvs').createSignedUrl(app.cv_path, 300)).then(function (r) {
          if (r.error) throw r.error;
          return r.data && r.data.signedUrl;
        });
      }
    };

    function withUser(byId) {
      if (byId) return Promise.resolve(byId);
      return Promise.resolve(sb.auth.getUser()).then(function (r) {
        return (r && r.data && r.data.user) ? r.data.user.id : null;
      });
    }

    function normalise(a, rating, notes) {
      var p = a.profiles || {};
      return {
        id: Number(a.id),
        name: p.name || '',
        headline: p.headline || '',
        verified: !!p.verified,
        avatar_path: p.avatar_path || null,
        photo_frame: p.photo_frame || null,
        stage_id: a.stage_id == null ? null : Number(a.stage_id),
        cv_path: a.cv_path || null,
        cv_name: a.cv_name || null,
        applicant_id: a.applicant_id || null,
        status: a.status || null,
        rating: rating == null ? null : Number(rating),
        notes: notes == null ? 0 : Number(notes),
        applied_at: a.created_at || null
      };
    }
  }

  // ------------------------------------------------------------------ board

  function createPipelineBoard(opts) {
    opts = opts || {};
    var mount = opts.el;
    if (!mount) throw new Error('createPipelineBoard needs an element (el)');
    var jobId = opts.jobId;
    var lang = opts.lang === 'en' ? 'en' : 'ar';
    var t = L[lang];
    var dir = opts.dir || (lang === 'ar' ? 'rtl' : 'ltr');
    var source = opts.source || (opts.supabase ? supabaseSource(opts.supabase) : null);
    var meId = opts.meId || (opts.me && opts.me.id) || null;
    if (!source) throw new Error('createPipelineBoard needs source or supabase');

    var board = {
      stats: { builds: 0, moves: 0 },
      stages: [],
      cards: new Map(),   // appId -> card element
      cols: new Map(),    // stageId -> column record
      activeStage: null,
      destroyed: false
    };

    var root = el('div', 'rvpb');
    root.setAttribute('dir', dir);
    root.setAttribute('lang', lang);
    root.setAttribute('role', 'region');
    root.setAttribute('aria-label', t.board);

    var pills = el('div', 'rvpb-pills');
    pills.setAttribute('role', 'tablist');
    pills.setAttribute('aria-label', t.stages);

    var colsWrap = el('div', 'rvpb-cols');
    colsWrap.setAttribute('role', 'list');

    var live = el('div', 'rvpb-live');
    live.setAttribute('role', 'status');
    live.setAttribute('aria-live', 'polite');
    live.setAttribute('aria-atomic', 'true');

    root.appendChild(pills);
    root.appendChild(colsWrap);
    root.appendChild(live);
    mount.appendChild(root);

    // ---- skeleton: same fixed dimensions as the real board, so nothing moves
    var skeleton = el('div', 'rvpb-skel');
    skeleton.setAttribute('aria-hidden', 'true');
    for (var s = 0; s < 4; s++) {
      var sc = el('div', 'rvpb-skel-col');
      sc.appendChild(el('div', 'rvpb-skel-head'));
      for (var c = 0; c < 3; c++) sc.appendChild(el('div', 'rvpb-skel-card'));
      skeleton.appendChild(sc);
    }
    colsWrap.appendChild(skeleton);

    var toast = null;
    var toastTimer = 0;

    function announce(msg) {
      live.textContent = '';
      // next frame so identical consecutive messages are still announced
      requestAnimationFrame(function () { live.textContent = msg; });
    }

    function showError(msg, retry) {
      hideToast();
      toast = el('div', 'rvpb-toast');
      toast.setAttribute('role', 'alert');
      toast.appendChild(el('span', 'rvpb-toast-msg', msg));
      if (retry) {
        var b = el('button', 'rvpb-toast-btn', t.retry);
        b.type = 'button';
        b.addEventListener('click', function () { hideToast(); retry(); });
        toast.appendChild(b);
      }
      var x = el('button', 'rvpb-toast-x', '\u00d7');
      x.type = 'button';
      x.setAttribute('aria-label', t.close);
      x.addEventListener('click', hideToast);
      toast.appendChild(x);
      root.appendChild(toast);
      toastTimer = setTimeout(hideToast, 7000);
    }

    function hideToast() {
      if (toastTimer) { clearTimeout(toastTimer); toastTimer = 0; }
      if (toast && toast.parentNode) toast.parentNode.removeChild(toast);
      toast = null;
    }

    // ---- column

    function makeColumn(stage) {
      var col = el('section', 'rvpb-col');
      col.setAttribute('role', 'listitem');
      col.setAttribute('data-stage-id', String(stage.id));
      col.setAttribute('aria-label', stageLabel(stage, lang));

      var head = el('header', 'rvpb-col-h');
      var dot = el('span', 'rvpb-col-dot');
      dot.setAttribute('data-kind', stage.kind || 'active');
      var name = el('span', 'rvpb-col-name', stageLabel(stage, lang));
      var count = el('span', 'rvpb-col-count', numStr(0));
      count.setAttribute('aria-hidden', 'true');
      head.appendChild(dot);
      head.appendChild(name);
      head.appendChild(count);

      var body = el('div', 'rvpb-col-body');
      body.setAttribute('role', 'list');

      var foot = el('div', 'rvpb-col-f');

      col.appendChild(head);
      col.appendChild(body);
      col.appendChild(foot);

      // mobile pill for this stage
      var pill = el('button', 'rvpb-pill');
      pill.type = 'button';
      pill.setAttribute('role', 'tab');
      pill.setAttribute('data-stage-id', String(stage.id));
      pill.setAttribute('aria-selected', 'false');
      pill.appendChild(el('span', 'rvpb-pill-name', stageLabel(stage, lang)));
      var pcount = el('span', 'rvpb-pill-count', numStr(0));
      pill.appendChild(pcount);
      pill.addEventListener('click', function () { setActive(stage.id); });
      pills.appendChild(pill);

      colsWrap.appendChild(col);

      var rec = {
        stage: stage,
        el: col,
        body: body,
        countEl: count,
        footEl: foot,
        pillEl: pill,
        pillCountEl: pcount,
        total: Number(stage.total) || 0
      };
      board.cols.set(stage.id, rec);
      return rec;
    }

    function setActive(stageId) {
      board.activeStage = stageId;
      board.cols.forEach(function (rec, id) {
        var on = id === stageId;
        rec.el.classList.toggle('is-active', on);
        rec.pillEl.classList.toggle('is-on', on);
        rec.pillEl.setAttribute('aria-selected', on ? 'true' : 'false');
      });
    }

    // one count, computed from the cards themselves, painted to every surface at once
    function stageTotals() {
      var m = {};
      board.cards.forEach(function (card) {
        var sid = String(card.getAttribute('data-stage-id'));
        m[sid] = (m[sid] || 0) + 1;
      });
      return m;
    }
    function paintCounts() {
      var m = stageTotals();
      board.cols.forEach(function (rec, sid) {
        var n = m[String(sid)] || 0;
        if (n > (rec.total || 0)) rec.total = n;
        var zero = (n === 0 && !(rec.total > 0));
        var txt = zero ? '' : numStr(n);
        rec.countEl.textContent = txt;
        rec.pillCountEl.textContent = txt;
        rec.countEl.style.display = zero ? 'none' : '';
        rec.pillCountEl.style.display = zero ? 'none' : '';
        var more = rec.total > n ? rec.total - n : 0;
        rec.footEl.textContent = more > 0 ? '+' + numStr(more) + ' ' + t.of + ' ' + numStr(rec.total) : '';
        rec.countEl.setAttribute('aria-label', txt + (more > 0 ? ' ' + t.of + ' ' + numStr(rec.total) : ''));
      });
    }

    function recount(rec) {
      var n = rec.body.querySelectorAll('.rvpb-card').length;
      var ph = rec.body.querySelector('.rvpb-col-empty');
      if (n === 0) {
        if (!ph) { ph = el('div', 'rvpb-col-empty', t.empty); rec.body.appendChild(ph); }
      } else if (ph && ph.parentNode) {
        ph.parentNode.removeChild(ph);
      }
      paintCounts();
    }

    // ---- card

    function makeCard(app) {
      var card = el('article', 'rvpb-card');
      card.setAttribute('role', 'listitem');
      card.setAttribute('tabindex', '0');
      card.setAttribute('data-app-id', String(app.id));
      card.setAttribute('data-stage-id', String(app.stage_id));
      card.setAttribute('aria-roledescription', lang === 'ar' ? 'بطاقة متقدم' : 'applicant card');
      card._app = app;
      card._stageId = app.stage_id;

      var av = el('span', 'rvpb-av');
      var url = opts.avatarUrl ? opts.avatarUrl(app) : null;
      if (url) {
        var img = el('img', 'rvpb-av-img');
        img.src = url;
        img.alt = '';
        img.loading = 'lazy';
        img.decoding = 'async';
        img.addEventListener('error', function () {
          av.removeChild(img);
          av.textContent = initials(app.name);
        });
        av.appendChild(img);
      } else {
        av.textContent = initials(app.name);
      }

      var main = el('div', 'rvpb-c-main');
      var top = el('div', 'rvpb-c-top');
      var nm = el('span', 'rvpb-c-name', app.name || (lang === 'ar' ? 'عضو Recrova Talent' : 'Recrova Talent member'));
      top.appendChild(nm);
      if (app.verified) {
        var v = svg(ICON.check, 13);
        v.setAttribute('class', 'rvpb-verified');
        top.appendChild(v);
      }
      var sub = el('div', 'rvpb-c-sub', app.headline || t.noHeadline);
      main.appendChild(top);
      main.appendChild(sub);

      var score = app.rating == null ? null : Math.round(Number(app.rating));
      var stars = el('button', 'rvpb-stars' + (score ? ' is-rated' : ''), score ? starsText(score) : '\u2014');
      stars.type = 'button';
      stars.setAttribute('dir', 'ltr');
      stars.setAttribute('title', score ? t.rated + ' ' + score + '/5' : t.rateTitle);
      stars.setAttribute('aria-label', score ? t.rated + ' ' + score + '/5' : t.rateTitle);
      stars.addEventListener('click', function (e) {
        e.stopPropagation();
        openSheet(card, 'rate');
      });

      var foot = el('div', 'rvpb-c-foot');
      var stageChip = el('span', 'rvpb-chip rvpb-chip-stage', '');
      foot.appendChild(stageChip);

      if (app.cv_path) {
        var cv = el('button', 'rvpb-chip rvpb-chip-cv');
        cv.type = 'button';
        cv.title = t.cvTitle;
        cv.appendChild(svg(ICON.doc, 12));
        cv.appendChild(el('span', null, t.cv));
        cv.addEventListener('click', function (e) {
          e.stopPropagation();
          openCv(app);
        });
        foot.appendChild(cv);
      }

      if (app.status === 'accepted' || app.status === 'rejected') {
        var sch = el('span', 'rvpb-chip rvpb-chip-status ' + (app.status === 'accepted' ? 'ok' : 'bad'),
          app.status === 'accepted' ? (lang === 'ar' ? '\u0645\u0642\u0628\u0648\u0644' : 'Accepted') : (lang === 'ar' ? '\u0645\u0631\u0641\u0648\u0636' : 'Rejected'));
        foot.appendChild(sch);
      }

      if (app.notes > 0) {
        var nd = el('span', 'rvpb-notedot');
        nd.setAttribute('title', t.secNotes + ' ' + app.notes);
        nd.setAttribute('aria-label', t.secNotes + ' ' + app.notes);
        nd.appendChild(svg(ICON.doc, 11));
        nd.appendChild(el('span', null, String(app.notes)));
        foot.appendChild(nd);
      }

      var mv = el('button', 'rvpb-move');
      mv.type = 'button';
      mv.title = t.moveTitle;
      mv.setAttribute('aria-label', t.moveTitle);
      mv.appendChild(svg(ICON.swap, 13));
      mv.addEventListener('click', function (e) {
        e.stopPropagation();
        openSheet(card);
      });
      foot.appendChild(mv);

      card.appendChild(av);
      card.appendChild(main);
      card.appendChild(stars);
      card.appendChild(foot);

      card.addEventListener('click', function (e) {
        if (e.target.closest && e.target.closest('button')) return;
        if (card.__rvJustDragged) { card.__rvJustDragged = false; return; }
        openSheet(card);
      });

      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openSheet(card);
          return;
        }
        if (!e.altKey) return;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          var idx = board.stages.findIndex(function (st) { return st.id === card._stageId; });
          var next = board.stages[idx + (e.key === 'ArrowRight' ? 1 : -1)];
          if (next) moveCard(card, next.id);
        }
      });

      return card;
    }

    // set the stage chip once, from the stage object (never from a guess)
    function paintChip(card, stage) {
      var chip = card.querySelector('.rvpb-chip-stage');
      if (!chip) return;
      chip.textContent = stageLabel(stage, lang);
      chip.setAttribute('data-kind', stage.kind || 'active');
    }

    function openCv(app) {
      if (opts.onCv) { opts.onCv(app); return; }
      if (!source.cvUrl) return;
      Promise.resolve(source.cvUrl(app)).then(function (url) {
        if (!url) return;
        if (opts.openUrl) opts.openUrl(url);
        else window.open(url, '_blank', 'noopener');
      }).catch(function (err) {
        showError((err && err.message) || t.errLoad, null);
      });
    }

    // ---- build (the only full render; runs once per load)

    function build(stages, apps) {
      board.stages = stages.slice().sort(function (a, b) {
        return (a.position - b.position) || (a.id - b.id);
      });
      board.cols.clear();
      board.cards.clear();
      pills.textContent = '';
      colsWrap.textContent = '';

      var loose = [];
      board.stages.forEach(function (stage) {
        makeColumn(stage);
      });

      apps.forEach(function (app) {
        var rec = app.stage_id == null ? null : board.cols.get(app.stage_id);
        if (!rec) { loose.push(app); return; }
        var card = makeCard(app);
        paintChip(card, rec.stage);
        rec.body.appendChild(card);
        board.cards.set(app.id, card);
      });

      // applications that somehow have no stage: park them in the first stage
      // (the DB trigger assigns a stage on insert, so this is a safety net only)
      if (loose.length && board.stages.length) {
        var first = board.cols.get(board.stages[0].id);
        loose.forEach(function (app) {
          app.stage_id = board.stages[0].id;
          var card = makeCard(app);
          paintChip(card, first.stage);
          first.body.appendChild(card);
          board.cards.set(app.id, card);
        });
      }

      board.cols.forEach(recount);
      if (!board.stages.length) {
        colsWrap.appendChild(el('div', 'rvpb-empty', t.empty));
      }
      setActive(board.stages.length ? board.stages[0].id : null);
      board.stats.builds++;
    }

    // ---- the move: one node, two counters, one label, one write

    var busy = new Set();

    function moveCard(card, toStageId, done) {
      var app = card._app;
      var from = board.cols.get(card._stageId);
      var to = board.cols.get(toStageId);
      if (!to || !from || busy.has(app.id)) return false;
      if (Number(card._stageId) === Number(toStageId)) return false;
      busy.add(app.id);
      var prevStageId = card._stageId;

      // 1. move the node. No rebuild, no clone, no reflow of anything else.
      to.body.insertBefore(card, to.body.firstChild);
      card._stageId = toStageId;
      card.setAttribute('data-stage-id', String(toStageId));
      app.stage_id = toStageId;
      paintChip(card, to.stage);
      from.total = Math.max(0, from.total - 1);
      to.total = to.total + 1;
      recount(from);
      recount(to);
      card.classList.add('is-moved');
      setTimeout(function () { card.classList.remove('is-moved'); }, 900);
      announce(fmt(t.moved, { name: app.name || '', stage: stageLabel(to.stage, lang) }));
      board.stats.moves++;
      if (opts.onMove) opts.onMove({ applicationId: app.id, fromStageId: prevStageId, toStageId: toStageId });

      // 2. write it. The trigger on applications writes the stage history row
      //    and stamps stage_changed_at; nothing else is needed from the client.
      return Promise.resolve(source.move(app.id, toStageId)).then(function (row) {
        // adopt the settled value only if the server chose a different stage
        // (a rule or a race), and only once, with no intermediate label
        var settled = row && row.stage_id != null ? Number(row.stage_id) : toStageId;
        if (settled !== Number(toStageId)) {
          var real = board.cols.get(settled);
          if (real) {
            real.body.insertBefore(card, real.body.firstChild);
            card._stageId = settled;
            card.setAttribute('data-stage-id', String(settled));
            app.stage_id = settled;
            paintChip(card, real.stage);
            recount(to);
            recount(real);
          }
        }
        busy.delete(app.id);
        if (done) done(null);
        return true;
      }).catch(function (err) {
        // rollback to the stage the database still holds
        var back = board.cols.get(prevStageId);
        if (back) {
          back.body.insertBefore(card, back.body.firstChild);
          card._stageId = prevStageId;
          card.setAttribute('data-stage-id', String(prevStageId));
          app.stage_id = prevStageId;
          paintChip(card, back.stage);
          recount(to);
          recount(back);
        }
        busy.delete(app.id);
        showError((err && err.message ? err.message + ' - ' : '') + t.errMove, function () {
          moveCard(card, toStageId);
        });
        if (opts.onError) opts.onError(err);
        if (done) done(err);
        return false;
      });
    }

    // ---- move sheet (tap-to-move fallback, keyboard, and a11y)

    var sheet = null;

    // ---- applicant sheet: rating, notes, stage move (tap, keyboard, a11y)

    var sheet = null;
    var rateBusy = false;

    function fmtDate(iso) {
      if (!iso) return '';
      var d = new Date(iso);
      if (isNaN(d.getTime())) return '';
      try {
        return d.toLocaleDateString(lang === 'ar' ? 'ar' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
      } catch (e) { return d.toISOString().slice(0, 10); }
    }

    function noteNode(row) {
      var w = el('div', 'rvpb-note');
      var p = row && row.profiles;
      if (Array.isArray(p)) p = p[0];
      var who = (p && p.name) || '';
      var when = fmtDate(row && row.created_at);
      w.appendChild(el('div', 'rvpb-note-m', who ? who + ' - ' + when : when));
      w.appendChild(el('div', 'rvpb-note-b', (row && row.body) || ''));
      return w;
    }

    function paintNoteDot(card, n) {
      if (!card) return;
      var d = card.querySelector('.rvpb-notedot');
      if (!d) {
        if (!n) return;
        var foot = card.querySelector('.rvpb-c-foot');
        if (!foot) return;
        d = el('span', 'rvpb-notedot');
        d.appendChild(svg(ICON.doc, 11));
        d.appendChild(el('span', null, '0'));
        foot.insertBefore(d, card.querySelector('.rvpb-move') || null);
      }
      var num = d.querySelector('span');
      if (num) num.textContent = numStr(n);
      d.setAttribute('title', t.secNotes + ' ' + numStr(n));
      d.setAttribute('aria-label', t.secNotes + ' ' + numStr(n));
    }

    function openSheet(card, focusSec) {
      if (sheet) return;
      var app = card._app;
      var back = el('div', 'rvpb-sheet-back');
      var s = el('div', 'rvpb-sheet');
      s.setAttribute('role', 'dialog');
      s.setAttribute('aria-modal', 'true');
      s.setAttribute('aria-label', t.rateTitle);

      var head = el('div', 'rvpb-sheet-h');
      head.appendChild(el('b', null, app.name || ''));
      var x = el('button', 'rvpb-sheet-x', '\u00d7');
      x.type = 'button';
      x.setAttribute('aria-label', t.close);
      head.appendChild(x);
      s.appendChild(head);

      var acts = el('div', 'rvpb-acts');
      function actBtn(label, cls, fn) {
        var b = el('button', 'rvpb-act' + (cls ? ' ' + cls : ''), label);
        b.type = 'button';
        b.addEventListener('click', function (ev) { ev.preventDefault(); try { fn(); } catch (e) {} });
        acts.appendChild(b);
        return b;
      }
      var LBL = { profile: lang === 'ar' ? '\u0627\u0644\u0645\u0644\u0641' : 'Profile', dl: lang === 'ar' ? '\u062a\u062d\u0645\u064a\u0644 \u0627\u0644\u0633\u064a\u0631\u0629' : 'Download CV', acc: lang === 'ar' ? '\u0642\u0628\u0648\u0644' : 'Accept', rej: lang === 'ar' ? '\u0631\u0641\u0636' : 'Reject', msg: lang === 'ar' ? '\u0631\u0633\u0627\u0644\u0629' : 'Message', sum: lang === 'ar' ? '\u0645\u0644\u062e\u0635 \u0630\u0643\u064a' : 'Smart summary' };
      if (app.applicant_id) actBtn(LBL.profile, '', function () { if (window.openUser) window.openUser(app.applicant_id); });
      if (app.cv_path) {
        actBtn(t.cvTitle, '', function () { if (window.rvOpenCv) window.rvOpenCv('recrova-cvs', app.cv_path, (app.cv_name || app.name || 'CV') + '.pdf'); });
        actBtn(LBL.dl, '', function () { if (window.rvCvDownloadFrom) window.rvCvDownloadFrom('recrova-cvs', app.cv_path, (app.cv_name || app.name || 'CV') + '.pdf'); });
      }
      actBtn(LBL.acc, 'ok', function () { if (window.rvSetAppStatus) { window.rvSetAppStatus(app.id, 'accepted'); closeSheet(); } });
      actBtn(LBL.rej, 'bad', function () { if (window.rvSetAppStatus) { window.rvSetAppStatus(app.id, 'rejected'); closeSheet(); } });
      if (app.applicant_id) actBtn(LBL.msg, '', function () { try { window.chatWith = app.applicant_id; closeSheet(); go('msgs'); } catch (e) {} });
      actBtn(lang === 'ar' ? '\u0645\u0642\u0627\u0628\u0644\u0629' : 'Interview', '', function () { if (window.rvInterviewSheet) { try { closeSheet(); } catch (e) {} window.rvInterviewSheet(app); } });
      if (typeof window.RVAI === 'function') actBtn(LBL.sum, '', function () { try { window.RVAI(app.id); } catch (e) {} });
      s.appendChild(acts);

      // ---- rating
      var rateSec = el('div', 'rvpb-sec');
      rateSec.appendChild(el('div', 'rvpb-sec-t', t.secRate));
      var row = el('div', 'rvpb-rate');
      row.setAttribute('role', 'group');
      row.setAttribute('aria-label', t.secRate);
      var starBtns = [];
      var rateLbl = el('span', 'rvpb-rate-lbl');
      var paintStars = function (v) {
        starBtns.forEach(function (b) {
          b.classList.toggle('is-on', v != null && Number(v) >= Number(b.getAttribute('data-score')));
        });
        rateLbl.textContent = v == null ? t.unrated : (Number(v) + '/5');
        rateLbl.classList.toggle('is-set', v != null);
      };
      for (var i = 1; i <= 5; i++) {
        var sb2 = el('button', 'rvpb-rate-star', '\u2605');
        sb2.type = 'button';
        sb2.setAttribute('data-score', String(i));
        sb2.setAttribute('aria-label', fmt(t.starTitle, { n: i }));
        sb2.addEventListener('click', (function (n) {
          return function () { setScore(app, card, n, paintStars); };
        }(i)));
        starBtns.push(sb2);
        row.appendChild(sb2);
      }
      paintStars(app.rating);
      row.appendChild(rateLbl);
      rateSec.appendChild(row);
      s.appendChild(rateSec);

      // ---- notes
      var noteSec = el('div', 'rvpb-sec');
      noteSec.appendChild(el('div', 'rvpb-sec-t', t.secNotes));
      var nlist = el('div', 'rvpb-notes');
      var nempty = el('div', 'rvpb-note-empty', t.noNotes);
      nlist.appendChild(nempty);
      noteSec.appendChild(nlist);

      var ta = el('textarea', 'rvpb-note-in');
      ta.setAttribute('rows', '3');
      ta.setAttribute('maxlength', '4000');
      ta.setAttribute('placeholder', t.notePlaceholder);
      ta.setAttribute('aria-label', t.notePlaceholder);
      noteSec.appendChild(ta);

      var saveBtn = el('button', 'rvpb-note-save', t.noteSave);
      saveBtn.type = 'button';
      saveBtn.disabled = true;
      noteSec.appendChild(saveBtn);
      s.appendChild(noteSec);

      var saving = false;
      var syncSave = function () { saveBtn.disabled = saving || !ta.value.trim(); };
      ta.addEventListener('input', syncSave);

      saveBtn.addEventListener('click', function () {
        var body = ta.value.trim();
        if (!body || saving || !source.addNote) return;
        saving = true;
        syncSave();
        saveBtn.textContent = t.noteSaving;
        Promise.resolve(source.addNote(app.id, body, meId)).then(function (r) {
          saving = false;
          saveBtn.textContent = t.noteSave;
          ta.value = '';
          syncSave();
          if (nempty.parentNode) nempty.parentNode.removeChild(nempty);
          nlist.insertBefore(noteNode(r), nlist.firstChild);
          app.notes = (app.notes || 0) + 1;
          paintNoteDot(card, app.notes);
          announce(t.noteSaved);
        }).catch(function (err) {
          saving = false;
          saveBtn.textContent = t.noteSave;
          syncSave();
          showError((err && err.message ? err.message + ' - ' : '') + t.errNote, null);
          if (opts.onError) opts.onError(err);
        });
      });

      if (source.notes) {
        Promise.resolve(source.notes(app.id)).then(function (rows) {
          if (!rows || !rows.length) return;
          if (nempty.parentNode) nempty.parentNode.removeChild(nempty);
          rows.forEach(function (r) { nlist.appendChild(noteNode(r)); });
        }).catch(function () {});
      }

      // ---- stage move
      var stageSec = el('div', 'rvpb-sec rvpb-sec-stage');
      stageSec.appendChild(el('div', 'rvpb-sec-t', t.secStage));
      var list = el('div', 'rvpb-sheet-list');
      board.stages.forEach(function (stage) {
        var cur = stage.id === card._stageId;
        var b = el('button', 'rvpb-sheet-item' + (cur ? ' is-cur' : ''));
        b.type = 'button';
        b.setAttribute('data-stage-id', String(stage.id));
        if (cur) b.setAttribute('aria-current', 'true');
        var dot = el('span', 'rvpb-col-dot');
        dot.setAttribute('data-kind', stage.kind || 'active');
        b.appendChild(dot);
        b.appendChild(el('span', 'rvpb-sheet-name', stageLabel(stage, lang)));
        if (cur) b.appendChild(el('span', 'rvpb-sheet-cur', t.current));
        b.addEventListener('click', function () {
          closeSheet();
          if (!cur) moveCard(card, stage.id);
        });
        list.appendChild(b);
      });
      stageSec.appendChild(list);
      s.appendChild(stageSec);

      back.appendChild(s);
      root.appendChild(back);
      sheet = back;

      x.addEventListener('click', closeSheet);
      back.addEventListener('pointerdown', function (e) { if (e.target === back) closeSheet(); });
      document.addEventListener('keydown', onSheetKey, true);
      if (focusSec === 'rate') {
        var pick = starBtns[Math.max(0, Math.min(4, (Number(app.rating) || 0) - 1))];
        (pick || starBtns[0]).focus();
      } else {
        var first = list.querySelector('.rvpb-sheet-item:not(.is-cur)') || x;
        first.focus();
      }
    }

    function setScore(app, card, n, paintStars) {
      if (!source.rate || rateBusy) return;
      rateBusy = true;
      Promise.resolve(source.rate(app.id, n, meId)).then(function (val) {
        rateBusy = false;
        app.rating = val;
        paintStars(val);
        board.setRating(app.id, val);   // paints that one card; nothing is rebuilt
        announce(t.rated + ' ' + val + '/5');
      }).catch(function (err) {
        rateBusy = false;
        showError((err && err.message ? err.message + ' - ' : '') + t.errRate, null);
        if (opts.onError) opts.onError(err);
      });
    }

    function onSheetKey(e) {
      if (e.key === 'Escape') { e.stopPropagation(); closeSheet(); }
    }

    function closeSheet() {
      if (!sheet) return;
      document.removeEventListener('keydown', onSheetKey, true);
      if (sheet.parentNode) sheet.parentNode.removeChild(sheet);
      sheet = null;
    }

    // ---- drag (pointer events, works with mouse, touch and pen)

    var drag = null;

    function hit(x, y) {
      var node = document.elementFromPoint(x, y);
      if (!node) return null;
      var col = node.closest ? node.closest('.rvpb-col') : null;
      if (col) {
        var sid = Number(col.getAttribute('data-stage-id'));
        var rec = board.cols.get(sid);
        // on a phone only the active column is visible; the pills are the targets
        var visible = !isPhone() || (rec && rec.el.classList.contains('is-active'));
        if (rec && visible) return rec;
      }
      var pill = node.closest ? node.closest('.rvpb-pill') : null;
      if (pill) return board.cols.get(Number(pill.getAttribute('data-stage-id'))) || null;
      return null;
    }

    function isPhone() {
      return root.clientWidth > 0 && root.clientWidth < 760;
    }

    function onPointerDown(e) {
      if (e.button != null && e.button !== 0) return;
      var card = e.target.closest ? e.target.closest('.rvpb-card') : null;
      if (!card) return;
      if (e.target.closest('button')) return; // buttons keep their own click

      var rec = board.cols.get(Number(card.getAttribute('data-stage-id')));
      if (!rec) return;

      drag = {
        card: card,
        rec: rec,
        id: e.pointerId,
        x0: e.clientX,
        y0: e.clientY,
        x: e.clientX,
        y: e.clientY,
        rect: card.getBoundingClientRect(),
        moved: false,
        mode: 'idle',
        touch: e.pointerType === 'touch',
        scrollTop: rec.body.scrollTop,
        holdTimer: 0,
        ghost: null,
        over: null,
        raf: 0
      };

      if (drag.touch) {
        drag.holdTimer = setTimeout(function () {
          if (drag && !drag.moved) startDrag();
        }, 260);
      }

      card.setPointerCapture && card.setPointerCapture(e.pointerId);
      card.addEventListener('pointermove', onPointerMove);
      card.addEventListener('pointerup', onPointerUp);
      card.addEventListener('pointercancel', onPointerUp);
    }

    function startDrag() {
      if (!drag || drag.ghost) return;
      drag.mode = 'drag';
      var card = drag.card;
      var g = card.cloneNode(true);
      g.className = 'rvpb-card rvpb-ghost';
      g.removeAttribute('tabindex');
      g.setAttribute('aria-hidden', 'true');
      g.style.width = drag.rect.width + 'px';
      g.style.height = drag.rect.height + 'px';
      g.style.left = drag.rect.left + 'px';
      g.style.top = drag.rect.top + 'px';
      document.body.appendChild(g);
      drag.ghost = g;
      card.classList.add('is-dragging');
      root.classList.add('is-dragging');
      if (navigator.vibrate) { try { navigator.vibrate(8); } catch (err) {} }
      autoScroll();
    }

    function onPointerMove(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x0;
      var dy = e.clientY - drag.y0;
      drag.x = e.clientX;
      drag.y = e.clientY;

      if (!drag.moved && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
        drag.moved = true;
        if (drag.holdTimer) { clearTimeout(drag.holdTimer); drag.holdTimer = 0; }
        if (drag.touch && drag.mode === 'idle') {
          // vertical intent scrolls the column by hand (cards own touch-action),
          // horizontal intent picks the card up
          drag.mode = Math.abs(dy) > Math.abs(dx) ? 'scroll' : 'drag';
          if (drag.mode === 'drag') startDrag();
        } else if (drag.mode === 'idle') {
          startDrag();
        }
      }

      if (drag.mode === 'scroll') {
        drag.rec.body.scrollTop = drag.scrollTop - dy;
        return;
      }
      if (drag.mode !== 'drag' || !drag.ghost) return;

      e.preventDefault();
      drag.ghost.style.transform = 'translate3d(' + dx + 'px,' + dy + 'px,0)';
      var rec = hit(e.clientX, e.clientY);
      if (rec !== drag.over) {
        if (drag.over) {
          drag.over.el.classList.remove('is-over');
          drag.over.pillEl.classList.remove('is-over');
        }
        drag.over = rec;
        if (rec) {
          rec.el.classList.add('is-over');
          rec.pillEl.classList.add('is-over');
        }
      }
    }

    function onPointerUp(e) {
      if (!drag || (e.pointerId != null && e.pointerId !== drag.id)) return;
      var d = drag;
      drag = null;
      if (d.holdTimer) clearTimeout(d.holdTimer);
      if (d.raf) cancelAnimationFrame(d.raf);
      d.card.removeEventListener('pointermove', onPointerMove);
      d.card.removeEventListener('pointerup', onPointerUp);
      d.card.removeEventListener('pointercancel', onPointerUp);

      if (d.ghost) {
        if (d.ghost.parentNode) d.ghost.parentNode.removeChild(d.ghost);
        d.card.classList.remove('is-dragging');
        root.classList.remove('is-dragging');
      }
      if (d.over) {
        d.over.el.classList.remove('is-over');
        d.over.pillEl.classList.remove('is-over');
      }

      if (d.moved) d.card.__rvJustDragged = true;
      if (d.mode === 'drag' && d.over && d.over.stage.id !== d.card._stageId) {
        moveCard(d.card, d.over.stage.id);
        return;
      }
      if (!d.moved && d.touch) {
        // a tap on a card opens the stage sheet
        openSheet(d.card);
      }
    }

    function autoScroll() {
      if (!drag || !drag.ghost) return;
      var edge = 48;
      var step = 0;
      // on a phone the pills row is the strip that has to follow the finger;
      // on desktop it is the row of columns
      var strip = isPhone() ? pills : colsWrap;
      var r = strip.getBoundingClientRect();
      if (drag.x < r.left + edge) step = -Math.ceil((r.left + edge - drag.x) / 6);
      else if (drag.x > r.right - edge) step = Math.ceil((drag.x - (r.right - edge)) / 6);
      if (step) strip.scrollLeft += step;
      drag.raf = requestAnimationFrame(autoScroll);
    }

    root.addEventListener('pointerdown', onPointerDown);

    // ---- public API

    board.load = function () {
      hideToast();
      var p1 = Promise.resolve(source.pipeline(jobId));
      var p2 = Promise.resolve(source.applicants(jobId));
      return Promise.all([p1, p2]).then(function (res) {
        if (board.destroyed) return board;
        build(res[0] || [], res[1] || []);
        if (opts.onLoad) opts.onLoad(board);
        return board;
      }).catch(function (err) {
        if (board.destroyed) return board;
        if (!board.stats.builds) {
          colsWrap.textContent = '';
          var empty = el('div', 'rvpb-empty', t.errLoad);
          colsWrap.appendChild(empty);
        }
        showError((err && err.message) || t.errLoad, function () { board.load(); });
        if (opts.onError) opts.onError(err);
        return board;
      });
    };

    board.refresh = function () { return board.load(); };

    // move by ids, e.g. from a notification or a search result
    board.move = function (appId, stageId) {
      var card = board.cards.get(Number(appId));
      if (!card) return Promise.resolve(false);
      var started = false;
      return new Promise(function (resolve) {
        started = moveCard(card, Number(stageId), function (err) { resolve(!err); });
        if (!started) resolve(false);
      });
    };

    board.stageOf = function (appId) {
      var card = board.cards.get(Number(appId));
      return card ? card._stageId : null;
    };

    // after your own rating write succeeds, paint it on that one card (no rebuild)
    board.setRating = function (appId, score) {
      var card = board.cards.get(Number(appId));
      if (!card) return false;
      var n = score == null ? null : Math.max(1, Math.min(5, Math.round(Number(score))));
      card._app.rating = n;
      var stars = card.querySelector('.rvpb-stars');
      if (!stars) return false;
      stars.textContent = n ? starsText(n) : '\u2014';
      stars.classList.toggle('is-rated', !!n);
      stars.setAttribute('title', n ? t.rated + ' ' + n + '/5' : t.unrated);
      stars.setAttribute('aria-label', n ? t.rated + ' ' + n + '/5' : t.unrated);
      return true;
    };

    // a new application arriving (realtime, or after the poster refreshes a list)
    // becomes one card at the top of its stage. The board is not rebuilt.
    board.addApplication = function (app) {
      if (!app || app.id == null) return false;
      if (board.cards.has(Number(app.id))) return false;
      var rec = board.cols.get(Number(app.stage_id));
      if (!rec) return false;
      var card = makeCard(app);
      card._stageId = Number(app.stage_id);
      paintChip(card, rec.stage);
      rec.body.insertBefore(card, rec.body.firstChild);
      rec.total = rec.total + 1;
      board.cards.set(Number(app.id), card);
      recount(rec);
      return true;
    };

    board.destroy = function () {
      board.destroyed = true;
      if (drag && drag.ghost && drag.ghost.parentNode) drag.ghost.parentNode.removeChild(drag.ghost);
      drag = null;
      closeSheet();
      hideToast();
      root.removeEventListener('pointerdown', onPointerDown);
      if (root.parentNode) root.parentNode.removeChild(root);
      board.cards.clear();
      board.cols.clear();
    };

    return board;
  }

  return { create: createPipelineBoard, supabaseSource: supabaseSource, labels: L };
}));


/* ---- rv831: per-column numbering, mouse/trackpad horizontal scroll, drag ---- */
(function () {
  function idxNum(v) {
    var s = String(v);
    try { if (((document.documentElement.getAttribute('lang') || 'ar').toLowerCase().indexOf('ar') !== 0)) return s; } catch (e) { return s; }
    return s.replace(/[0-9]/g, function (d) { return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'[+d]; });
  }
  function number() {
    var cols = document.querySelectorAll('.rvpb-col');
    for (var c = 0; c < cols.length; c++) {
      var body = cols[c].querySelector('.rvpb-col-body');
      if (!body) continue;
      var cards = body.querySelectorAll('.rvpb-card');
      for (var i = 0; i < cards.length; i++) {
        var card = cards[i], n = String(i + 1);
        var b = card.querySelector('.rvpb-idx');
        if (!b) { b = document.createElement('span'); b.className = 'rvpb-idx'; card.appendChild(b); }
        if (b.textContent !== idxNum(n)) b.textContent = idxNum(n);
        card.setAttribute('data-pos', n);
      }
    }
  }
  window.rvpbNumber = number;
  var t = 0;
  function sched() { if (t) return; t = setTimeout(function () { t = 0; number(); }, 60); }
  function wire(strip) {
    if (!strip || strip.__rvpbWire) return;
    strip.__rvpbWire = 1;
    function upd() {
      if (strip.scrollWidth > strip.clientWidth + 2) strip.classList.add('rvpb-canx');
      else strip.classList.remove('rvpb-canx');
    }
    upd();
    window.addEventListener('resize', upd);
    setInterval(upd, 1200);
    strip.addEventListener('wheel', function (e) {
      if (strip.scrollWidth <= strip.clientWidth + 2) return;
      if (e.shiftKey) { strip.scrollLeft += e.deltaY; e.preventDefault(); return; }
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    }, { passive: false });
    var down = false, sx = 0, sl = 0;
    strip.addEventListener('mousedown', function (e) {
      if (e.button !== 0) return;
      if (e.target.closest('.rvpb-card,button,a,input,select,textarea')) return;
      down = true; sx = e.pageX; sl = strip.scrollLeft;
      strip.classList.add('rvpb-drag');
      e.preventDefault();
    });
    window.addEventListener('mousemove', function (e) {
      if (!down) return;
      strip.scrollLeft = sl - (e.pageX - sx);
    });
    window.addEventListener('mouseup', function () {
      if (down) { down = false; strip.classList.remove('rvpb-drag'); }
    });
  }
  function boot() {
    var b = document.querySelector('.rvpb');
    if (!b) { setTimeout(boot, 300); return; }
    number();
    try { new MutationObserver(sched).observe(b, { childList: true, subtree: true }); } catch (e) {}
    setInterval(sched, 1500);
    wire(b.querySelector('.rvpb-cols'));
    setInterval(function () { wire(document.querySelector('.rvpb .rvpb-cols')); }, 1200);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
