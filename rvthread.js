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

/* attachments: optimistic bubble, then the real row appended straight from the database */
(function(){
  if(window.__rvAttachOpt)return;window.__rvAttachOpt=1;
  var KEY='sb_publishable_5GcNQmqR6f1h8I2TcXYlvw_tN7fs1MD',BASE='https://wfznzvctfxddafsiycwv.supabase.co';
  var ar=function(){try{return lang==='ar'}catch(e){return false}};
  function tok(){try{var k=Object.keys(localStorage).filter(function(x){return /auth-token/.test(x)})[0];var o=JSON.parse(localStorage.getItem(k));return o&&o.access_token}catch(e){return null}}
  function uid(){var t=tok();if(!t)return null;try{return JSON.parse(atob(t.split('.')[1])).sub}catch(e){return null}}
  function pending(){var fi=document.getElementById('dmfile');var f=(fi&&fi.files&&fi.files[0])||null;if(f)return f;try{if(typeof dmVoice!=='undefined'&&dmVoice)return dmVoice}catch(e){}return null}
  function hdr(t){return {apikey:KEY,Authorization:'Bearer '+t}}
  async function lastMsg(me,peer){
    var f='or=(and(sender_id.eq.'+me+',recipient_id.eq.'+peer+'),and(sender_id.eq.'+peer+',recipient_id.eq.'+me+'))';
    var r=await fetch(BASE+'/rest/v1/messages?select=*&'+f+'&order=id.desc&limit=1',{headers:hdr(tok())});
    if(!r.ok)return null;var j=await r.json();return j&&j[0]?j[0]:null;
  }
  async function signed(path){
    try{
      var r=await fetch(BASE+'/storage/v1/object/sign/recrova-messages/'+path,{method:'POST',headers:Object.assign({'Content-Type':'application/json'},hdr(tok())),body:JSON.stringify({expiresIn:3600})});
      var j=await r.json();return j&&j.signedURL?(BASE+'/storage/v1/object/sign/recrova-messages/'+path+'?token='+String(j.signedURL).split('token=')[1]):null;
    }catch(e){return null}
  }
  function timeText(iso){try{return new Date(iso).toLocaleTimeString(ar()?'ar-EG':undefined,{hour:'numeric',minute:'2-digit'})}catch(e){return ''}}
  async function appendReal(me,peer,el){
    for(var i=0;i<14;i++){
      var m=await lastMsg(me,peer);
      if(m&&String(m.sender_id)===String(me)){
        var art=document.createElement('article');
        art.className='dmentry own';art.setAttribute('data-mid',String(m.id));
        var inner='';
        if(m.attachment_path){
          var u=await signed(m.attachment_path);
          var t=(m.attachment_type||'');
          if(u&&t.indexOf('image/')===0)inner='<img class="dmimage" src="'+u+'" alt="">';
          else if(u&&t.indexOf('audio/')===0)inner='<audio controls preload="metadata" src="'+u+'" style="max-width:220px"></audio>';
          else if(u)inner='<a href="'+u+'" target="_blank" rel="noopener">'+((m.attachment_name||'file'))+'</a>';
        }
        if(m.body)inner='<div>'+String(m.body).replace(/[<>&]/g,function(c){return {'<':'&lt;','>':'&gt;','&':'&amp;'}[c]})+'</div>'+inner;
        art.innerHTML='<div class="dmbubble">'+inner+'<small class="dmtime">'+timeText(m.created_at)+'</small></div>';
        var log=document.querySelector('.dmlog');
        if(log){
          log.appendChild(art);
          try{log.scrollTop=log.scrollHeight;window.__dmPin=Date.now()}catch(e){}
          try{if(window.scrollTo&&document.querySelector('.dmlog')&&document.documentElement.scrollHeight>innerHeight){}}catch(e){}
          try{if(el&&el.parentNode)el.parentNode.removeChild(el)}catch(e){}
          try{[0,60,180,400,900,1600].forEach(function(t){setTimeout(function(){try{log.scrollTop=log.scrollHeight;window.__dmPin=Date.now()}catch(e){}},t)})}catch(e){}
          try{window.__msgCache=null}catch(e){}
          return true;
        }
      }
      await new Promise(function(r){setTimeout(r,300)});
    }
    return false;
  }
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
        el.className='dmentry own';el.setAttribute('data-rvopt','1');el.style.opacity='.7';
        var isImg=(file.type||'').indexOf('image/')===0;
        var inner=isImg?'<img class="dmimage" src="'+url+'" alt="" style="width:220px;height:220px;object-fit:cover">':'<audio controls preload="metadata" src="'+url+'" style="max-width:220px"></audio>';
        el.innerHTML='<div class="dmbubble">'+inner+'<small class="dmtime">'+(ar()?'جارٍ الإرسال…':'Sending…')+'</small></div>';
        log.appendChild(el);
        try{log.scrollTop=log.scrollHeight}catch(e){}
        try{window.__msigHold=0}catch(e){}
      }
      var r=orig.apply(this,arguments);
      try{Promise.resolve(r).then(function(){},function(){}).finally(function(){
        try{var _fi=document.getElementById('dmfile');if(_fi)_fi.value='';var _lb=document.getElementById('dmfilelabel');if(_lb)_lb.textContent=''}catch(e){}
        window.__msigHold=0;
        var me=uid(),peer=(typeof chatWith!=='undefined'?chatWith:window.chatWith);
        if(me&&peer){
          appendReal(me,peer,el).then(function(ok){
            if(!ok){try{if(el){el.style.opacity='1';var t=el.querySelector('.dmtime');if(t)t.textContent=(ar()?'لم تُرسل بعد':'Not sent yet')}}catch(e){}}
          });
        }
        try{window.msgsPollRefresh&&window.msgsPollRefresh(true)}catch(e){}
      })}catch(e){}
      return r;
    };
    w.__rvWrapped=1;window.send=w;
    return true;
  }
  if(!wrap()){var n=0,iv2=setInterval(function(){if(wrap()||++n>40)clearInterval(iv2)},250)}
  document.addEventListener('click',function(e){
    var b=e.target&&e.target.closest&&e.target.closest('#dmsend');if(!b)return;
    if(window.send&&window.send.__rvWrapped)return;
    var fi=document.getElementById('dmfile');
    var hasFile=(fi&&fi.files&&fi.files.length)||(function(){try{return typeof dmVoice!=='undefined'&&!!dmVoice}catch(x){return false}})();
    if(!hasFile)return;
    var me=uid(),peer=(typeof chatWith!=='undefined'?chatWith:window.chatWith);
    setTimeout(function(){
      try{var _fi=document.getElementById('dmfile');if(_fi)_fi.value='';var _lb=document.getElementById('dmfilelabel');if(_lb)_lb.textContent=''}catch(x){}
      window.__msigHold=0;
      var tmp=document.querySelector('.dmentry[data-rvopt]');
      if(me&&peer)appendReal(me,peer,tmp);
    },150);
  },true);
})();

