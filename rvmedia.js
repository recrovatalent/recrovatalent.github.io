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

/* post images: full-screen viewer with like / comments / share */
(function(){
if(window.__rvPostView)return; window.__rvPostView=1;
function ar(){try{return lang==='ar'}catch(e){return false}}
function T(a,b){return ar()?a:b}
function mk(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
(function(){
  if(document.getElementById('rvpv-css'))return;
  var s=document.createElement('style');s.id='rvpv-css';
  s.textContent=[
    '.rvpv{position:fixed;inset:0;z-index:100001;background:#07060f;display:flex;flex-direction:column}',
    '.rvpv-stage{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;overflow:hidden;touch-action:none}',
    '.rvpv-img{max-width:100%;max-height:100%;will-change:transform;transform-origin:center center;transition:transform .18s ease;user-select:none;-webkit-user-drag:none}',
    '.rvpv-x{position:absolute;top:calc(10px + env(safe-area-inset-top));inset-inline-end:12px;width:40px;height:40px;border:0;border-radius:50%;background:#ffffff26;color:#fff;font-size:18px;z-index:3;cursor:pointer}',
    '.rvpv-count{position:absolute;top:calc(18px + env(safe-area-inset-top));inset-inline-start:50%;transform:translateX(-50%);color:#fff;font-size:12.5px;opacity:.8;z-index:3}',
    '.rvpv-bar{flex:none;display:flex;align-items:center;justify-content:space-around;gap:6px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:#14102b;border-top:1px solid #ffffff1a}',
    '.rvpv-act{display:flex;align-items:center;gap:7px;border:0;background:transparent;color:#e9e4ff;font-size:13.5px;font-weight:600;padding:8px 14px;border-radius:14px;cursor:pointer}',
    '.rvpv-act:active{background:#ffffff14}',
    '.rvpv-ic{font-size:17px;line-height:1}'
  ].join('');
  document.head.appendChild(s);
})();
function callBtn(btn){ if(!btn)return; var oc=btn.getAttribute('onclick'); if(!oc)return; try{(new Function(oc))()}catch(e){} }
function open(img){
  var art=img.closest('article')||img.closest('.post')||img.parentElement||document.body;
  var imgs=[].slice.call(art.querySelectorAll('img.postimage,.pgrid img')).filter(function(x){return x.getAttribute('src')});
  var i=Math.max(0,imgs.indexOf(img));
  var old=document.querySelector('.rvpv'); if(old)old.remove();
  var keepY=window.scrollY;
  var d=mk('div','rvpv');
  var stage=mk('div','rvpv-stage');
  var im=mk('img','rvpv-img'); im.src=imgs[i].getAttribute('src'); im.alt='';
  stage.appendChild(im);
  var x=mk('button','rvpv-x','✕'); x.type='button'; x.setAttribute('aria-label',T('إغلاق','Close'));
  var cnt=null;
  if(imgs.length>1){cnt=mk('div','rvpv-count',(i+1)+' / '+imgs.length)}
  var likeEl=art.querySelector('[data-likes]');
  var n=likeEl?(likeEl.getAttribute('data-n')||''):'';
  var likeBtn=art.querySelector('.actbar .act[onclick^="like("]')||art.querySelector('.act[onclick^="like("]');
  var cmtBtn=art.querySelector('.act[onclick^="comments("]');
  var shBtn=art.querySelector('.act[onclick^="sharePost("]');
  var liked=likeBtn?likeBtn.classList.contains('on'):false;
  var bar=mk('div','rvpv-bar');
  var bLike=mk('button','rvpv-act','<span class="rvpv-ic">👍</span><span>'+(liked?T('معجب','Liked'):T('إعجاب','Like'))+(n?' '+n:'')+'</span>');
  var bCmt=mk('button','rvpv-act','<span class="rvpv-ic">💬</span><span>'+T('تعليق','Comment')+'</span>');
  var bSh=mk('button','rvpv-act','<span class="rvpv-ic">➤</span><span>'+T('مشاركة','Share')+'</span>');
  [bLike,bCmt,bSh].forEach(function(b){b.type='button'});
  bLike.onclick=function(e){e.stopPropagation();callBtn(likeBtn)};
  bCmt.onclick=function(e){e.stopPropagation();close();callBtn(cmtBtn)};
  bSh.onclick=function(e){e.stopPropagation();callBtn(shBtn)};
  bar.appendChild(bLike); bar.appendChild(bCmt); bar.appendChild(bSh);
  d.appendChild(stage); d.appendChild(bar); d.appendChild(x);
  if(cnt)d.appendChild(cnt);
  document.body.appendChild(d);
  function close(){var o=document.querySelector('.rvpv'); if(o)o.remove(); try{window.scrollTo(0,keepY)}catch(e){} requestAnimationFrame(function(){try{window.scrollTo(0,keepY)}catch(e){}})}
  x.onclick=close;
  d.addEventListener('click',function(e){ if(e.target===d||e.target===stage)close() });
  var sc=1,tx=0,ty=0,pinch=null,drag=null,lastTap=0;
  function apply(){im.style.transform='translate('+tx+'px,'+ty+'px) scale('+sc+')'}
  function reset(){sc=1;tx=0;ty=0;im.style.transition='transform .18s ease';apply()}
  function dist(a,b){return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
  stage.addEventListener('touchstart',function(e){
    if(e.touches.length===2){pinch={d:dist(e.touches[0],e.touches[1]),s:sc};drag=null}
    else if(e.touches.length===1){
      var now=Date.now();
      if(now-lastTap<300){ if(sc>1)reset(); else {sc=2.2;tx=0;ty=0;im.style.transition='transform .18s ease';apply()} lastTap=0; return }
      lastTap=now;
      drag={x:e.touches[0].clientX,y:e.touches[0].clientY,tx:tx,ty:ty,moved:false};
    }
  },{passive:true});
  stage.addEventListener('touchmove',function(e){
    if(pinch&&e.touches.length===2){
      e.preventDefault();
      var d2=dist(e.touches[0],e.touches[1]);
      sc=Math.min(4,Math.max(1,pinch.s*(d2/pinch.d)));
      im.style.transition='none'; apply(); return;
    }
    if(drag&&e.touches.length===1){
      var dx=e.touches[0].clientX-drag.x, dy=e.touches[0].clientY-drag.y;
      if(Math.abs(dx)>4||Math.abs(dy)>4)drag.moved=true;
      if(sc>1){ e.preventDefault(); tx=drag.tx+dx; ty=drag.ty+dy; im.style.transition='none'; apply(); }
      else if(dy>0){ im.style.transform='translate(0,'+dy+'px) scale(1)'; }
    }
  },{passive:false});
  stage.addEventListener('touchend',function(e){
    if(pinch&&(!e.touches||e.touches.length<2))pinch=null;
    if(drag){
      var dy=0; try{dy=(e.changedTouches&&e.changedTouches[0]?e.changedTouches[0].clientY:0)-drag.y}catch(_){}
      if(sc<=1&&dy>110){close();drag=null;return}
      if(sc<=1){im.style.transform='translate(0,0) scale(1)'}
      drag=null;
    }
  },{passive:true});
  window.addEventListener('keydown',function esc(e){ if(e.key==='Escape'){close();window.removeEventListener('keydown',esc)} });
}
document.addEventListener('click',function(e){
  var im=e.target&&e.target.closest&&e.target.closest('#app img.postimage,#app .pgrid img');
  if(!im)return;
  if(im.closest('.dmlog'))return;
  e.preventDefault(); e.stopPropagation();
  open(im);
},true);
})();

/* keep the page where it is: some taps make the feed jump back to the top */
(function(){
  if(window.__rvScrollKeep)return; window.__rvScrollKeep=1;
  var keep=window.scrollY||0,lastInput=0,lastClick=0,clickH=0;
  function mark(){lastInput=Date.now()}
  ['wheel','touchmove','keydown'].forEach(function(t){window.addEventListener(t,mark,{passive:true,capture:true})});
  window.addEventListener('click',function(){lastClick=Date.now();clickH=document.documentElement.scrollHeight},{capture:true,passive:true});
  window.addEventListener('scroll',function(){
    var y=window.scrollY,now=Date.now();
    if(y>0){keep=y;return}
    if(keep>150&&now-lastClick<900&&now-lastInput>600&&Math.abs(document.documentElement.scrollHeight-clickH)<4){
      requestAnimationFrame(function(){try{window.scrollTo(0,keep)}catch(e){}});
    }
  },{passive:true});
})();

/* layout: keep horizontal card rows inside the screen on phones */
(function(){
  try{
    if(document.getElementById('rvlayout-css'))return;
    var s=document.createElement('style');s.id='rvlayout-css';
    s.textContent=[
      '@media(max-width:900px){',
      'html,body{overflow-x:hidden;max-width:100%}',
      '.rvoj{max-width:100%!important;min-width:0!important;overflow-x:auto!important;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain}',
      '.rvoj>.ojrow{flex:0 0 100%!important;min-width:0!important;max-width:100%!important;scroll-snap-align:start}',
      '.card,.card>*{min-width:0}',
      '.pname{white-space:nowrap!important;display:inline-flex!important;align-items:center;gap:6px;font-size:clamp(12.5px,4.1vw,16px)!important;max-width:100%;min-width:0}',
      '.pname .nobr,.pname .verifiedicon{flex:none}',
      '.nobr{white-space:nowrap}',
      '.verifiedicon{flex:none;vertical-align:middle}',
      '.alertcopy strong,.dmsender b{white-space:nowrap}',
      '.ojrow b,.ojrow .muted{overflow-wrap:anywhere}',
      '}'
    ].join('');
    (document.head||document.documentElement).appendChild(s);
  }catch(e){}
})();

/* readable text and placeholders in every text field, light and dark */
(function(){
  try{
    if(document.getElementById('rvinput-css'))return;
    var s=document.createElement('style');s.id='rvinput-css';
    s.textContent=[
      'html:not([data-theme=dark]) input:not([type=checkbox]):not([type=radio]):not([type=range]),',
      'html:not([data-theme=dark]) textarea,html:not([data-theme=dark]) select{color:#111!important;caret-color:#111;background:#fff!important;background-image:none!important;border-color:#e2e2ea!important;box-shadow:none!important}',
      'html:not([data-theme=dark]) ::placeholder{color:#6b6880!important;opacity:1!important}',
      'html[data-theme=dark] input:not([type=checkbox]):not([type=radio]):not([type=range]),',
      'html[data-theme=dark] textarea,html[data-theme=dark] select{color:#f5f3ff!important;caret-color:#f5f3ff;background:#1a1830!important;background-image:none!important;border-color:#2e2b45!important}',
      'html[data-theme=dark] ::placeholder{color:#b6b0d6!important;opacity:1!important}',
      'input,textarea,select{-webkit-text-fill-color:currentColor}',
      '#posts > .rv-feed-skel{height:190px;margin:12px 0;border-radius:16px;background:linear-gradient(90deg,#efeaf9 0%,#f8f6fd 50%,#efeaf9 100%);background-size:200% 100%;animation:rvshimmer 1.2s linear infinite}',
      'html[data-theme=dark] #posts > .rv-feed-skel{background:linear-gradient(90deg,#211c3d 0%,#2a2450 50%,#211c3d 100%);background-size:200% 100%}',
      '@keyframes rvshimmer{0%{background-position:100% 0}100%{background-position:-100% 0}}',
      '#app img.postimage:not([style*="aspect-ratio"]){aspect-ratio:4/3;width:100%;height:auto;object-fit:cover;background:#e9e4f5}',
      '#app .pgrid img{aspect-ratio:1/1;width:100%;height:auto;object-fit:cover;background:#e9e4f5}',
      'html[data-theme=dark] #app img.postimage,html[data-theme=dark] #app .pgrid img{background:#211c3d}',
      '#app .av img,#app .av{contain:layout paint}',
    ].join('');
    (document.head||document.documentElement).appendChild(s);
  }catch(e){}
})();

/* feed: paint the last known feed instantly, then swap in fresh data in place */
(function(){
  try{
    var KEY='rvFeed',t=null,obs=null;
    function save(){
      try{
        var el=document.getElementById('posts');
        if(!el)return;
        var h=el.innerHTML;
        if(!h||h.length<200||/^Loading/.test(h)||h.length>400000)return;
        localStorage.setItem(KEY,h);
      }catch(e){}
    }
    function attach(){
      var el=document.getElementById('posts');
      if(!el||el===window.__rvPostsEl)return;
      window.__rvPostsEl=el;
      if(obs)obs.disconnect();
      obs=new MutationObserver(function(){ if(t)clearTimeout(t); t=setTimeout(save,1200); });
      obs.observe(el,{childList:true});
    }
    new MutationObserver(attach).observe(document.documentElement,{childList:true,subtree:true});
    if(document.readyState!=='loading')attach(); else document.addEventListener('DOMContentLoaded',attach);
  }catch(e){}
})();

/* like: solid icon colour, and the count opens the list of people who liked */
(function(){
  try{
    if(document.getElementById('rvlike-css'))return;
    var s=document.createElement('style');s.id='rvlike-css';
    s.textContent=[
      '.act.on{color:#5b2de8!important;background:none!important;background-image:none!important;opacity:1!important;filter:none!important;text-shadow:none!important;box-shadow:none!important}',
      'html[data-theme=dark] .act.on{color:#c4b5fd!important}',
      '.act .rvlic{display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;line-height:1}',
      '.act .rvlic svg{width:18px;height:18px;display:block}',
      '.act .rvcn{font-weight:700;font-size:12.5px;min-width:12px;text-align:center;padding:0 3px;cursor:pointer;border-radius:8px}',
      '.act .rvcn:active{background:#5b2de81f}'
    ].join('');
    document.head.appendChild(s);
  }catch(e){}
  var UP_OFF='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 10v11"/><path d="M7 21H4a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h3"/><path d="M7 10l4.2-7.2A1.6 1.6 0 0 1 14 3.6V9h5.2a2 2 0 0 1 2 2.4l-1.4 7A2 2 0 0 1 17.8 20H7"/></svg>';
  var UP_ON='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 10v11H4a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h3zm2 11V10l4.2-7.2A1.6 1.6 0 0 1 16 3.6V9h3.2a2 2 0 0 1 2 2.4l-1.4 7A2 2 0 0 1 17.8 21H9z"/></svg>';
  function sweep(){
    var btns=[].slice.call(document.querySelectorAll('.act[onclick^="like("]'));
    for(var i=0;i<btns.length;i++){
      var b=btns[i];
      if(b.querySelector('.rvlic'))continue;
      var oc=b.getAttribute('onclick')||'';
      var m=oc.match(/like\((\d+),/);
      if(!m)continue;
      var id=m[1];
      var on=b.classList.contains('on');
      var cn=b.querySelector('.cn');
      var n=cn?cn.textContent.trim():'';
      var lab=b.querySelector('span');
      var label=lab?lab.textContent.trim():'';
      b.innerHTML='<span class="rvlic">'+(on?UP_ON:UP_OFF)+'</span>'+(n?'<b class="rvcn">'+n+'</b>':'')+(label?'<span class="rvlb">'+label+'</span>':'');
      var num=b.querySelector('.rvcn');
      if(num){
        num.addEventListener('click',function(e){
          e.preventDefault();e.stopPropagation();
          var mm=(b.getAttribute('onclick')||'').match(/like\((\d+),/);
          if(mm&&typeof whoLiked==='function'){try{whoLiked('post',mm[1])}catch(err){}}
        },true);
      }
    }
  }
  try{
    new MutationObserver(function(){sweep()}).observe(document.documentElement,{childList:true,subtree:true});
  }catch(e){}
  if(document.readyState!=='loading')sweep(); else document.addEventListener('DOMContentLoaded',sweep);
})();

/* safety: never leave the page scroll-locked outside an open chat */
(function(){
  try{
    var check=function(){
      try{
        if(!document.documentElement.classList.contains('rvlock'))return;
        var d=document.querySelector('.dmactive');
        var live=!!d&&getComputedStyle(d).display!=='none'&&getComputedStyle(d).visibility!=='hidden'&&d.getBoundingClientRect().height>40;
        if(!live){
          document.documentElement.classList.remove('rvlock');
          document.body.style.position='';
          document.documentElement.style.removeProperty('overflow');
          document.body.style.removeProperty('overflow');
        }
      }catch(e){}
    };
    check();
    setInterval(check,1200);
    document.addEventListener('click',function(){setTimeout(check,300)},true);
    window.addEventListener('popstate',function(){setTimeout(check,300)});
  }catch(e){}
})();

/* hide internal QA/test accounts from people lists without deleting anything */
(function(){
  var IDS={
    'f165e1d1-7e1d-40a0-8987-ea4c0629063d':1,
    '80647cad-ad86-4ad9-a777-2e917d2bef58':1,
    '6ac9f9a9-db77-49c7-bd1a-d69643b5a005':1,
    '4d583127-14c2-4fb8-a53f-dd16976ec3fa':1,
    'cccaa82a-e148-4700-9c75-0cf137d3710a':1,
    'fb4cf3d1-4283-4830-a876-ff5e4b6142f1':1,
    '7600333a-9d2c-4d10-a9e6-66acf6671805':1
  };
  function isTest(id,name){
    if(id&&IDS[id])return true;
    var n=String(name||'').toLowerCase().replace(/\s+/g,' ').trim();
    if(!n)return false;
    return /^(qa|qa tester|qa signup|test account|test user|recrovatalents\+qa)/.test(n);
  }
  window.rvIsTest=isTest;
  function sweep(){
    var els=document.querySelectorAll('[onclick*="openUser("]');
    for(var i=0;i<els.length;i++){
      var el=els[i];
      var m=(el.getAttribute('onclick')||'').match(/openUser\('([^']+)'\)/);
      if(!m||!isTest(m[1]))continue;
      var box=el.closest('.card,li,.row,.dmthread,.aprow,.edrow');
      if(!box)box=el.parentNode;
      if(!box||box.nodeType!==1)continue;
      if((box.textContent||'').length>400)continue;
      if(box.getAttribute('data-rvhide'))continue;
      box.setAttribute('data-rvhide','1');
      box.style.display='none';
    }
  }
  var t=0;
  function queue(){if(t)return;t=setTimeout(function(){t=0;try{sweep()}catch(e){}},250)}
  try{
    var mo=new MutationObserver(queue);
    document.addEventListener('DOMContentLoaded',function(){queue();mo.observe(document.body,{childList:true,subtree:true})});
    if(document.readyState!=='loading'){queue();mo.observe(document.body,{childList:true,subtree:true})}
  }catch(e){}
})();

/* keep the post action bar in the page language, even if it was rendered before the language settled */
(function(){
  function isAr(){
    try{
      if((document.documentElement.lang||'').slice(0,2)==='ar')return true;
      if(localStorage.getItem('lang')==='ar')return true;
    }catch(e){}
    return false;
  }
  var AR={like:'إعجاب',liked:'معجب',comment:'تعليق',repost:'إعادة نشر',undo:'إلغاء',send:'إرسال',save:'حفظ',saved:'محفوظ',report:'إبلاغ'};
  var EN={like:'Like',liked:'Liked',comment:'Comment',repost:'Repost',undo:'Undo',send:'Send',save:'Save',saved:'Saved',report:'Report'};
  function fix(){
    var ar=isAr(),L=ar?AR:EN;
    document.querySelectorAll('.actbar button').forEach(function(b){
      var oc=(b.getAttribute('onclick')||''),sp=b.querySelector('span');if(!sp)return;
      var t=null;
      if(/^like\(/.test(oc))t=b.classList.contains('on')?L.liked:L.like;
      else if(/^comments\(/.test(oc))t=L.comment;
      else if(/^repost\(/.test(oc))t=/,\s*true\s*\)/.test(oc)?L.undo:L.repost;
      else if(/^sharePost\(/.test(oc))t=L.send;
      else if(/^savePost\(/.test(oc))t=/,\s*true\s*\)/.test(oc)?L.saved:L.save;
      if(t&&sp.textContent!==t)sp.textContent=t;
    });
  }
  var t=0;
  function q(){if(t)return;t=setTimeout(function(){t=0;try{fix()}catch(e){}},220)}
  try{
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){q();new MutationObserver(q).observe(document.body,{childList:true,subtree:true})});
    else{q();new MutationObserver(q).observe(document.body,{childList:true,subtree:true})}
  }catch(e){}
})();
