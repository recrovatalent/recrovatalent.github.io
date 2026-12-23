/* long-press on a conversation: delete / mark unread */
window.dmThreadSheet=function(peerId,name){
  var ar=(typeof lang!=='undefined'&&lang==='ar');
  var items=[];
  items.push([ar?'تعليم كغير مقروء':'Mark as unread',async function(){
    try{
      var r=await sb.from('messages').update({read_at:null}).eq('sender_id',peerId).eq('recipient_id',me.id).not('read_at','is',null);
      if(r.error){alert(r.error.message);return}
      try{if(typeof window.__msig!=='undefined')window.__msig=undefined}catch(e){}
      try{if(typeof msgs==='function')msgs()}catch(e){}
    }catch(e){}
  }]);
  items.push([ar?'حذف المحادثة':'Delete conversation',function(){
    rvConfirm(ar?('هتتشال المحادثة مع '+name+' من عندك انت بس. متأكد؟'):('Delete the conversation with '+name+' for you only?'))
      .then(async function(ok){
        if(!ok)return;
        try{
          var q=await sb.from('messages').select('id').or('and(sender_id.eq.'+me.id+',recipient_id.eq.'+peerId+'),and(sender_id.eq.'+peerId+',recipient_id.eq.'+me.id+')').order('id',{ascending:false}).limit(500);
          if(q.error){alert(q.error.message);return}
          var ids=(q.data||[]).map(function(m){return Number(m.id)});
          if(ids.length){
            var up=await sb.from('message_hidden').upsert(ids.map(function(id){return {user_id:me.id,message_id:id}}),{onConflict:'user_id,message_id'});
            if(up.error){alert(up.error.message);return}
          }
          try{window.__msgCache=null}catch(e){}
          try{if(typeof chatWith!=='undefined'&&chatWith===peerId)chatWith=null}catch(e){}
          try{if(typeof msgs==='function')msgs()}catch(e){}
          try{if(typeof rvToast==='function')rvToast(ar?'اتمسحت المحادثة':'Conversation deleted')}catch(e){}
        }catch(e){}
      });
  }]);
  var d=document.createElement('div');
  d.style.cssText='position:fixed;inset:0;background:#0009;z-index:9999;display:flex;align-items:flex-end';
  d.onclick=function(e){if(e.target===d)d.remove()};
  var box=document.createElement('div');
  box.style.cssText='background:'+(document.documentElement.dataset.theme==='dark'?'#1c1933':'#fff')+';width:100%;border-radius:20px 20px 0 0;padding:14px;display:grid;gap:8px';
  var h=document.createElement('div');h.style.cssText='font-size:13px;opacity:.65;padding:2px 4px 6px';h.textContent=name||'';box.appendChild(h);
  items.forEach(function(it){
    var b=document.createElement('button');b.className='btn o';b.style.textAlign='start';b.textContent=it[0];
    b.onclick=function(){d.remove();it[1]()};box.appendChild(b);
  });
  var c=document.createElement('button');c.className='btn';c.textContent=ar?'إلغاء':'Cancel';c.onclick=function(){d.remove()};box.appendChild(c);
  d.appendChild(box);document.body.appendChild(d);
};
(function(){
  if(window.__rvThreadLP)return;window.__rvThreadLP=1;
  var t=null,sx=0,sy=0,fired=false;
  document.addEventListener('touchstart',function(e){
    var el=e.target.closest&&e.target.closest('.dmthread');if(!el)return;
    sx=e.touches[0].clientX;sy=e.touches[0].clientY;fired=false;
    t=setTimeout(function(){
      fired=true;
      var m=(el.getAttribute('onclick')||'').match(/chatWith='([^']+)'/);
      var id=m?m[1]:null;if(!id)return;
      var nm=(el.innerText||'').split('\n')[0];
      window.dmThreadSheet(id,nm);
    },520);
  },{passive:true,capture:true});
  document.addEventListener('touchmove',function(e){
    if(!t)return;var dx=Math.abs(e.touches[0].clientX-sx),dy=Math.abs(e.touches[0].clientY-sy);
    if(dx>10||dy>10){clearTimeout(t);t=null}
  },{passive:true,capture:true});
  document.addEventListener('touchend',function(e){
    if(t){clearTimeout(t);t=null}
    if(fired){fired=false;e.preventDefault();e.stopPropagation()}
  },{capture:true});
  document.addEventListener('contextmenu',function(e){
    var el=e.target.closest&&e.target.closest('.dmthread');if(!el)return;
    e.preventDefault();
    var m=(el.getAttribute('onclick')||'').match(/chatWith='([^']+)'/);var id=m?m[1]:null;if(!id)return;
    window.dmThreadSheet(id,(el.innerText||'').split('\n')[0]);
  },true);
})();