/* shrink photos before upload so the send finishes fast */
(function(){
  if(window.__rvCompress)return;window.__rvCompress=1;
  var MAXW=1600,Q=0.8;
  function shrink(file){
    return new Promise(function(resolve){
      try{
        if(!/^image\//.test(file.type)||/gif/i.test(file.type))return resolve(file);
        var img=new Image(),url=URL.createObjectURL(file);
        img.onload=function(){
          try{
            var w=img.naturalWidth,h=img.naturalHeight;
            if(!w||!h){URL.revokeObjectURL(url);return resolve(file)}
            var sc=Math.min(1,MAXW/Math.max(w,h));
            var cw=Math.round(w*sc),ch=Math.round(h*sc);
            var cv=document.createElement('canvas');cv.width=cw;cv.height=ch;
            cv.getContext('2d').drawImage(img,0,0,cw,ch);
            URL.revokeObjectURL(url);
            cv.toBlob(function(bl){
              if(!bl)return resolve(file);
              var q=Q,name=file.name.replace(/\.[^.]+$/,'')+'.jpg';
              if(bl.size>1048576){cv.toBlob(function(b2){resolve(b2&&b2.size<bl.size?new File([b2],name,{type:'image/jpeg'}):new File([bl],name,{type:'image/jpeg'}))},'image/jpeg',0.6)}
              else resolve(new File([bl],name,{type:'image/jpeg'}));
            },'image/jpeg',q);
          }catch(e){try{URL.revokeObjectURL(url)}catch(x){}resolve(file)}
        };
        img.onerror=function(){try{URL.revokeObjectURL(url)}catch(e){}resolve(file)};
        img.src=url;
      }catch(e){resolve(file)}
    });
  }
  document.addEventListener('change',function(e){
    var t=e.target;
    if(!t||t.id!=='dmfile'||!t.files||!t.files[0])return;
    var f=t.files[0];
    if(!/^image\//.test(f.type))return;
    if(f.size<250000&&f.type==='image/jpeg')return;
    shrink(f).then(function(out){
      if(out===f)return;
      try{var dt=new DataTransfer();dt.items.add(out);t.files=dt.files;t.dispatchEvent(new Event('change',{bubbles:true}))}catch(x){}
    });
  },true);
})();

/* messages list should open at the top, not at the newest conversation */
(function(){
  if(window.__rvListTop)return;window.__rvListTop=1;
  function top(){
    try{
      if(/[?&]chat=/.test(location.search))return;
      var sel=['.dmthreads','.card.msgs .dmthreads','.l'];
      for(var i=0;i<sel.length;i++){
        var el=document.querySelector(sel[i]);
        if(el&&el.scrollTop>0){el.scrollTop=0}
      }
      var d=document.scrollingElement||document.documentElement;
      if(!document.querySelector('.dmactive')&&d&&d.scrollTop>0)d.scrollTop=0;
    }catch(e){}
  }
  top();
  setTimeout(top,300);setTimeout(top,900);setTimeout(top,1800);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)setTimeout(top,250)});
  document.addEventListener('click',function(e){if(e.target&&e.target.closest&&e.target.closest('.dmthread'))return;setTimeout(top,200)},true);
})();

/* no gap under the last message: zero the trailing margin of the final row */
(function(){try{
  if(document.getElementById('rvlogpad'))return;
  var s=document.createElement('style');s.id='rvlogpad';
  s.textContent='.dmlog>:last-child{margin-bottom:0!important}.dmlog{padding-bottom:0!important}';
  (document.head||document.documentElement).appendChild(s);
}catch(e){}})();
