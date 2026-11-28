/* v199: post "..." menu on every post card + unified report dialog + hide post */
;(function(){
var st=document.createElement('style');st.textContent='.postmenu-btn{position:absolute;top:8px;inset-inline-end:8px;width:36px;height:36px;border-radius:50%;border:0;background:transparent;color:#6b6591;font-size:18px;line-height:1;cursor:pointer;padding:0;z-index:2}.postmenu-btn:hover{background:#eee9ff}html[data-theme=dark] .postmenu-btn{color:#a9a4c9}html[data-theme=dark] .postmenu-btn:hover{background:#2a2450}.expitem{position:relative}.card:has(.postmenu-btn)>.row:first-of-type,.expitem:has(.postmenu-btn)>.row:first-of-type{padding-inline-end:44px}';document.head.appendChild(st);
function AR(){return typeof lang!=='undefined'&&lang==='ar'}
function rvHidden(){try{return JSON.parse(localStorage.getItem('rvhide')||'[]')}catch(e){return[]}}
function rvSweepHidden(){var h=rvHidden();if(!h.length)return;var s={};h.forEach(function(x){s[x]=1});document.querySelectorAll('[data-postmenu]').forEach(function(b){if(s[b.dataset.postmenu]){var c=b.closest('.card,.expitem');if(c)c.remove()}})}
window.rvHidePost=function(id){var h=rvHidden();if(h.indexOf(id)<0){h.push(id);try{localStorage.setItem('rvhide',JSON.stringify(h.slice(-200)))}catch(e){}}rvSweepHidden()};
new MutationObserver(function(){if(window.__rvh)return;window.__rvh=1;setTimeout(function(){window.__rvh=0;rvSweepHidden()},150)}).observe(document.documentElement,{childList:true,subtree:true});
window.rvReport=function(type,id,author,snap){
 var ar=AR();document.getElementById('rvreport')?.remove();
 var d=document.createElement('dialog');d.className='cropdialog';d.id='rvreport';
 var reasons=[['spam',ar?'محتوى مزعج أو مضلل':'Spam or misleading'],['fake',ar?'حساب أو محتوى مزيف':'Fake account or content'],['scam',ar?'احتيال أو طلب أموال':'Scam or asks for money'],['abuse',ar?'محتوى مسيء أو غير لائق':'Abusive or inappropriate'],['other',ar?'سبب آخر':'Other']];
 d.innerHTML='<h2>'+(ar?'إرسال بلاغ':'Send report')+'</h2><label>'+(ar?'السبب':'Reason')+'</label><select id="rvrreason">'+reasons.map(function(r){return '<option value="'+r[0]+'">'+r[1]+'</option>'}).join('')+'</select><label style="margin-top:10px">'+(ar?'تفاصيل إضافية (اختياري)':'Extra details (optional)')+'</label><textarea id="rvrnote" rows="3" maxlength="500"></textarea><p class="help">'+(ar?'يصل البلاغ للإدارة مع نسخة من المحتوى المُبلغ عنه.':'The report reaches the admin team with a copy of the reported content.')+'</p><p role="status" class="err"></p><div class="cropactions"><button class="btn o" id="rvrcancel">'+(ar?'إلغاء':'Cancel')+'</button><button class="btn" id="rvrsend">'+(ar?'إرسال البلاغ':'Send report')+'</button></div>';
 document.body.appendChild(d);d.showModal();
 var close=function(){d.close();d.remove()};d.oncancel=function(e){e.preventDefault();close()};
 d.querySelector('#rvrcancel').onclick=close;
 d.querySelector('#rvrsend').onclick=async function(){var b=this;b.disabled=true;var st=d.querySelector('[role=status]');
  var r=await sb.from('reports').insert({reporter_id:me.id,item_type:type,item_id:String(id),author_id:author||null,reason:d.querySelector('#rvrreason').value,note:d.querySelector('#rvrnote').value.trim()||null,snapshot:snap||null});
  if(r.error){st.textContent=r.error.message;b.disabled=false;return}
  close();alert(ar?'تم استلام البلاغ. شكراً لك.':'Report received. Thank you.')};
};
window.postMenu=async function(id){
 var ar=AR();rvPopClose();
 var anchor=document.querySelector('[data-postmenu="'+id+'"]');
 var r=await sb.from('posts').select('id,body,image_path,author_id,created_at,profiles!posts_author_id_fkey(name,headline,kind,verified)').eq('id',id).maybeSingle();
 var p=r.data;if(!p){alert(ar?'المنشور غير موجود':'Post not found');return}
 var a=p.profiles||{};var mine=p.author_id===me.id;
 var url=location.origin+location.pathname+'?post='+id;
 var items=[];
 items.push([ar?'نسخ رابط المنشور':'Copy post link',async function(){try{await navigator.clipboard.writeText(url);alert(ar?'تم نسخ الرابط':'Link copied')}catch(e){rvPrompt(ar?'رابط المنشور':'Post link',url)}}]);
 if(mine){
  items.push([ar?'تعديل أو حذف المنشور':'Edit or delete post',function(){window.feedPosts=window.feedPosts||[];if(!window.feedPosts.find(function(x){return x.id===p.id}))window.feedPosts.push(p);postOptionsDialog(p.id)}]);
 }else{
  items.push([ar?'إخفاء المنشور':'Hide post',function(){rvHidePost(id)}]);
  items.push([ar?'الإبلاغ عن المنشور':'Report post',function(){rvReport('post',p.id,p.author_id,{kind:'post',author_name:a.name||'',body:(p.body||'').slice(0,400),has_image:!!p.image_path,image_url:p.image_path?imageURL(p.image_path):null,captured_at:new Date().toISOString()})}]);
  items.push([ar?'الإبلاغ عن الكاتب':'Report author',function(){rvReport('account',p.author_id,p.author_id,{kind:'account',name:a.name||'',headline:a.headline||'',account_kind:a.kind||'',verified:!!a.verified,captured_at:new Date().toISOString()})}]);
 }
 rvPop(anchor||document.body,items);
};
})();
/* v200: owner Account review screen */
;(function(){
var OWNER='95ab8503-f329-4731-ade5-73e034d6b6a0';
function AR(){return typeof lang!=='undefined'&&lang==='ar'}
function FMT(d){try{return new Date(d).toLocaleString('en-US',{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit',hour12:true})}catch(e){return d}}
window.rvAcctReview=function(){
 var ar=AR(),app=document.getElementById('app');
 app.innerHTML='<button class="btn o" onclick="settingsRoot()">'+(ar?'رجوع إلى الإعدادات':'Back to Settings')+'</button><div class="card"><h2>'+(ar?'مراجعة حساب':'Account review')+'</h2><p class="muted">'+(ar?'ابحث بالاسم عن أي حساب لمراجعته.':'Search any account by name to review it.')+'</p><input id="acrq" placeholder="'+(ar?'اسم الحساب':'Account name')+'" style="width:100%"><div id="acrres" style="margin-top:10px"></div></div><div id="acrview"></div>';
 var res=document.getElementById('acrres'),inp=document.getElementById('acrq');
 res.addEventListener('click',function(e){var row=e.target.closest('[data-open]');if(row)rvAcctOpen(row.dataset.open)});
 function draw(list){res.innerHTML=list.map(function(p){return '<div class="srow" data-open="'+p.id+'"><span class="av">'+avatar(p)+'</span><span class="st"><b>'+esc(p.name||'')+' '+(p.verified?'✓':'')+'</b><span class="muted">'+esc(p.headline||'')+' · '+(p.kind==='company'?(ar?'شركة':'Company'):(ar?'شخص':'Person'))+(p.suspended?' · '+(ar?'موقوف':'SUSPENDED'):'')+'</span></span></div>'}).join('')||'<p class="muted">'+(ar?'لا نتائج.':'No results.')+'</p>'}
 var seq=0;
 function suggest(q){var my=++seq;sb.rpc('admin_search_accounts',{q:q}).then(function(r){if(my!==seq)return;if(r.error){res.innerHTML='<p class="muted">'+esc(/not_allowed/i.test(r.error.message)?(ar?'غير مسموح. هذه الميزة لحساب المالك فقط.':'Not allowed. Owner account only.'):r.error.message)+'</p>';return}draw(r.data||[])})}
 inp.addEventListener('input',function(){clearTimeout(window.__acrt);window.__acrt=setTimeout(function(){suggest(inp.value.trim())},300)});
 suggest('');
};
window.rvAcctOpen=async function(id){
 var ar=AR(),view=document.getElementById('acrview');if(!view)return rvAcctReview();
 view.innerHTML='<div class="card muted">...</div>';
 var r=await sb.rpc('admin_account_review',{p_id:id});
 if(r.error){view.innerHTML='<div class="card err">'+esc(/not_allowed/i.test(r.error.message)?(ar?'غير مسموح. هذه الميزة لحساب المالك فقط.':'Not allowed. Owner account only.'):r.error.message)+'</div>';return}
 rvAcctRender(id,r.data);
};
window.rvAcctRender=function(id,d){
 var ar=AR(),view=document.getElementById('acrview'),p=d.profile||{},c=d.counts||{};
 var kind=p.kind==='company'?(ar?'شركة':'Company'):(ar?'شخص':'Person');
 var h='<div class="card"><div class="row"><span class="av">'+avatar(p)+'</span><div><b>'+esc(p.name||'')+' '+(p.verified?'✓':'')+'</b><div class="muted">'+esc(p.headline||'')+'</div><div class="muted">'+kind+' · '+(ar?'انضم':'joined')+' '+FMT(p.created_at)+'</div>'+(p.suspended?'<div style="color:#ff8080;font-weight:700">'+(ar?'الحساب موقوف':'ACCOUNT SUSPENDED')+'</div>':'')+'</div></div>'
 +'<div class="muted" style="margin-top:6px">'+(ar?'منشورات':'posts')+': '+(c.posts||0)+' · '+(ar?'وظايف':'jobs')+': '+(c.jobs||0)+' · '+(ar?'تعليقات':'comments')+': '+(c.comments||0)+' · '+(ar?'تقديمات':'applications')+': '+(c.applications||0)+' · '+(ar?'بلاغات':'reports')+': '+(c.reports||0)+'</div>'
 +'<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px">'
 +'<button class="btn o" data-act="verify" data-v="'+(p.verified?'0':'1')+'">'+(p.verified?(ar?'إلغاء التوثيق':'Unverify'):(ar?'توثيق الحساب':'Verify account'))+'</button>'
 +'<button class="btn o" data-act="suspend" data-v="'+(p.suspended?'0':'1')+'">'+(p.suspended?(ar?'رفع الإيقاف':'Unsuspend'):(ar?'إيقاف الحساب':'Suspend account'))+'</button>'
 +(p.avatar_path?'<button class="btn o" data-act="avatar">'+(ar?'إزالة الصورة':'Remove photo')+'</button>':'')
 +'</div><div style="display:flex;gap:8px;margin-top:8px"><input id="acrwarn" placeholder="'+(ar?'نص التحذير':'Warning text')+'" style="flex:1"><button class="btn o" data-act="warn">'+(ar?'تحذير':'Warn')+'</button></div><div id="acrmsg" class="help" role="status"></div></div>';
 if((d.reports||[]).length){h+='<div class="card"><b>'+(ar?'البلاغات على هذا الحساب':'Reports on this account')+'</b>'+d.reports.map(function(r){var sn=r.snapshot||{};var sntxt=sn.body||sn.title||sn.name||'';return '<div style="border-top:1px solid #352f5c;margin-top:8px;padding-top:8px"><b>'+esc(r.item_type)+'</b> · '+esc(r.reason)+' · <span class="muted">'+FMT(r.created_at)+' · '+esc(r.status)+'</span><div class="muted">'+(ar?'المُبلِغ':'by')+': '+esc(r.reporter_name||'')+'</div>'+(r.note?'<div>'+esc(r.note)+'</div>':'')+(sntxt?'<div class="muted" style="font-size:13px">'+esc(String(sntxt).slice(0,200))+'</div>':'')+'</div>'}).join('')+'</div>'}
 if((d.posts||[]).length){h+='<div class="card"><b>'+(ar?'أحدث المنشورات':'Recent posts')+'</b>'+d.posts.map(function(p2){return '<div style="border-top:1px solid #352f5c;margin-top:8px;padding-top:8px"><div>'+esc((p2.body||'').slice(0,160))+(p2.image_path?' 🖼':'')+'</div><div class="muted">'+FMT(p2.created_at)+'</div><button class="btn o" style="margin-top:4px" data-act="post" data-item="'+p2.id+'">'+(ar?'إزالة المنشور':'Remove post')+'</button></div>'}).join('')+'</div>'}
 if((d.jobs||[]).length){h+='<div class="card"><b>'+(ar?'أحدث الوظايف':'Recent jobs')+'</b>'+d.jobs.map(function(j){return '<div style="border-top:1px solid #352f5c;margin-top:8px;padding-top:8px"><b>'+esc(j.title||'')+'</b><div class="muted">'+esc(j.location||'')+' · '+FMT(j.created_at)+(j.closed?' · '+(ar?'مغلقة':'closed'):'')+'</div><button class="btn o" style="margin-top:4px" data-act="job" data-item="'+j.id+'">'+(ar?'إزالة الوظيفة':'Remove job')+'</button></div>'}).join('')+'</div>'}
 view.innerHTML=h;
 if(!view.dataset.bound){view.dataset.bound='1';view.addEventListener('click',function(e){var b=e.target.closest('[data-act]');if(b)rvAcctAct(window.__acrId,b.dataset)});
 window.__acrId=id}else{window.__acrId=id}
};
window.rvAcctAct=async function(id,ds){
 var ar=AR(),what=ds.act,v=ds.v,m=document.getElementById('acrmsg'),err=null;
 if(what==='verify'){err=(await sb.rpc('set_verification',{target:id,v:v==='1'})).error}
 else if(what==='suspend'){if(v==='1'&&!await rvConfirm(ar?'إيقاف هذا الحساب؟ لن يستطيع النشر أو التقديم.':'Suspend this account? They cannot post or apply.'))return;err=(await sb.rpc('admin_set_suspended',{p_id:id,p_flag:v==='1'})).error}
 else if(what==='warn'){var t=document.getElementById('acrwarn').value.trim();if(t.length<2){m.textContent=ar?'اكتب نص التحذير.':'Write the warning text.';return}err=(await sb.rpc('admin_warn',{p_id:id,p_body:t})).error}
 else if(what==='avatar'){if(!await rvConfirm(ar?'إزالة صورة الملف؟':'Remove profile photo?'))return;err=(await sb.rpc('admin_remove_item',{p_type:'avatar',p_id:id})).error}
 else if(what==='post'||what==='job'){if(!await rvConfirm(ar?'إزالة هذا العنصر نهائياً؟':'Remove this item permanently?'))return;err=(await sb.rpc('admin_remove_item',{p_type:what,p_id:String(ds.item)})).error}
 if(m)m.textContent=err?err.message:(ar?'تم.':'Done.');
 if(!err)rvAcctOpen(id);
};
;(function wrap(){var os=window.settings;if(typeof os!=='function'||os.rv200)return;window.settings=function(section){var ar=AR();if(section===12){if(!me||me.id!==OWNER)return;rvAcctReview();return}var r=os.apply(this,arguments);setTimeout(function(){if(me&&me.id===OWNER){var b11=document.querySelector('#app button[onclick="settings(11)"]');if(b11&&!document.querySelector('#app button[onclick="settings(12)"]')){var b=document.createElement('button');b.setAttribute('onclick','settings(12)');b.innerHTML=(ar?'مراجعة حساب':'Account review')+' <span style="float:inline-end">›</span>';b11.insertAdjacentElement('afterend',b)}}},90);return r};window.settings.rv200=1})();
})();

/* v200b: Follow / Follow back button in post headers */
;(function(){
var st2=document.createElement('style');st2.textContent='.rvfol{display:inline-flex;align-items:center;margin-inline-start:8px;padding:2px 10px;border-radius:999px;border:1px solid #5B2DE8;background:transparent;color:#5B2DE8;font-size:12px;font-weight:700;cursor:pointer;vertical-align:middle}html[data-theme=dark] .rvfol{color:#b69cff;border-color:#7a5cf0}';document.head.appendChild(st2);
var folCache=null,folBusy=false;
function AR2(){return typeof lang!=='undefined'&&lang==='ar'}
async function folSets(){
 if(folCache)return folCache;
 var r=await Promise.all([sb.from('follows').select('followee_id').eq('follower_id',me.id).limit(500),sb.from('follows').select('follower_id').eq('followee_id',me.id).limit(500)]);
 folCache={ing:new Set((r[0].data||[]).map(function(x){return x.followee_id})),ers:new Set((r[1].data||[]).map(function(x){return x.follower_id}))};
 return folCache;
}
function authorRow(card){
 var p=card.querySelector('p');var row=p?p.previousElementSibling:null;
 while(row&&!row.classList.contains('row'))row=row.previousElementSibling;
 return row;
}
async function rvFolSweep(){
 if(folBusy||typeof me==='undefined'||!me)return;folBusy=true;
 try{
  var btns=[].slice.call(document.querySelectorAll('.postmenu-btn')).filter(function(b){return b.closest('.card,.expitem')&&!authorRow(b.closest('.card,.expitem'))?false:!authorRow(b.closest('.card,.expitem')).querySelector('.rvfol')});
  if(!btns.length){folBusy=false;return}
  var pids=btns.map(function(b){return +b.dataset.postmenu});
  var pmap={};(window.feedPosts||[]).forEach(function(p){pmap[p.id]=p.author_id});
  var missing=pids.filter(function(id){return !pmap[id]});
  if(missing.length){var r=await sb.from('posts').select('id,author_id').in('id',missing.slice(0,50));(r.data||[]).forEach(function(p){pmap[p.id]=p.author_id})}
  var sets=await folSets();
  btns.forEach(function(b){
   var card=b.closest('.card,.expitem');var row=authorRow(card);if(!row||row.querySelector('.rvfol'))return;
   var au=pmap[+b.dataset.postmenu];if(!au||au===me.id)return;
   if(sets.ing.has(au))return;
   var back=sets.ers.has(au);
   var fb=document.createElement('button');fb.className='rvfol';fb.type='button';
   fb.textContent=AR2()?(back?'متابعة بالرد':'متابعة'):(back?'Follow back':'Follow');
   fb.onclick=async function(){fb.disabled=true;var x=await sb.from('follows').insert({follower_id:me.id,followee_id:au});fb.disabled=false;if(!x.error){folCache.ing.add(au);fb.remove()}else alert(x.error.message)};
   var nm=row.querySelector('b');if(nm)nm.insertAdjacentElement('afterend',fb);
  });
 }catch(e){}
 folBusy=false;
}
new MutationObserver(function(){if(window.__rvf)return;window.__rvf=1;setTimeout(function(){window.__rvf=0;rvFolSweep()},300)}).observe(document.documentElement,{childList:true,subtree:true});
})();

/* v202: anchored dropdown popover (LinkedIn-style) for post/job menus */
;(function(){
var st=document.createElement('style');st.textContent='.rvpop{position:fixed;z-index:99999;min-width:230px;max-width:290px;background:#fff;border:1px solid #e4ddef;border-radius:12px;box-shadow:0 10px 34px rgba(30,15,80,.28);padding:6px;display:grid;gap:2px}.rvpop button{display:block;width:100%;text-align:start;background:transparent;border:0;padding:10px 12px;border-radius:8px;font-family:inherit;font-size:14px;font-weight:600;color:#1d1a33;cursor:pointer}.rvpop button:hover{background:#f2edff}html[data-theme=dark] .rvpop{background:#241f45;border-color:#3b3470}html[data-theme=dark] .rvpop button{color:#ece9fb}html[data-theme=dark] .rvpop button:hover{background:#2f2a5c}';document.head.appendChild(st);
window.rvPopClose=function(){var d=document.getElementById('rvpop');if(d)d.remove();document.removeEventListener('pointerdown',rvPopOut,true);document.removeEventListener('keydown',rvPopKey,true);window.removeEventListener('scroll',rvPopClose,true)};
function rvPopOut(e){var d=document.getElementById('rvpop');if(d&&!d.contains(e.target)&&!(e.target.closest&&e.target.closest('.postmenu-btn,.jobmenu-btn')))rvPopClose()}
function rvPopKey(e){if(e.key==='Escape')rvPopClose()}
window.rvPop=function(anchor,items){
 rvPopClose();
 var d=document.createElement('div');d.className='rvpop';d.id='rvpop';
 items.forEach(function(it){var b=document.createElement('button');b.type='button';b.textContent=it[0];b.onclick=function(){rvPopClose();it[1]&&it[1]()};d.appendChild(b)});
 document.body.appendChild(d);
 var r=anchor.getBoundingClientRect(),dw=d.offsetWidth,dh=d.offsetHeight;
 var rtl=document.documentElement.dir==='rtl';
 var x=rtl?r.left:(r.right-dw);
 x=Math.max(8,Math.min(x,innerWidth-dw-8));
 var y=r.bottom+6;
 if(y+dh>innerHeight-8)y=r.top-dh-6;
 if(y<8)y=8;
 d.style.left=x+'px';d.style.top=y+'px';
 setTimeout(function(){document.addEventListener('pointerdown',rvPopOut,true);document.addEventListener('keydown',rvPopKey,true);window.addEventListener('scroll',rvPopClose,true)},10);
};
})();

/* v202b: profile + chat "..." menus use the shared anchored popover */
;(function(){
function evBtn(sel,id){var b=null;var ev=window.event;if(ev&&ev.target&&ev.target.closest)b=ev.target.closest('button');return b||document.querySelector(sel)}
window.chatMenu=async function(id){
 var btn=evBtn('.dmmore',id);var ar=(typeof lang!=="undefined"&&lang==="ar");
 var r=await Promise.all([sb.from('user_blocks').select('blocked_id').eq('blocker_id',me.id).eq('blocked_id',id),sb.from('user_mutes').select('muted_id').eq('muter_id',me.id).eq('muted_id',id)]);
 var blocked=!!(r[0].data&&r[0].data.length),muted=!!(r[1].data&&r[1].data.length);
 var items=[];
 items.push([ar?'عرض الملف الشخصي':'Show profile',function(){openUser(id)}]);
 items.push([ar?'نسخ رابط الملف الشخصي':'Copy profile link',async function(){var u=location.origin+location.pathname+'?profile='+id;try{await navigator.clipboard.writeText(u);alert(ar?'تم نسخ الرابط':'Link copied')}catch(e){rvPrompt(ar?'رابط الملف':'Profile link',u)}}]);
 items.push([muted?(ar?'إلغاء الكتم':'Unmute'):(ar?'كتم':'Mute'),async function(){var x=muted?await sb.from('user_mutes').delete().eq('muter_id',me.id).eq('muted_id',id):await sb.from('user_mutes').insert({muter_id:me.id,muted_id:id});if(!x.error&&page==='msgs')msgs();alert(x.error?x.error.message:(muted?(ar?'تم إلغاء الكتم':'Unmuted'):(ar?'تم الكتم: لن تصلك إشعاراته':'Muted: no notifications from this person')))}]);
 items.push([blocked?(ar?'إلغاء الحظر':'Unblock'):(ar?'حظر':'Block'),async function(){if(!blocked&&!await rvConfirm(ar?'حظر هذا الشخص؟ لن تتمكنوا من التراسل.':'Block this person? You will not be able to message each other.'))return;var x=blocked?await sb.from('user_blocks').delete().eq('blocker_id',me.id).eq('blocked_id',id):await sb.from('user_blocks').insert({blocker_id:me.id,blocked_id:id});alert(x.error?x.error.message:(blocked?(ar?'تم إلغاء الحظر':'Unblocked'):(ar?'تم الحظر':'Blocked')))}]);
 var pr=await sb.from('profiles').select('name,headline,kind,verified').eq('id',id).maybeSingle();
 if(pr.data)items.push([ar?'الإبلاغ عن الحساب':'Report account',function(){rvReport('account',id,id,{kind:'account',name:pr.data.name||'',headline:pr.data.headline||'',account_kind:pr.data.kind||'',verified:!!pr.data.verified,captured_at:new Date().toISOString()})}]);
 rvPop(btn||document.body,items);
};
window.userMenu=async function(id){
 var btn=evBtn('button[onclick^="userMenu"]',id);var ar=(typeof lang!=="undefined"&&lang==="ar");
 var items=[];
 items.push([ar?'نسخ رابط الملف الشخصي':'Copy profile link',async function(){var u=location.origin+location.pathname+'?profile='+id;try{await navigator.clipboard.writeText(u);alert(ar?'تم نسخ الرابط':'Link copied')}catch(e){rvPrompt(ar?'رابط الملف':'Profile link',u)}}]);
 if(id!==me.id){
  var r=await Promise.all([sb.from('user_blocks').select('blocked_id').eq('blocker_id',me.id).eq('blocked_id',id),sb.from('user_mutes').select('muted_id').eq('muter_id',me.id).eq('muted_id',id),sb.from('profiles').select('name,headline,kind,verified').eq('id',id).maybeSingle()]);
  var blocked=!!(r[0].data&&r[0].data.length),muted=!!(r[1].data&&r[1].data.length);
  items.push([muted?(ar?'إلغاء الكتم':'Unmute'):(ar?'كتم':'Mute'),async function(){var x=muted?await sb.from('user_mutes').delete().eq('muter_id',me.id).eq('muted_id',id):await sb.from('user_mutes').insert({muter_id:me.id,muted_id:id});alert(x.error?x.error.message:(muted?(ar?'تم إلغاء الكتم':'Unmuted'):(ar?'تم الكتم: لن تصلك إشعاراته':'Muted: no notifications from this person')))}]);
  items.push([blocked?(ar?'إلغاء الحظر':'Unblock'):(ar?'حظر':'Block'),async function(){if(!blocked&&!await rvConfirm(ar?'حظر هذا الشخص؟ لن تتمكنوا من التراسل.':'Block this person? You will not be able to message each other.'))return;var x=blocked?await sb.from('user_blocks').delete().eq('blocker_id',me.id).eq('blocked_id',id):await sb.from('user_blocks').insert({blocker_id:me.id,blocked_id:id});alert(x.error?x.error.message:(blocked?(ar?'تم إلغاء الحظر':'Unblocked'):(ar?'تم الحظر':'Blocked')))}]);
  var p=r[2].data;
  items.push([ar?'الإبلاغ عن الحساب':'Report account',function(){rvReport('account',id,id,{kind:'account',name:p?p.name||'':'',headline:p?p.headline||'':'',account_kind:p?p.kind||'':'',verified:!!(p&&p.verified),captured_at:new Date().toISOString()})}]);
 }
 rvPop(btn||document.body,items);
};
})();

/* v204: owner Reports screen (unified reports list with snapshots + actions) */
;(function(){
var OWNER="95ab8503-f329-4731-ade5-73e034d6b6a0";
function AR2(){return (typeof lang!=='undefined'&&lang==='ar')}
var REASONS={spam:['سبام أو محتوى مضلل','Spam or misleading'],fake:['حساب مزيف','Fake account'],scam:['احتيال أو طلب أموال','Scam or asks for money'],abuse:['محتوى مسيء','Abusive or inappropriate'],other:['سبب آخر','Other']};
var TYPES={post:['منشور','Post'],job:['وظيفة','Job'],account:['حساب','Account'],message:['رسالة','Message'],photo:['صورة','Photo']};
window.rvReports=async function(){
 var ar=AR2(),app=document.getElementById('app');
 if(!me||me.id!==OWNER){app.innerHTML='<div class="card"><p class="muted">'+(ar?'غير مسموح. هذه الميزة لحساب المالك فقط.':'Not allowed. Owner account only.')+'</p></div>';return}
 window.__repFilter=window.__repFilter||'open';
 app.innerHTML='<button class="btn o" onclick="settingsRoot()">'+(ar?'رجوع إلى الإعدادات':'Back to Settings')+'</button><div class="card"><h2>'+(ar?'البلاغات':'Reports')+'</h2><div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:10px">'+[['open',ar?'مفتوحة':'Open'],['actioned',ar?'تم اتخاذ إجراء':'Actioned'],['dismissed',ar?'مرفوضة':'Dismissed'],['all',ar?'الكل':'All']].map(function(f){return '<button class="btn o" style="'+(window.__repFilter===f[0]?'border-color:#7c3aed;color:#7c3aed':'')+'" onclick="window.__repFilter=\''+f[0]+"';rvReports()\">"+f[1]+'</button>'}).join('')+'</div><div id="repres"><p class="muted">'+(ar?'جاري التحميل...':'Loading...')+'</p></div></div>';
 var q=sb.from('reports').select('id,item_type,item_id,author_id,reporter_id,reason,note,snapshot,status,created_at').order('created_at',{ascending:false}).limit(100);
 if(window.__repFilter!=='all')q=q.eq('status',window.__repFilter);
 var r=await q;
 var res=document.getElementById('repres');if(!res)return;
 if(r.error){res.innerHTML='<p class="muted">'+esc(r.error.message)+'</p>';return}
 var rows=r.data||[];
 var ids={};rows.forEach(function(x){if(x.reporter_id)ids[x.reporter_id]=1;if(x.author_id)ids[x.author_id]=1});
 var names={};var idl=Object.keys(ids);
 if(idl.length){var ps=await sb.from('profiles').select('id,name').in('id',idl);(ps.data||[]).forEach(function(p){names[p.id]=p.name})}
 res.innerHTML=rows.map(function(x){
  var s=x.snapshot||{};
  var prev=s.body?String(s.body).slice(0,140):(s.title?(String(s.title)+(s.company?' · '+s.company:'')):(s.name||s.headline||''));
  var dt=new Date(x.created_at).toLocaleString(ar?'ar-EG':'en-US',{year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'2-digit',hour12:true});
  return '<div style="border-top:1px solid rgba(124,58,237,.18);padding:10px 0"><div class="row" style="justify-content:space-between"><b>'+(TYPES[x.item_type]?TYPES[x.item_type][ar?0:1]:esc(x.item_type))+' · '+esc((REASONS[x.reason]||[x.reason,x.reason])[ar?0:1])+'</b><span class="tag">'+esc(x.status)+'</span></div>'
  +(prev?'<p style="margin:6px 0;font-size:14px">'+esc(prev)+'</p>':'')
  +(x.note?'<p class="muted" style="margin:2px 0;font-size:13px">'+esc(String(x.note).slice(0,200))+'</p>':'')
  +'<p class="muted" style="font-size:12px">'+(ar?'المبلِّغ: ':'By: ')+esc(names[x.reporter_id]||'?')+' · '+(ar?'الحساب المبلغ عنه: ':'About: ')+esc(names[x.author_id]||'-')+' · '+dt+'</p>'
  +'<div class="row" style="gap:6px;flex-wrap:wrap">'
  +(x.author_id?'<button class="btn o" onclick="rvAcctOpen(\''+x.author_id+'\')">'+(ar?'مراجعة الحساب':'Review account')+'</button>':'')
  +(x.status==='open'?'<button class="btn o" onclick="rvRepAct('+x.id+",'dismissed')\">"+(ar?'رفض البلاغ':'Dismiss')+'</button><button class="btn o" onclick="rvRepAct('+x.id+",'actioned')\">"+(ar?'تم اتخاذ إجراء':'Mark actioned')+'</button><button class="btn o" style="color:#dc2626" onclick="rvRepRemove('+x.id+')">'+(ar?'حذف المحتوى':'Remove item')+'</button>':'')
  +'</div></div>'
 }).join('')||'<p class="muted">'+(ar?'لا توجد بلاغات.':'No reports.')+'</p>';
};
window.rvRepAct=async function(id,st){var r=await sb.rpc('set_report_status',{rid:id,st:st});if(r.error)alert(r.error.message);else rvReports()};
window.rvRepRemove=async function(id){var ar=AR2();if(!await rvConfirm(ar?'حذف المحتوى المبلغ عنه نهائياً؟':'Remove the reported content permanently?'))return;var r=await sb.rpc('admin_remove_reported',{rid:id});if(r.error)alert(r.error.message);else rvReports()};
;(function wrap2(){var os=window.settings;if(typeof os!=='function'||os.rv204)return;window.settings=function(section){var ar=AR2();if(section===13){rvReports();return}var r=os.apply(this,arguments);setTimeout(function(){if(me&&me.id===OWNER){var b12=document.querySelector('#app button[onclick="settings(12)"]');if(b12&&!document.querySelector('#app button[onclick="settings(13)"]')){var b=document.createElement('button');b.setAttribute('onclick','settings(13)');b.innerHTML=(ar?'البلاغات':'Reports')+' <span style="float:inline-end">›</span>';b12.insertAdjacentElement('afterend',b)}}},140);return r};window.settings.rv204=1})();
})();

/* v206: owner analytics dashboard (counts only, SVG charts, no libs) */
;(function(){
var OWNER2='95ab8503-f329-4731-ade5-73e034d6b6a0';
function AR3(){return (typeof lang!=='undefined'&&lang==='ar')}
function rvChart(series,w,h){
 var max=Math.max.apply(null,series.concat([1]));
 var step=w/Math.max(1,series.length-1);
 var pts=series.map(function(v,i){return [i*step,h-6-(v/max)*(h-26)]});
 var line=pts.map(function(p,i){return (i?'L':'M')+p[0].toFixed(1)+','+p[1].toFixed(1)}).join(' ');
 var area=line+' L'+w+','+(h-6)+' L0,'+(h-6)+' Z';
 var dots=pts.map(function(p,i){return series[i]>0?'<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="2.5" fill="#a78bfa"/>':''}).join('');
 return '<svg viewBox="0 0 '+w+' '+h+'" style="width:100%;height:auto;display:block"><path d="'+area+'" fill="rgba(124,58,237,.18)"/><path d="'+line+'" fill="none" stroke="#7c3aed" stroke-width="2"/>'+dots+'</svg><div style="display:flex;justify-content:space-between;font-size:11px;color:#8b86ad"><span>'+(AR3()?'قبل ٣٠ يوم':'30d ago')+'</span><span>'+(AR3()?'اليوم':'today')+'</span></div>';
}
window.rvAnalytics=async function(){
 var ar=AR3(),app=document.getElementById('app');
 if(!me||me.id!==OWNER2){app.innerHTML='<div class="card"><p class="muted">'+(ar?'غير مسموح. هذه الميزة لحساب المالك فقط.':'Not allowed. Owner account only.')+'</p></div>';return}
 app.innerHTML='<button class="btn o" onclick="settingsRoot()">'+(ar?'رجوع إلى الإعدادات':'Back to Settings')+'</button><div class="card"><h2>'+(ar?'الإحصائيات':'Analytics')+'</h2><div id="anbody"><p class="muted">'+(ar?'جاري التحميل...':'Loading...')+'</p></div></div>';
 var r=await sb.rpc('admin_analytics');
 var el=document.getElementById('anbody');if(!el)return;
 if(r.error){el.innerHTML='<p class="muted">'+esc(/not_allowed/i.test(r.error.message)?(ar?'غير مسموح. هذه الميزة لحساب المالك فقط.':'Not allowed. Owner account only.'):r.error.message)+'</p>';return}
 var d=r.data||{},t=d.totals||{};
 window.__anData=d;
 var cards=[[t.users,ar?'مستخدم':'Users'],[t.companies,ar?'شركة':'Companies'],[t.verified,ar?'حساب موثّق':'Verified'],[t.suspended,ar?'حساب موقوف':'Suspended'],[t.posts,ar?'منشور':'Posts'],[t.comments,ar?'تعليق':'Comments'],[(t.jobs_open||0)+' / '+(t.jobs||0),ar?'وظائف مفتوحة/الكل':'Jobs open/all'],[t.jobs_verified,ar?'وظائف موثّقة':'Verified jobs'],[t.applications,ar?'طلب توظيف':'Applications'],[t.follows,ar?'متابعة':'Follows'],[t.messages,ar?'رسالة (عدد فقط)':'Messages (count only)'],[t.reports_open+' / '+(t.reports_total||0),ar?'بلاغات مفتوحة/الكل':'Reports open/all']];
 var ret=(d.cohort?Math.round((d.cohort_active||0)*100/d.cohort):0);
 var METRICS=[['signups',ar?'تسجيلات':'Signups'],['posts',ar?'منشورات':'Posts'],['jobs',ar?'وظائف':'Jobs'],['applications',ar?'طلبات':'Applications'],['messages',ar?'رسائل':'Messages']];
 window.__anMetric=window.__anMetric||'signups';
 el.innerHTML='<div class="row" style="gap:8px;margin-bottom:12px">'+[[d.active7||0,ar?'نشط خلال ٧ أيام':'Active 7d'],[d.active30||0,ar?'نشط خلال ٣٠ يوم':'Active 30d'],[ret+'%',ar?'معدل العودة':'Retention']].map(function(c){return '<div style="flex:1;border:1px solid rgba(124,58,237,.25);border-radius:10px;padding:10px;text-align:center"><b style="font-size:20px">'+c[0]+'</b><div class="muted" style="font-size:12px">'+c[1]+'</div></div>'}).join('')+'</div>'
 +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">'+cards.map(function(c){return '<div style="border:1px solid rgba(124,58,237,.25);border-radius:10px;padding:10px"><b style="font-size:17px">'+(c[0]===undefined?0:c[0])+'</b><div class="muted" style="font-size:12px">'+c[1]+'</div></div>'}).join('')+'</div>'
 +'<h3 style="margin:14px 0 6px">'+(ar?'آخر ٣٠ يوم':'Last 30 days')+'</h3>'
 +'<div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:8px">'+METRICS.map(function(m){return '<button class="btn o" style="padding:5px 12px;font-size:13px;'+(window.__anMetric===m[0]?'border-color:#7c3aed;color:#a78bfa':'')+'" onclick="window.__anMetric=\''+m[0]+'\';rvAnChart()">'+m[1]+'</button>'}).join('')+'</div>'
 +'<div id="anchart"></div>';
 rvAnChart();
};
window.rvAnChart=function(){
 var d=window.__anData||{},el=document.getElementById('anchart');if(!el)return;
 var m=window.__anMetric||'signups';
 var vals=(d.series||[]).map(function(s){return s[m]||0});
 el.innerHTML=rvChart(vals,340,150);
};
;(function wrap3(){var os=window.settings;if(typeof os!=='function'||os.rv206)return;window.settings=function(section){var ar=AR3();if(section===14){rvAnalytics();return}var r=os.apply(this,arguments);setTimeout(function(){if(me&&me.id===OWNER2){var b13=document.querySelector('#app button[onclick="settings(13)"]');if(b13&&!document.querySelector('#app button[onclick="settings(14)"]')){var b=document.createElement('button');b.setAttribute('onclick','settings(14)');b.innerHTML=(ar?'الإحصائيات':'Analytics')+' <span style="float:inline-end">›</span>';b13.insertAdjacentElement('afterend',b)}}},160);return r};window.settings.rv206=1})();
})();