/* v2 */

/* keep the app-version row from flashing before the settings screen settles */
(function(){
  if(window.__rvVerNoFlash)return;window.__rvVerNoFlash=1;
  function guard(el){
    if(!el||el.dataset.rvVg)return;
    el.dataset.rvVg='1';
    try{el.style.visibility='hidden'}catch(e){}
    setTimeout(function(){try{if(document.body.contains(el))el.style.visibility='visible'}catch(e){}},700);
  }
  function scan(root){
    try{
      if(root.matches&&root.matches('[onclick="rvVer()"]'))guard(root);
      var list=root.querySelectorAll?root.querySelectorAll('[onclick="rvVer()"]'):[];
      for(var i=0;i<list.length;i++)guard(list[i]);
    }catch(e){}
  }
  try{
    new MutationObserver(function(muts){
      for(var i=0;i<muts.length;i++){
        var a=muts[i].addedNodes||[];
        for(var j=0;j<a.length;j++){if(a[j].nodeType===1)scan(a[j])}
      }
    }).observe(document.documentElement,{childList:true,subtree:true});
  }catch(e){}
})();

/* page conversation: opening it as the owner also marks the user's messages as read for the page */
(function(){
  if(window.__rvPageRead)return;window.__rvPageRead=1;
  var PAGE='a0000000-0000-4000-8000-00000000ec01',OWNER='95ab8503-f329-4731-ade5-73e034d6b6a0';
  var KEY='sb_publishable_5GcNQmqR6f1h8I2TcXYlvw_tN7fs1MD',lastRun=0;
  function tok(){try{var k=Object.keys(localStorage).filter(function(x){return /auth-token/.test(x)})[0];var o=JSON.parse(localStorage.getItem(k));return o&&o.access_token}catch(e){return null}}
  function uid(){var t=tok();if(!t)return null;try{return JSON.parse(atob(t.split('.')[1])).sub}catch(e){return null}}
  async function mark(){
    try{
      if(Date.now()-lastRun<4000)return;
      var cw=(typeof chatWith!=='undefined'?chatWith:window.chatWith);
      if(String(cw||'')!==PAGE)return;
      if(uid()!==OWNER)return;
      var t=tok();if(!t)return;
      lastRun=Date.now();
      var u='https://wfznzvctfxddafsiycwv.supabase.co/rest/v1/messages?recipient_id=eq.'+PAGE+'&sender_id=eq.'+OWNER+'&read_at=is.null';
      await fetch(u,{method:'PATCH',headers:{apikey:KEY,Authorization:'Bearer '+t,'Content-Type':'application/json','Prefer':'return=minimal'},body:JSON.stringify({read_at:new Date().toISOString()})});
    }catch(e){}
  }
  setInterval(mark,5000);
  try{document.addEventListener('click',function(){setTimeout(mark,600)},true)}catch(e){}
})();

