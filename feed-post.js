/*!
 * Recrova Talent - feed post
 * One renderer for a post, built from data. No framework.
 *
 * Rules baked in:
 *   - one column, one radius, dividers instead of nested boxes
 *   - the footer is one row of five actions, each with its own icon and state
 *   - every counter exists once per post, keyed by the post id, so a refresh
 *     updates it in place instead of adding a second copy
 */
(function (global) {
  'use strict';

  var ICON = {
    like: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 10v10H4a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1h3Z"/><path d="M7 10l4.2-6.3A1.6 1.6 0 0 1 14 4.5V9h4.6a2 2 0 0 1 2 2.3l-1 7A2 2 0 0 1 17.6 20H7"/></svg>',
    comment: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-8 8H8l-4 3v-5.4A8 8 0 0 1 13 4a8 8 0 0 1 8 8Z"/></svg>',
    repost: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 3l3 3-3 3"/><path d="M20 6H8a4 4 0 0 0-4 4v1"/><path d="M7 21l-3-3 3-3"/><path d="M4 18h12a4 4 0 0 0 4-4v-1"/></svg>',
    send: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 3 10.5 13.5"/><path d="M21 3l-6.5 18-4-8-8-4L21 3Z"/></svg>',
    save: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 4h12a1 1 0 0 1 1 1v15l-7-4-7 4V5a1 1 0 0 1 1-1Z"/></svg>',
    dots: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg>',
    globe: '<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 2.5 15 0 18M12 3c-2.5 2.5-2.5 15 0 18"/></svg>'
  };

  function L() {
    var ar = false;
    try { ar = (typeof lang !== 'undefined' && lang === 'ar'); } catch (e) { ar = true; }
    return ar
      ? { like: 'إعجاب', comment: 'تعليق', repost: 'إعادة نشر', undo: 'إلغاء', send: 'إرسال', save: 'حفظ', saved: 'محفوظ', more: 'المزيد', less: 'أقل', reposted: 'أعاد النشر', edited: 'تم التعديل', follow: 'متابعة', following: 'تتابعه' }
      : { like: 'Like', comment: 'Comment', repost: 'Repost', undo: 'Undo', send: 'Send', save: 'Save', saved: 'Saved', more: 'See more', less: 'See less', reposted: 'reposted', edited: 'Edited', follow: 'Follow', following: 'Following' };
  }

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function safe(fn, fallback) {
    try { var v = fn(); return v == null ? fallback : v; } catch (e) { return fallback; }
  }

  // ---- body: hashtags and mentions in their own colour, tappable, never raw HTML
  function bodyHTML(text) {
    var out = esc(text || '');
    // a link is one run: it never breaks in the middle of the address
    out = out.replace(/(^|\s)(https?:\/\/[^\s<]+)/g, function (m, pre, url) {
      return pre + '<span class="rvurl" dir="ltr">' + url + '</span>';
    });
    out = out.replace(/(^|\s)(#[\w\u0600-\u06FF_]{2,})/g, function (m, pre, tag) {
      return pre + '<a class="rvtag" href="#" data-tag="' + esc(tag.slice(1)) + '">' + tag + '</a>';
    });
    out = out.replace(/(^|\s)(@[\w.\-\u0600-\u06FF_]{2,})/g, function (m, pre, who) {
      return pre + '<a class="rvmention" href="#" data-mention="' + esc(who.slice(1)) + '">' + who + '</a>';
    });
    out = out.replace(/\n/g, '<br>');
    return out;
  }

  // ---- media: one image keeps its ratio, two to four become a grid, never stretched
  function mediaHTML(path) {
    if (!path) return '';
    var parts = String(path).split('|').filter(Boolean);
    if (!parts.length) return '';
    if (parts.length === 1) {
      var url = safe(function () { return imageURL(parts[0]); }, '');
      if (!url) return '';
      return '<div class="rvpost-media one"><img src="' + esc(url) + '" alt="" loading="lazy" decoding="async"></div>';
    }
    var n = Math.min(parts.length, 4);
    var cells = parts.slice(0, 4).map(function (p) {
      var u = safe(function () { return imageURL(p); }, '');
      return u ? '<img src="' + esc(u) + '" alt="" loading="lazy" decoding="async">' : '';
    }).join('');
    return '<div class="rvpost-media grid n' + n + '">' + cells + '</div>';
  }

  // ---- a link in the body becomes one card under the text: domain, title, arrow.
  // Only the first link, and never when the post already carries a photo.
  function firstURL(text) {
    var m = String(text || '').match(/https?:\/\/[^\s<>"']+/);
    return m ? m[0].replace(/[.,;:!?)\]]+$/, '') : '';
  }
  function hostOf(u) {
    try { return new URL(u).hostname.replace(/^www\./i, ''); } catch (e) { return ''; }
  }
  function titleOf(u, host) {
    try {
      var x = new URL(u);
      var seg = x.pathname.split('/').filter(Boolean).pop() || '';
      seg = decodeURIComponent(seg).replace(/[-_+]+/g, ' ').replace(/\.[a-z0-9]{2,5}$/i, '').trim();
      if (!seg) seg = host;
      return seg.charAt(0).toUpperCase() + seg.slice(1);
    } catch (e) { return host || ''; }
  }
  function linkHTML(body, hasMedia, preview) {
    if (hasMedia) return '';
    var u = firstURL(body);
    if (!u) return '';
    var host = hostOf(u);
    if (!host) return '';
    var ttl = titleOf(u, host);
    var mono = (host.charAt(0) || '?').toUpperCase();
    var inner =
      '<span class="rvpost-link-tile" aria-hidden="true">' + esc(mono) + '</span>' +
      '<span class="rvpost-link-tx"><b>' + esc(ttl) + '</b><span>' + esc(host) + '</span></span>' +
      '<span class="rvpost-link-go" aria-hidden="true">&#8599;</span>';
    // in the composer the same card is a preview: it shows what the post will look like,
    // it is not a link you can leave the page through while you are still writing
    if (preview) return '<span class="rvpost-link is-preview" aria-hidden="true">' + inner + '</span>';
    return '<a class="rvpost-link" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer nofollow">' + inner + '</a>';
  }

  // the card under the post carries the address, so the text does not repeat it
  function bodyText(p) {
    var text = String((p && p.body) || '');
    if (p && p.image_path) return text;      // a photo post keeps its address in the text
    var u = firstURL(text);
    if (!u) return text;
    return text.replace(u, ' ').replace(/[ \t]{2,}/g, ' ').trim();
  }

  function repostHTML(list) {
    if (!list || !list.length) return '';
    var t = L();
    return list.map(function (r) {
      var pr = r.profiles || {};
      var nm = esc(pr.name || '');
      var av = safe(function () { return avatar(pr); }, '');
      return '<div class="rvpost-repost">' + ICON.repost +
        '<span class="av sm" data-uid="' + esc(r.user_id) + '">' + av + '</span>' +
        '<span class="rvpost-repost-t"><b data-uid="' + esc(r.user_id) + '">' + nm + '</b> ' + t.reposted + '</span></div>';
    }).join('');
  }

  function headerHTML(p, ctx) {
    var pr = p.profiles || {};
    var av = safe(function () { return avatar(pr); }, '');
    var badge = pr.verified ? '<svg class="rvpost-badge" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M12 1.8l2.6 2 3.2-.3 1 3.1 2.8 1.7-1.2 3 1.2 3-2.8 1.7-1 3.1-3.2-.3-2.6 2-2.6-2-3.2.3-1-3.1L2.4 14.4l1.2-3-1.2-3 2.8-1.7 1-3.1 3.2.3z"/><path fill="#fff" d="M10.6 15.2l-2.9-2.9 1.2-1.2 1.7 1.7 4-4 1.2 1.2z"/></svg>' : '';
    var when = safe(function () { return relDate(p.created_at); }, '');
    var full = safe(function () { return fmt12(p.created_at); }, when);
    var meId = (ctx && ctx.meId) || safe(function () { return me && me.id; }, null);
    var following = !!(ctx && ctx.following && ctx.following.has && ctx.following.has(p.author_id));
    var showFollow = !!(p.author_id && meId && p.author_id !== meId && !following);
    var followBtn = showFollow
      ? '<button type="button" class="rvpost-follow" data-author="' + esc(p.author_id) + '" onclick="rvFollowAuthor(\'' + esc(p.author_id) + '\',this)">' + L().follow + '</button>'
      : '';
    return '<div class="rvpost-h">' +
      '<span class="av" data-uid="' + esc(p.author_id) + '">' + av + '</span>' +
      '<span class="rvpost-hm">' +
        '<span class="rvpost-nm"><b data-uid="' + esc(p.author_id) + '">' + esc(pr.name || '') + '</b>' + badge +
          followBtn + '</span>' +
        '<span class="rvpost-sub">' + esc(pr.headline || '') + '</span>' +
        '<span class="rvpost-time"><span title="' + esc(full) + '">' + esc(when) + '</span> · ' + ICON.globe + '</span>' +
      '</span>' +
      '<button type="button" class="rvpost-dots" data-postmenu="' + esc(p.id) + '" aria-label="Post options">' + ICON.dots + '</button>' +
    '</div>';
  }

  function actionsHTML(p, liked, isSaved, isRep, count) {
    var t = L();
    function act(cls, icon, label, onclick, extra) {
      return '<button type="button" class="rvact' + (cls ? ' ' + cls : '') + '" onclick="' + onclick + '">' +
        icon + '<span>' + label + '</span>' + (extra || '') + '</button>';
    }
    return '<div class="rvpost-acts">' +
      act(liked ? 'on' : '', ICON.like, t.like, 'like(' + p.id + ',' + liked + ')') +
      act('', ICON.comment, t.comment, 'comments(' + p.id + ')', '<b class="cn" data-cn="' + p.id + '"></b>') +
      act(isRep ? 'on' : '', ICON.repost, isRep ? t.undo : t.repost, 'repost(' + p.id + ',' + isRep + ')') +
      act('', ICON.send, t.send, 'sharePost(' + p.id + ')') +
      act(isSaved ? 'on' : '', ICON.save, isSaved ? t.saved : t.save, 'savePost(' + p.id + ',' + isSaved + ')') +
    '</div>';
  }

  function proofHTML(p, count) {
    var t = L();
    return '<div class="rvpost-proof">' +
      '<button type="button" class="rvpost-likes" data-likes="' + p.id + '" data-n="' + count + '" onclick="rvLikers(' + p.id + ')">' +
        (count ? '<span class="rvpost-thumb">👍</span><span class="rvpost-likes-n">' + window.rvNum(count) + '</span>' : '') +
      '</button>' +
      '<span class="rvpost-cc" data-cc="' + p.id + '"></span>' +
    '</div>';
  }

  // ---- one post
  function postHTML(p, ctx) {
    ctx = ctx || {};
    var likes = p.likes || [];
    var count = likes.length;
    var liked = false;
    try { liked = likes.some(function (l) { return l.user_id === (ctx.meId || (typeof me !== 'undefined' && me && me.id)); }); } catch (e) { liked = false; }
    var saved = !!(ctx.saved && ctx.saved.has && ctx.saved.has(p.id));
    var rep = !!(ctx.reposted && ctx.reposted.has && ctx.reposted.has(p.id));
    var reposts = (ctx.reposts || []).filter(function (r) { return r.post_id === p.id; });

    return '<article class="rvpost" data-post="' + esc(p.id) + '">' +
      repostHTML(reposts) +
      headerHTML(p, ctx) +
      '<div class="rvpost-body">' +
        '<div class="rvpost-text" dir="auto">' + bodyHTML(bodyText(p)) + '</div>' +
        '<button type="button" class="rvpost-more" hidden></button>' +
      '</div>' +
      linkHTML(p.body, !!p.image_path) +
      mediaHTML(p.image_path) +
      proofHTML(p, count) +
      actionsHTML(p, liked, saved, rep, count) +
      '<div class="rvpost-comments" id="comments-' + esc(p.id) + '"></div>' +
    '</article>';
  }

  function postHTMLMany(list, ctx) {
    if (!list || !list.length) return '';
    return list.map(function (p) { return postHTML(p, ctx); }).join('');
  }

  // ---- behaviour that needs the nodes: clamp + see more, tags, avatars, dots, follow
  function enhance(root) {
    root = root || document;
    var posts = root.querySelectorAll ? root.querySelectorAll('.rvpost') : [];
    Array.prototype.forEach.call(posts, function (post) {
      var text = post.querySelector('.rvpost-text');
      var more = post.querySelector('.rvpost-more');
      if (text && more && !more.dataset.wired) {
        more.dataset.wired = '1';
        var t = L();
        // measure once the node is in the page
        requestAnimationFrame(function () {
          var full = text.scrollHeight;
          text.classList.add('is-clamped');
          var clamped = text.scrollHeight;
          if (full - clamped > 24) {
            more.hidden = false;
            more.textContent = t.more;
            more.addEventListener('click', function () {
              var open = text.classList.toggle('is-clamped');
              more.textContent = open ? t.more : t.less;
            });
          } else {
            text.classList.remove('is-clamped');
          }
        });
      }
    });

    Array.prototype.forEach.call(root.querySelectorAll ? root.querySelectorAll('.rvtag, .rvmention') : [], function (a) {
      if (a.dataset.wired) return;
      a.dataset.wired = '1';
      a.addEventListener('click', function (e) {
        e.preventDefault();
        try {
          if (a.dataset.tag) global.rvSearchTag && global.rvSearchTag(a.dataset.tag);
          else if (a.dataset.mention) global.openUser && global.openUser(a.dataset.mention);
        } catch (err) {}
      });
    });

    Array.prototype.forEach.call(root.querySelectorAll ? root.querySelectorAll('[data-uid]') : [], function (el) {
      if (el.dataset.uidWired) return;
      el.dataset.uidWired = '1';
      el.addEventListener('click', function (e) {
        e.stopPropagation();
        try { global.openUser && global.openUser(el.dataset.uid); } catch (err) {}
      });
    });

    // the app's avatar component leaves its inner box content-sized, so the photo
    // renders as a sliver. Size the inner box to the circle it sits in.
    Array.prototype.forEach.call(root.querySelectorAll ? root.querySelectorAll('.rvpost .av') : [], function (av) {
      var inn = av.querySelector('.avatarinner');
      if (!inn || inn.dataset.sized) return;
      var w = av.clientWidth || 44;
      var h = av.clientHeight || w;
      if (!w) return;
      inn.dataset.sized = '1';
      inn.style.setProperty('width', w + 'px', 'important');
      inn.style.setProperty('height', h + 'px', 'important');
      var img = inn.querySelector('img');
      if (img) {
        img.style.setProperty('width', w + 'px', 'important');
        img.style.setProperty('height', h + 'px', 'important');
      }
    });

    Array.prototype.forEach.call(root.querySelectorAll ? root.querySelectorAll('.rvpost-dots') : [], function (b) {
      if (b.dataset.wired) return;
      b.dataset.wired = '1';
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        try { global.postMenu && global.postMenu(Number(b.dataset.postmenu)); } catch (err) {}
      });
    });
  }

  // hashtag taps land on the search screen with the tag filled in
  // one follow action, every Follow button for that author follows suit
  global.rvFollowAuthor = function (id, btn) {
    try { if (typeof follow === 'function') follow(id, false, '', btn); } catch (e) {}
    try {
      Array.prototype.forEach.call(document.querySelectorAll('.rvpost-follow[data-author="' + id + '"]'), function (b) {
        if (b === btn) return;
        b.textContent = L().following;
        b.classList.add('o');
        b.setAttribute('onclick', 'rvUnfollowAuthor(\'' + id + '\',this)');
      });
    } catch (e) {}
  };
  global.rvUnfollowAuthor = function (id, btn) {
    try { if (typeof follow === 'function') follow(id, true, '', btn); } catch (e) {}
  };

  global.rvSearchTag = function (tag) {
    try {
      var q = String(tag || '').trim();
      if (!q) return;
      history.replaceState(null, '', '?screen=search&q=' + encodeURIComponent(q));
      if (typeof go === 'function') go('search');
      var tries = 0;
      var iv = setInterval(function () {
        tries++;
        var inp = document.querySelector('#app input[type="search"], #app input#q, #app input[type="text"]');
        if (inp) {
          clearInterval(iv);
          inp.value = q;
          inp.dispatchEvent(new Event('input', { bubbles: true }));
        } else if (tries > 20) clearInterval(iv);
      }, 120);
    } catch (e) {}
  };

  global.RVPost = { html: postHTML, many: postHTMLMany, enhance: enhance, bodyHTML: bodyHTML, linkCard: function (text, preview) { return linkHTML(text, false, !!preview); } };
})(window);