/* attachments: show the bubble instantly and let the poll pick the sent row up right away */
(function(){
  if(window.__rvAttachOpt)return;window.__rvAttachOpt=1;
  var ar=function(){try{return lang==='ar'}catch(e){return false}};
  function pending(){var fi=document.getElementById('dmfile');var f=(fi&&fi.files&&fi.files[0])||null;if(f)return f;try{if(typeof dmVoice!=='undefined'&&dmVoice)return dmVoice}catch(e){}return null}
  function wrap(){
    if(typeof window.send!=='function'||window.send.__rvWrapped)return false;
    var orig=window.send;
    var w=function(){
      var file=pending(),log=document.querySelector('.dmlog');
      if(!file||!log)return orig.apply(this,arguments);
      var before=log.querySelectorAll('.dmentry').length,url=null,el=null;
      try{url=URL.createObjectURL(file)}catch(e){}
      if(url){
        el=document.createElement('article');
        el.className='dmentry own';el.setAttribute('data-rvopt','1');el.style.opacity='.65';
        var inner=(file.type||'').indexOf('image/')===0
          ?'<img class="dmimage" src="'+url+'" alt="">'
          :'<audio controls preload="metadata" src="'+url+'" style="max-width:200px"></audio>';
        el.innerHTML='<div class="dmbubble">'+inner+'<small class="dmtime">'+(ar()?'جارٍ الإرسال…':'Sending…')+'</small></div>';
        log.appendChild(el);
        try{log.scrollTop=log.scrollHeight}catch(e){}
        try{window.__msigHold=0}catch(e){}
        var t0=Date.now();
        var iv=setInterval(function(){
          var now=log.querySelectorAll('.dmentry').length;
          var err=(document.getElementById('dmerr')||{}).textContent||'';
          if(now>before+1){done()}
          else if(err&&Date.now()-t0>1500){fail()}
          else if(Date.now()-t0>20000){done()}
        },250);
        function done(){clearInterval(iv);try{el.remove()}catch(e){}try{URL.revokeObjectURL(url)}catch(e){}}
        function fail(){clearInterval(iv);try{el.style.opacity='1';var t=el.querySelector('.dmtime');if(t)t.textContent=(ar()?'فشل الإرسال':'Send failed');el.setAttribute('data-rvfail','1')}catch(e){}}
      }
      var r=orig.apply(this,arguments);
      try{try{Promise.resolve(r).then(function(){},function(){}).finally(function(){try{var _fi=document.getElementById('dmfile');if(_fi)_fi.value='';var _lb=document.getElementById('dmfilelabel');if(_lb)_lb.textContent=''}catch(e){}window.__msigHold=0;setTimeout(function(){try{window.msgsPollRefresh&&window.msgsPollRefresh(true)}catch(e){}},150)})}catch(e){}}catch(e){}
      return r;
    };
    w.__rvWrapped=1;window.send=w;
    return true;
  }
  if(!wrap()){var n=0,iv2=setInterval(function(){if(wrap()||++n>40)clearInterval(iv2)},250)}
})();

/* keep the chat list steady: throttle the poll, skip hidden tabs, preserve scroll across refreshes */
(function(){
  if(window.__rvPollGuard)return;window.__rvPollGuard=1;
  var orig=window.msgsPollRefresh,lastRun=0;
  if(typeof orig!=='function')return;
  window.msgsPollRefresh=async function(force){
    try{
      if(document.hidden&&!force)return;
      if(!force&&!(window.__dmPin&&Date.now()-window.__dmPin<4000)&&Date.now()-lastRun<6000)return;
      lastRun=Date.now();
      var log=document.querySelector('.dmlog');
      var st=log?log.scrollTop:0;
      var atBottom=log?(log.scrollHeight-log.scrollTop-log.clientHeight)<60:false;
      var r=await orig.apply(this,arguments);
      var log2=document.querySelector('.dmlog');
      if(log2){
        if(atBottom)log2.scrollTop=log2.scrollHeight;
        else if(st)log2.scrollTop=st;
      }
      return r;
    }catch(e){}
  };
})();

/* deep links: keep the app's chatWith in sync with ?chat= so the poll refreshes the open thread */
(function(){
  if(window.__rvChatSync)return;window.__rvChatSync=1;
  function sync(){
    try{
      var m=location.search.match(/[?&]chat=([^&]+)/);
      if(!m)return;
      var id=decodeURIComponent(m[1]);
      if(!id)return;
      if(typeof window.chatWith==='undefined'||!window.chatWith){window.chatWith=id}
      if(!window.__rvChatTried){window.__rvChatTried=1;try{window.msgsPollRefresh&&window.msgsPollRefresh(true)}catch(e){}}
    }catch(e){}
  }
  sync();
  setTimeout(sync,800);
  setTimeout(sync,2000);
  try{window.addEventListener('popstate',sync)}catch(e){}
})();
