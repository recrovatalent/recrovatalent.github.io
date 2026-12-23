/* rv: load the conversation long-press module */
(function(){try{if(window.__rvThreadLP)return;var s=document.createElement('script');s.src='rvthread.js?v=8';var m=document.createElement('script');m.src='rvmedia.js?v=21';m.defer=1;document.head.appendChild(m);s.defer=1;document.head.appendChild(s)}catch(e){}})();
/* v199: post "..." menu on every post card + unified report dialog + hide post */
;(function(){
var st=document.createElement('style');st.textContent='.postmenu-btn{position:absolute;top:8px;inset-inline-end:8px;width:36px;height:36px;border-radius:50%;border:0;background:transparent;color:#6b6591;font-size:18px;line-height:1;cursor:pointer;padding:0;z-index:2}.postmenu-btn:hover{background:#eee9ff}html[data-theme=dark] .postmenu-btn{color:#a9a4c9}html[data-theme=dark] .postmenu-btn:hover{background:#2a2450}.expitem{position:relative}.card:has(.postmenu-btn)>.row:first-of-type,.expitem:has(.postmenu-btn)>.row:first-of-type{padding-inline-end:44px}';document.head.appendChild(st);
function AR(){return typeof lang!=='undefined'&&lang==='ar'}
function rvHidden(){try{return JSON.parse(localStorage.getItem('rvhide')||'[]')}catch(e){return[]}}
function rvUnhide(id){try{localStorage.setItem('rvhide',JSON.stringify(rvHidden().filter(function(x){return String(x)!==String(id)})))}catch(e){}document.querySelectorAll('.rvhidden').forEach(function(c){if(String(c.dataset.rvhid)===String(id)){var p=c.querySelector(':scope>.rvph');if(p)p.remove();c.classList.remove('rvhidden');delete c.dataset.rvhid}})}
window.rvUnhide=rvUnhide;
function rvSweepHidden(){var h=rvHidden();var s={};h.forEach(function(x){s[x]=1});
 document.querySelectorAll('.rvhidden').forEach(function(c){if(!s[c.dataset.rvhid]){var p=c.querySelector(':scope>.rvph');if(p)p.remove();c.classList.remove('rvhidden');delete c.dataset.rvhid}});
 if(!h.length)return;
 var ar=typeof lang!=='undefined'&&lang==='ar';
 document.querySelectorAll('[data-postmenu]').forEach(function(b){var id=b.dataset.postmenu;if(s[id]){var c=b.closest('.card,.expitem');if(!c||c.classList.contains('rvhidden'))return;c.classList.add('rvhidden');c.dataset.rvhid=id;var p=document.createElement('div');p.className='rvph';p.innerHTML='<span>'+(ar?'تم إخفاء هذا المنشور':'This post is hidden')+'</span><span class="rvphb"><button type="button" class="rvphu">'+(ar?'تراجع':'Undo')+'</button><button type="button" class="rvphm" aria-label="'+(ar?'المزيد':'More')+'">&#8942;</button></span>';p.querySelector('.rvphu').onclick=function(){rvUnhide(id)};p.querySelector('.rvphm').onclick=function(e){if(typeof rvPop==='function')rvPop(e.currentTarget,[[ar?'إلغاء الإخفاء (رجوع المنشور)':'Unhide post',function(){rvUnhide(id)}]]);else rvUnhide(id)};c.insertBefore(p,c.firstChild)}})}
(function(){var st=document.createElement('style');st.id='rvphcss';st.textContent='.rvhidden>*:not(.rvph){display:none!important}.rvhidden{padding:0!important}.rvph{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;color:#a59fc8;font-size:14px;min-height:48px}.rvphb{display:flex;align-items:center;gap:6px}.rvph button{background:transparent;border:0;color:#c4b5fd;font-weight:800;font-size:14px;cursor:pointer;padding:6px 8px;border-radius:10px}.rvph .rvphm{font-size:20px;color:#a59fc8;line-height:1}';document.head.appendChild(st)})();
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
 app.innerHTML='<button class="btn o" onclick="settingsRoot()">'+(ar?'رجوع إلى الإعدادات':'Back to Settings')+'</button><div class="card"><h2>'+(ar?'الحسابات':'Accounts')+'</h2><p class="muted">'+(ar?'ابحث بالاسم عن أي حساب لمراجعته.':'Search any account by name to review it.')+'</p><input id="acrq" placeholder="'+(ar?'اسم الحساب':'Account name')+'" style="width:100%"><div id="acrres" style="margin-top:10px"></div></div><div id="acrview"></div>';
 var res=document.getElementById('acrres'),inp=document.getElementById('acrq');
 res.addEventListener('click',function(e){var row=e.target.closest('[data-open]');if(row)rvAcctOpen(row.dataset.open)});
 function draw(list){res.innerHTML=list.map(function(p){return '<div class="srow" data-open="'+p.id+'"><span class="av">'+avatar(p)+'</span><span class="st"><b>'+esc(p.name||'')+(p.verified?badge(true,p.id):'')+'</b><span class="muted">'+esc(p.headline||'')+' · '+(p.kind==='company'?(ar?'شركة':'Company'):(ar?'شخص':'Person'))+(p.suspended?' · '+(ar?'موقوف':'SUSPENDED'):'')+'</span></span></div>'}).join('')||'<p class="muted">'+(ar?'لا نتائج.':'No results.')+'</p>'}
 var seq=0;
 function suggest(q){var my=++seq;sb.rpc('admin_search_accounts',{q:q}).then(function(r){if(my!==seq)return;if(r.error){res.innerHTML='<p class="muted">'+esc(/not_allowed/i.test(r.error.message)?(ar?'غير مسموح. هذه الميزة لحساب المالك فقط.':'Not allowed. Owner account only.'):r.error.message)+'</p>';return}draw(r.data||[])})}
 inp.addEventListener('input',function(){clearTimeout(window.__acrt);window.__acrt=setTimeout(function(){suggest(inp.value.trim())},300)});
 res.innerHTML='<p class="muted">'+(ar?'اكتب اسم الحساب للبحث.':'Type an account name to search.')+'</p>';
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
 var h='<div class="card"><div class="row"><span class="av" style="cursor:pointer" onclick="openUser(\''+id+'\')">'+avatar(p)+'</span><div><b><a href="#" class="pl" onclick="openUser(\''+id+'\');return false">'+esc(p.name||'')+'</a>'+(p.verified?badge(true,id):'')+'</b><div class="muted">'+esc(p.headline||'')+'</div><div class="muted">'+kind+' · '+(ar?'انضم':'joined')+' '+FMT(p.created_at)+'</div>'+(p.suspended?'<div style="color:#ff8080;font-weight:700">'+(ar?'الحساب موقوف':'ACCOUNT SUSPENDED')+'</div>':'')+'</div></div>'
 +'<div class="muted" style="margin-top:6px">'+(ar?'منشورات':'posts')+': '+(c.posts||0)+' · '+(ar?'وظايف':'jobs')+': '+(c.jobs||0)+' · '+(ar?'تعليقات':'comments')+': '+(c.comments||0)+' · '+(ar?'تقديمات':'applications')+': '+(c.applications||0)+' · '+(ar?'بلاغات':'reports')+': '+(c.reports||0)+'</div>'
 +'<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px">'
 +'<button class="btn o" data-act="verify" data-v="'+(p.verified?'0':'1')+'">'+(p.verified?(ar?'إلغاء التوثيق':'Unverify'):(ar?'توثيق الحساب':'Verify account'))+'</button>'
 +'<button class="btn o" data-act="suspend" data-v="'+(p.suspended?'0':'1')+'">'+(p.suspended?(ar?'رفع الإيقاف':'Unsuspend'):(ar?'إيقاف الحساب':'Suspend account'))+'</button>'
 +(p.avatar_path?'<button class="btn o" data-act="avatar">'+(ar?'إزالة الصورة':'Remove photo')+'</button>':'')
 +'</div><div style="display:flex;gap:8px;margin-top:8px"><input id="acrwarn" placeholder="'+(ar?'نص التحذير':'Warning text')+'" style="flex:1"><button class="btn o" data-act="warn">'+(ar?'تحذير':'Warn')+'</button></div><div id="acrmsg" class="help" role="status"></div></div>';
 if((d.reports||[]).length){h+='<div class="card"><b>'+(ar?'البلاغات على هذا الحساب':'Reports on this account')+'</b>'+d.reports.map(function(r){var sn=r.snapshot||{};var sntxt=sn.body||sn.title||sn.name||'';return '<div style="border-top:1px solid #352f5c;margin-top:8px;padding-top:8px"><b>'+esc(r.item_type)+'</b> · '+esc(r.reason)+' · <span class="muted">'+FMT(r.created_at)+' · '+esc(r.status)+'</span><div class="muted">'+(ar?'المُبلِغ':'by')+': '+esc(r.reporter_name||'')+'</div>'+(r.note?'<div>'+esc(r.note)+'</div>':'')+(sntxt?'<div class="muted" style="font-size:13px">'+esc(String(sntxt).slice(0,200))+'</div>':'')+'</div>'}).join('')+'</div>'}
 if((d.posts||[]).length){h+='<div class="card"><b>'+(ar?'أحدث المنشورات':'Recent posts')+'</b>'+d.posts.map(function(p2){return '<div style="border-top:1px solid #352f5c;margin-top:8px;padding-top:8px"><div>'+esc((p2.body||'').slice(0,160))+(p2.image_path?' 🖼':'')+'</div><div class="muted">'+FMT(p2.created_at)+'</div><button class="btn o" style="margin-top:4px" data-act="post" data-item="'+p2.id+'">'+(ar?'إزالة المنشور':'Remove post')+'</button></div>'}).join('')+'</div>'}
 if((d.jobs||[]).length){h+='<div class="card"><b>'+(ar?'أحدث الوظايف':'Recent jobs')+'</b>'+d.jobs.map(function(j){return '<div style="border-top:1px solid #352f5c;margin-top:8px;padding-top:8px"><b>'+esc(j.title||'')+'</b><div class="muted">'+esc(j.location||'')+' · '+FMT(j.created_at)+(j.closed?' · '+(ar?'مغلقة':'closed'):'')+'</div><button class="btn o" style="margin-top:4px" data-act="job" data-item="'+j.id+'">'+(ar?'إزالة الوظيفة':'Remove job')+'</button></div>'}).join('')+'</div>'}
 if((d.actions||[]).length){var AL={report_dismissed:ar?'بلاغ مرفوض':'Report dismissed',report_actioned:ar?'تم اتخاذ إجراء على بلاغ':'Report actioned',content_removed:ar?'حذف محتوى':'Content removed',suspended:ar?'إيقاف الحساب':'Account suspended',unsuspended:ar?'رفع الإيقاف':'Suspension lifted',verified:ar?'توثيق الحساب':'Account verified',unverified:ar?'إلغاء التوثيق':'Verification removed',warned:ar?'تحذير':'Warning'};h+='<div class="card"><b>'+(ar?'سجل الإجراءات':'Action history')+'</b>'+d.actions.map(function(x){return '<div style="border-top:1px solid #352f5c;margin-top:8px;padding-top:8px"><b>'+esc(AL[x.action]||x.action)+'</b>'+(x.item_type?' · <span class="muted">'+esc(x.item_type)+'</span>':'')+'<div class="muted">'+FMT(x.created_at)+'</div>'+(x.detail?'<div>'+esc(x.detail)+'</div>':'')+'</div>'}).join('')+'</div>'}
 view.innerHTML=h;
 if(!view.dataset.bound){view.dataset.bound='1';view.addEventListener('click',function(e){var b=e.target.closest('[data-act]');if(b)rvAcctAct(window.__acrId,b.dataset)});
 window.__acrId=id}else{window.__acrId=id}
};
window.rvAcctAct=async function(id,ds){
 var ar=AR(),what=ds.act,v=ds.v,m=document.getElementById('acrmsg'),err=null;
 if(what==='verify'){err=(await sb.rpc('set_verification',{target:id,v:v==='1'})).error}
 else if(what==='suspend'){if(v==='1'&&!await rvConfirm(ar?'إيقاف هذا الحساب؟ لن يستطيع النشر أو التقديم.':'Suspend this account? They cannot post or apply.'))return;var rs=document.getElementById('acrsreason');err=(await sb.rpc('admin_set_suspended',{p_id:id,p_flag:v==='1',p_reason:rs?rs.value.trim():null})).error}
 else if(what==='warn'){var t=document.getElementById('acrwarn').value.trim();if(t.length<2){m.textContent=ar?'اكتب نص التحذير.':'Write the warning text.';return}err=(await sb.rpc('admin_warn',{p_id:id,p_body:t})).error}
 else if(what==='avatar'){if(!await rvConfirm(ar?'إزالة صورة الملف؟':'Remove profile photo?'))return;err=(await sb.rpc('admin_remove_item',{p_type:'avatar',p_id:id})).error}
 else if(what==='post'||what==='job'){if(!await rvConfirm(ar?'إزالة هذا العنصر نهائياً؟':'Remove this item permanently?'))return;err=(await sb.rpc('admin_remove_item',{p_type:what,p_id:String(ds.item)})).error}
 if(m)m.textContent=err?err.message:(ar?'تم.':'Done.');
 if(!err)rvAcctOpen(id);
};
;(function wrap(){var os=window.settings;if(typeof os!=='function'||os.rv200)return;window.settings=function(section){var ar=AR();if(section===12){if(!me||me.id!==OWNER)return;rvAcctReview();return}var r=os.apply(this,arguments);setTimeout(function(){if(me&&me.id===OWNER){var b11=document.querySelector('#app button[onclick="settings(11)"]');if(b11&&!document.querySelector('#app button[onclick="settings(12)"]')){var b=document.createElement('button');b.setAttribute('onclick','settings(12)');b.innerHTML=(ar?'الحسابات':'Accounts')+' <span style="float:inline-end">›</span>';b11.insertAdjacentElement('afterend',b)}}},90);return r};window.settings.rv200=1})();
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
 items.push([blocked?(ar?'إلغاء الحظر':'Unblock'):(ar?'حظر':'Block'),async function(){if(!blocked&&!await rvConfirm(ar?'حظر هذا الشخص؟ سيختفي كل منكما عن الآخر، ويمكنك إلغاء الحظر من الإعدادات.':'Block this person? You will disappear from each other. You can unblock from Settings.'))return;var x=blocked?await sb.from('user_blocks').delete().eq('blocker_id',me.id).eq('blocked_id',id):await sb.from('user_blocks').insert({blocker_id:me.id,blocked_id:id});alert(x.error?x.error.message:(blocked?(ar?'تم إلغاء الحظر':'Unblocked'):(ar?'تم الحظر':'Blocked')))}]);
 var pr=await sb.from('profiles').select('name,headline,kind,verified').eq('id',id).maybeSingle();
 if(pr.data)items.push([ar?'الإبلاغ عن الحساب':'Report account',function(){rvReport('account',id,id,{kind:'account',name:pr.data.name||'',headline:pr.data.headline||'',account_kind:pr.data.kind||'',verified:!!pr.data.verified,captured_at:new Date().toISOString()})}]);
 rvPop(btn||document.body,items);
};
window.userMenu=async function(id){
 var btn=evBtn('button[onclick^="userMenu"]',id);var ar=(typeof lang!=="undefined"&&lang==="ar");
 var items=[];
 try{var __mp=await window.__rvMyPages();if(__mp.some(function(x){return x.id===id}))items.push(['Company Admin',function(){window.rvPageManage(id)}])}catch(e){}
 items.push([ar?'نسخ رابط الملف الشخصي':'Copy profile link',async function(){var u=location.origin+location.pathname+'?profile='+id;try{await navigator.clipboard.writeText(u);alert(ar?'تم نسخ الرابط':'Link copied')}catch(e){rvPrompt(ar?'رابط الملف':'Profile link',u)}}]);
 if(id!==me.id){
  var r=await Promise.all([sb.from('user_blocks').select('blocked_id').eq('blocker_id',me.id).eq('blocked_id',id),sb.from('user_mutes').select('muted_id').eq('muter_id',me.id).eq('muted_id',id),sb.from('profiles').select('name,headline,kind,verified').eq('id',id).maybeSingle()]);
  var blocked=!!(r[0].data&&r[0].data.length),muted=!!(r[1].data&&r[1].data.length);
  items.push([muted?(ar?'إلغاء الكتم':'Unmute'):(ar?'كتم':'Mute'),async function(){var x=muted?await sb.from('user_mutes').delete().eq('muter_id',me.id).eq('muted_id',id):await sb.from('user_mutes').insert({muter_id:me.id,muted_id:id});alert(x.error?x.error.message:(muted?(ar?'تم إلغاء الكتم':'Unmuted'):(ar?'تم الكتم: لن تصلك إشعاراته':'Muted: no notifications from this person')))}]);
  items.push([blocked?(ar?'إلغاء الحظر':'Unblock'):(ar?'حظر':'Block'),async function(){if(!blocked&&!await rvConfirm(ar?'حظر هذا الشخص؟ سيختفي كل منكما عن الآخر، ويمكنك إلغاء الحظر من الإعدادات.':'Block this person? You will disappear from each other. You can unblock from Settings.'))return;var x=blocked?await sb.from('user_blocks').delete().eq('blocker_id',me.id).eq('blocked_id',id):await sb.from('user_blocks').insert({blocker_id:me.id,blocked_id:id});alert(x.error?x.error.message:(blocked?(ar?'تم إلغاء الحظر':'Unblocked'):(ar?'تم الحظر':'Blocked')))}]);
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
function rvChart(rows,key,w,h){
 var ar=AR3();
 var vals=rows.map(function(s){return s[key]||0});
 var max=Math.max.apply(null,vals.concat([0]));
 if(max<1)return '<div class="muted" style="text-align:center;padding:28px 0;font-size:13px">'+(ar?'لا توجد بيانات في آخر ٣٠ يوم لهذا المقياس.':'No data in the last 30 days for this metric.')+'</div>';
 var nice=function(x){var p=Math.pow(10,String(Math.floor(x)).length-1);return Math.max(1,Math.ceil(x/p)*p)};
 max=nice(max);
 var L=30,B=22,T=10,iw=w-L-6,ih=h-T-B;
 var bw=iw/rows.length;
 var bars='',grid='',xlab='';
 for(var g=0;g<=3;g++){var yv=max*g/3,y=T+ih-(ih*g/3);
  grid+='<line x1="'+L+'" y1="'+y.toFixed(1)+'" x2="'+(w-6)+'" y2="'+y.toFixed(1)+'" stroke="'+(g?'rgba(139,134,173,.18)':'rgba(139,134,173,.45)')+'" stroke-width="1"/>'
  +'<text x="'+(L-4)+'" y="'+(y+3).toFixed(1)+'" text-anchor="end" font-size="9" fill="#8b86ad">'+Math.round(yv)+'</text>'}
 rows.forEach(function(s,i){
  var v=vals[i];if(!v)return;
  var bh=(v/max)*ih,x=L+i*bw+bw*0.18,y=T+ih-bh;
  bars+='<rect data-i="'+i+'" x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+(bw*0.64).toFixed(1)+'" height="'+bh.toFixed(1)+'" rx="2" fill="url(#anag)" style="cursor:pointer"><title>'+s.d+': '+v+'</title></rect>'});
 var step=Math.ceil(rows.length/5);
 rows.forEach(function(s,i){
  if(i%step&&i!==rows.length-1)return;
  var x=L+i*bw+bw/2,lb=(s.d||'').slice(5);
  xlab+='<text x="'+x.toFixed(1)+'" y="'+(h-8)+'" text-anchor="middle" font-size="9" fill="#8b86ad">'+lb+'</text>'});
 return '<svg viewBox="0 0 '+w+' '+h+'" style="width:100%;height:auto;display:block"><defs><linearGradient id="anag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8b5cf6"/><stop offset="1" stop-color="#5b2de8"/></linearGradient></defs>'+grid+bars+xlab+'</svg>';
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
 var ar=AR3(),m=window.__anMetric||'signups';
 var rows=d.series||[];
 var tot=rows.reduce(function(x,s){return x+(s[m]||0)},0);
 var NM={signups:ar?'تسجيلات':'Signups',posts:ar?'منشورات':'Posts',jobs:ar?'وظائف':'Jobs',applications:ar?'طلبات':'Applications',messages:ar?'رسائل':'Messages'};
 el.innerHTML='<div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:4px"><b>'+NM[m]+'</b><span class="muted" style="font-size:12px">'+(ar?'الإجمالي ٣٠ يوم: ':'30-day total: ')+'<b>'+tot+'</b></span></div>'
 +rvChart(rows,m,340,170)
 +'<div id="antip" class="muted" style="font-size:12px;min-height:16px;text-align:center">'+(ar?'اضغط على أي عمود لعرض قيمته.':'Tap a bar to see its value.')+'</div>';
 el.querySelectorAll('rect[data-i]').forEach(function(r){
  r.addEventListener('click',function(){
   var s=rows[+r.getAttribute('data-i')];if(!s)return;
   var tip=document.getElementById('antip');if(tip)tip.innerHTML='<b>'+esc(s.d)+'</b>: '+(s[m]||0)+' '+NM[m];
   el.querySelectorAll('rect[data-i]').forEach(function(x){x.setAttribute('fill','url(#anag)')});
   r.setAttribute('fill','#c4b5fd');
  });
 });
};
;(function wrap3(){var os=window.settings;if(typeof os!=='function'||os.rv206)return;window.settings=function(section){var ar=AR3();if(section===14){rvAnalytics();return}var r=os.apply(this,arguments);setTimeout(function(){if(me&&me.id===OWNER2){var b13=document.querySelector('#app button[onclick="settings(13)"]');if(b13&&!document.querySelector('#app button[onclick="settings(14)"]')){var b=document.createElement('button');b.setAttribute('onclick','settings(14)');b.innerHTML=(ar?'الإحصائيات':'Analytics')+' <span style="float:inline-end">›</span>';b13.insertAdjacentElement('afterend',b)}}},160);return r};window.settings.rv206=1})();
})();

/* v207: grouped settings home + owner Admin page + single-step Back fix */
;(function(){
var OWNER='95ab8503-f329-4731-ade5-73e034d6b6a0';
function AR(){return typeof lang!=='undefined'&&lang==='ar'}
var st=document.createElement('style');st.textContent='.rvsetlist{display:grid;gap:10px}.rvsetlist button{text-align:start;border:1px solid #e7e3f0;border-radius:12px;padding:17px;background:#fff;color:#12104F;font:inherit;cursor:pointer}.rvsetlist button:hover{background:#f5f1ff}html[data-theme=dark] .rvsetlist button{border:1px solid #352f5c;background:#1c1933;color:#ece9fb}.rvsetlist button span{float:inline-end}';document.head.appendChild(st);
function P(){try{return prof||{}}catch(e){return{}}}
function row(oc,label){return '<button onclick="'+oc+'">'+label+' <span>›</span></button>'}
function backBtn(ar){return '<button class="btn o settingsback" onclick="window.rvBack?rvBack():settingsRoot()">'+(ar?'رجوع':'Back')+'</button>'}
function mark(sec){try{if(typeof rememberScreen==='function')rememberScreen({section:sec})}catch(e){}}
window.rvSetHome=function(){
 var ar=AR(),app=document.getElementById('app');if(!app||typeof me==='undefined'||!me)return;
 var p=P(),owner=me.id===OWNER;
 mark(null);
 app.innerHTML='<div class="card"><h2>'+(ar?'الإعدادات':'Settings')+'</h2>'
 +'<div style="display:flex;flex-direction:row;gap:12px;align-items:center;margin:10px 0 16px"><span class="av" style="display:block;width:64px;height:64px;flex:none">'+avatar(p)+'</span><div style="min-width:0"><b style="font-size:18px">'+esc(p.name||'')+(p.verified?badge(true,me.id):'')+'</b><div class="muted" style="font-size:13px">'+esc(p.headline||'')+'</div><div class="muted" style="font-size:12px;overflow-wrap:anywhere">'+esc(me.email||'')+'</div></div></div>'
 +'<div class="rvsetlist">'
 +row('settings(20)',ar?'الحساب':'Account')
 +row('settings(21)',ar?'تسجيل الدخول والأمان':'Sign in & security')
 +row('settings(22)',ar?'الخصوصية والظهور':'Privacy & visibility')
 +row('settings(5)',ar?'المظهر':'Appearance')
 +(owner?row('settings(25)',ar?'لوحة الإدارة':'Admin'):'')
 +'</div></div>';
 window.scrollTo(0,0);
};
var GRPS={
 20:function(ar,p){return {t:ar?'الحساب':'Account',items:[[9,p&&p.verified?(ar?'حسابك موثّق':'Verified account'):(ar?'احصل على علامة التوثيق':'Get verified')],[0,ar?'اللغة':'Language'],[2,ar?'تغيير البريد الإلكتروني':'Change email'],[8,ar?'الأرشيف':'Archive'],[3,ar?'إغلاق الحساب':'Close account']]}},
 21:function(ar){return {t:ar?'تسجيل الدخول والأمان':'Sign in & security',items:[[1,ar?'تغيير كلمة المرور':'Change password'],[28,ar?'الأمان والجلسات النشطة':'Security & active sessions']]}},
 22:function(ar){return {t:ar?'الخصوصية والظهور':'Privacy & visibility',items:[[4,ar?'الخصوصية والسيرة الذاتية':'Privacy & private CV'],[11,ar?'خصوصية الرسائل':'Message privacy'],[7,ar?'حالة النشاط':'Active status'],[6,ar?'الأشخاص المحظورون':'Blocked people']]}}
};
window.rvSetGroup=function(g){
 var ar=AR(),app=document.getElementById('app');if(!app)return;
 var d=GRPS[g](ar,P());mark(g);
 app.innerHTML=backBtn(ar)+'<div class="card"><h2>'+d.t+'</h2><div class="rvsetlist">'+d.items.map(function(it){return row('settings('+it[0]+')',it[1])}).join('')+'</div></div>';
 window.scrollTo(0,0);
};
window.rvAdmin=function(){
 var ar=AR(),app=document.getElementById('app');if(!app)return;
 if(typeof me==='undefined'||!me||me.id!==OWNER){rvSetHome();return}
 mark(25);
 app.innerHTML=backBtn(ar)+'<div class="card"><h2>'+(ar?'لوحة الإدارة':'Admin')+'</h2><div class="rvsetlist">'
 +row('settings(26)',ar?'التوثيقات':'Verifications')
 +row('settings(10)',ar?'طلبات التوثيق':'Verification requests')
 +row('settings(27)',ar?'بلاغات الرسائل':'Message reports')
 +row('settings(12)',ar?'مراجعة الحسابات':'Account review')
 +row('settings(13)',ar?'البلاغات':'Reports')
 +row('settings(14)',ar?'الإحصائيات':'Analytics')
 +'</div></div>';
 window.scrollTo(0,0);
};
window.rvSecurity=async function(){
 var ar=AR(),app=document.getElementById('app');if(!app)return;
 mark(28);
 app.innerHTML=backBtn(ar)+'<div class="card"><h2>'+(ar?'الأمان وتسجيل الدخول':'Security and login')+'</h2><div id="secbox" class="muted">...</div></div>';
 var g=await sb.auth.getUser();var u=g.data&&g.data.user;if(!u)return;
 var ids=(u.identities||[]).map(function(i){return i.provider==='google'?'Google':(i.provider==='email'?(ar?'البريد وكلمة المرور':'Email and password'):i.provider)});
 var ls=u.last_sign_in_at?new Date(u.last_sign_in_at).toLocaleString('en-US',{year:'numeric',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',hour12:true}):'-';
 var box=document.getElementById('secbox');if(!box)return;
 box.innerHTML='<p><b>'+(ar?'البريد':'Email')+'</b><br>'+esc(u.email||'')+'</p><p><b>'+(ar?'طرق تسجيل الدخول':'Sign-in methods')+'</b><br>'+esc(ids.join(', ')||'-')+'</p><p><b>'+(ar?'آخر تسجيل دخول':'Last sign-in')+'</b><br>'+esc(ls)+'</p><p class="help">'+(ar?'إذا شككت أن أحداً دخل حسابك، اخرج من الأجهزة الأخرى ثم غيّر كلمة المرور.':'If you think someone else used your account, sign out of other devices, then change your password.')+'</p><button class="btn o" id="sc1">'+(ar?'الخروج من الأجهزة الأخرى':'Sign out of other devices')+'</button> <button class="btn" id="sc2">'+(ar?'الخروج من كل الأجهزة':'Sign out of all devices')+'</button><div id="scm" class="help" role="status"></div>';
 document.getElementById('sc1').onclick=async function(){var x=await sb.auth.signOut({scope:'others'});document.getElementById('scm').textContent=x.error?x.error.message:(ar?'تم الخروج من الأجهزة الأخرى.':'Signed out of other devices.')};
 document.getElementById('sc2').onclick=async function(){if(!await rvConfirm(ar?'الخروج من كل الأجهزة بما فيها هذا الجهاز؟':'Sign out of all devices, including this one?'))return;await sb.auth.signOut({scope:'global'});location.reload()};
};
;(function wrap(){
 var os=window.settings;if(typeof os!=='function'||os.rv207)return;
 window.settings=function(section){
  if(section===undefined){
   try{var q=new URLSearchParams(location.search).get('section');if(q!==null&&q!=='')return os.apply(this,arguments)}catch(e){}
   rvSetHome();return;
  }
  if(section>=20&&section<=22){rvSetGroup(section);return}
  if(section===25){rvAdmin();return}
  if(section===26){if(typeof me==='undefined'||!me||me.id!==OWNER){rvSetHome();return}window.rvVerify();return}
  if(section===27){if(typeof me==='undefined'||!me||me.id!==OWNER){rvSetHome();return}window.rvMsgReports();return}
  if(section===28){rvSecurity();return}
  return os.apply(this,arguments);
 };
 window.settings.rv207=1;
})();
/* one-step Back: intercept back-like buttons at window capture so the two legacy handlers in app2 never double-fire */
window.addEventListener('click',function(e){
 try{
  var b=e.target&&e.target.closest&&e.target.closest('#app button,#app a');if(!b)return;
  var tx=(b.textContent||'').trim();
  if(!(b.classList.contains('rvback')||b.classList.contains('settingsback')||/^[\u2190\u2192]?\s*(Back|\u0631\u062c\u0648\u0639|\u0627\u0644\u0639\u0648\u062f\u0629)(\s|$)/.test(tx)))return;
  if(!(window.rvStack&&window.rvStack()>0))return;
  e.preventDefault();e.stopImmediatePropagation();e.stopPropagation();
  window.rvBack();
 }catch(x){}
},true);
})();

/* v207b: header "..." Me menu cleanup (ask 10) */
;(function(){
var OWNER='95ab8503-f329-4731-ade5-73e034d6b6a0';
function AR(){return typeof lang!=='undefined'&&lang==='ar'}
function fixMenu(){
 var m=document.getElementById('moremenu');if(!m||m.hidden)return;
 if(typeof me==='undefined'||!me)return;
 var ar=AR();
 var mp=m.querySelector("button[onclick=\"go('profile')\"]");if(mp)mp.remove();
 var vr=m.querySelector('#vrmenu');
 if(vr){
  if(me.id===OWNER){
   vr.id='rvadmmenu';
   vr.setAttribute('onclick',"document.getElementById('moremenu').hidden=true;page='settings';settings(25)");
   var s=vr.querySelector('span');if(s)s.textContent=ar?'لوحة الإدارة':'Admin';
  }else vr.remove();
 }
 var lo=m.querySelector('.logoutitem'),adm=m.querySelector('#rvadmmenu');
 if(adm&&lo&&adm.nextSibling!==lo)lo.parentNode.insertBefore(adm,lo);
}
setInterval(function(){if(document.hidden)return;fixMenu()},2000);
})();

/* v211: keep-alive tabs - switching tabs restores the cached DOM + exact scroll instantly (no refetch, no re-render); tapping the active tab scrolls to top and refreshes; pull-to-refresh and the new-posts pill are the other refresh paths */
;(function(){
var TABS={feed:1,jobs:1,network:1,alerts:1};
var C={},Y={};
function curPage(){try{return (typeof page!=='undefined')?page:null}catch(e){return null}}
function restoreTo(y){var n=0;var iv=setInterval(function(){n++;window.scrollTo(0,y);if(n>14&&(document.documentElement.scrollHeight>=y+window.innerHeight||n>24)){window.scrollTo(0,y);clearInterval(iv)}},80)}
function wrapGo(){
 var og=window.go;
 if(typeof og!=='function'||og.rv211)return;
 window.go=function(p){
  var cur=curPage();
  var same=cur===p;
  if(same){if(TABS[p]&&window.scrollY>10)window.scrollTo({top:0,behavior:'smooth'});return og.apply(this,arguments)}
  var app=document.getElementById('app');
  if(!app)return og.apply(this,arguments);
  if(cur&&TABS[cur]){Y[cur]=window.scrollY;var box=C[cur]||(C[cur]=document.createElement('div'));while(app.firstChild)box.appendChild(app.firstChild)}
  if(TABS[p]&&C[p]&&C[p].firstChild){
   while(C[p].firstChild)app.appendChild(C[p].firstChild);
   C[p]=null;
   try{window.onlySaved=false;page=p;viewId=null;history.replaceState(null,"",location.pathname)}catch(e){}
   try{document.querySelectorAll('nav#nav button[data-p]').forEach(function(b){b.classList.toggle('on',b.getAttribute('data-p')===p)})}catch(e){}
   var y=Y[p]||0;if(y>10)restoreTo(y);else window.scrollTo(0,0);
   return;
  }
  var r=og.apply(this,arguments);
  var y2=Y[p];if(y2&&y2>10)restoreTo(y2);else window.scrollTo(0,0);
  return r;
 };
 window.go.rv211=1;
}
wrapGo();
window.addEventListener('load',function(){setTimeout(wrapGo,50)});
})();
/* v210: "New posts" pill on the feed (60s check, tap to load) */
;(function(){
function AR(){return typeof lang!=='undefined'&&lang==='ar'}
var st=document.createElement('style');st.textContent='#rvnewpill{position:fixed;top:calc(64px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);z-index:9000;background:#5b2de8;color:#fff;border:0;border-radius:999px;padding:9px 20px;font:inherit;font-size:14px;font-weight:700;box-shadow:0 6px 20px rgba(0,0,0,.35);cursor:pointer;display:none}#rvnewpill.show{display:block}';document.head.appendChild(st);
var pill=document.createElement('button');pill.id='rvnewpill';pill.type='button';document.body.appendChild(pill);
function pillText(){pill.textContent=AR()?'منشورات جديدة':'New posts'}
pillText();
pill.onclick=async function(){
 pill.classList.remove('show');
 window.scrollTo({top:0,behavior:'smooth'});
 try{if(typeof loadPosts==='function')await loadPosts()}catch(e){}
 try{var r=await sb.from('posts').select('created_at').is('archived_at',null).order('created_at',{ascending:false}).limit(1);window.__feedTop=(r.data&&r.data[0]&&r.data[0].created_at)||null}catch(e){}
};
function markTop(){
 setTimeout(async function(){
  try{var r=await sb.from('posts').select('created_at').is('archived_at',null).order('created_at',{ascending:false}).limit(1);window.__feedTop=(r.data&&r.data[0]&&r.data[0].created_at)||null}catch(e){}
 },800);
}
function wrapLP(){
 var o=window.loadPosts;
 if(typeof o!=='function'||o.rv210)return;
 window.loadPosts=async function(){var r=await o.apply(this,arguments);pill.classList.remove('show');markTop();return r};
 window.loadPosts.rv210=1;
}
wrapLP();window.addEventListener('load',function(){setTimeout(wrapLP,400)});
setInterval(async function(){
 try{
  if(typeof page==='undefined'||page!=='feed'){pill.classList.remove('show');return}
  if(typeof me==='undefined'||!me)return;
  if(!document.getElementById('posts'))return;
  if(document.hidden)return;
  if(!window.__feedTop){markTop();return}
  var r=await sb.from('posts').select('created_at').is('archived_at',null).order('created_at',{ascending:false}).limit(1);
  var newest=(r.data&&r.data[0]&&r.data[0].created_at)||null;
  if(newest&&window.__feedTop&&newest>window.__feedTop){pillText();pill.classList.add('show')}
 }catch(e){}
},60000);
})();

/* v214: msgs poll - invalidate stale cache before re-render so poll-driven updates render fresh data once */
;(function(){
function install214(){
 if(typeof sb==='undefined'||typeof msgs!=='function')return;
 if(window.msgsPollRefresh&&window.msgsPollRefresh.rv214)return;
 window.msgsPollRefresh=async function(){try{var ae0=document.activeElement;if(ae0&&(ae0.id==='mi'||ae0.id==='dmsearch'))return;var s;
  if(chatWith){var f='and(sender_id.eq.'+me.id+',recipient_id.eq.'+chatWith+'),and(sender_id.eq.'+chatWith+',recipient_id.eq.'+me.id+')';var r=await sb.from('messages').select('id,read_at,edited_at').or(f).order('id');var ids=(r.data||[]).map(function(m){return m.id});var rr=ids.length?await sb.from('message_reactions').select('message_id',{count:'exact',head:true}).in('message_id',ids):{count:0};s='c'+chatWith+'|'+(r.data||[]).map(function(m){return m.id+(m.read_at?'r':'u')+(m.edited_at||'')}).join(',')+'|'+(rr.count||0)}
  else{var r2=await sb.from('messages').select('id,read_at,recipient_id,sender_id').or('sender_id.eq.'+me.id+',recipient_id.eq.'+me.id).order('id',{ascending:false}).limit(60);s='l|'+(r2.data||[]).map(function(m){return m.id+(m.read_at?'r':'u')}).join(',')}
  if(window.__msigHold&&Date.now()<window.__msigHold){window.__msig=s;return}
  if(window.__msig!==undefined&&window.__msig!==s){window.__msig=s;window.__msgCache=null;msgs()}else window.__msig=s}catch(e){}};
 window.msgsPollRefresh.rv214=1;
}
install214();
window.addEventListener('load',function(){setTimeout(install214,60)});
})();

/* v217/v220: instant silent tab switching - no entrance-animation replay (ghosting), scroll restored in the same frame and held until the page is tall enough; visible build label */
;(function(){
var Y={},iv=null;
function cur(){try{return page}catch(e){return null}}
addEventListener('scroll',function(){if(window.__rvBusy)return;var c=cur();if(c)Y[c]=window.scrollY},{passive:true});
function settle(target){
 var n=0;clearInterval(iv);
 iv=setInterval(function(){
  n++;
  if(window.__rvAbort){clearInterval(iv);window.__rvBusy=0;return}
  var max=Math.max(0,document.documentElement.scrollHeight-window.innerHeight);
  var y=Math.min(target,max);
  if(Math.abs(window.scrollY-y)>1)window.scrollTo(0,y);
  if((max>=target&&Math.abs(window.scrollY-target)<2)||n>14){clearInterval(iv);window.__rvBusy=0}
 },60);
}
var og=window.go;
if(typeof og==='function'&&!og.rv217){
 window.go=function(p){
  var before=cur(),a=document.getElementById('app');
  if(before===p){if(window.scrollY>4){window.scrollTo({top:0,behavior:'smooth'});return}return og.apply(this,arguments)}
  window.__rvAbort=0;
  var target=Y[p]||0;
  if(a){a.classList.remove('rvpg');a.style.minHeight=document.documentElement.scrollHeight+'px'}
  var r=og.apply(this,arguments);
  if(a){
   window.__rvBusy=1;
   var max0=Math.max(0,document.documentElement.scrollHeight-window.innerHeight);
   window.scrollTo(0,Math.min(target,max0));
   settle(target);
   setTimeout(function(){a.style.minHeight=''},1200);
  }
  return r;
 };
 window.go.rv217=1;window.go.rv211=1;
}
function buildLabel(){
 try{
  if(document.getElementById('rvbuild'))return;
  var app=document.getElementById('app');if(!app)return;
  var card=app.querySelector('.settingslist')||app.querySelector('.card');if(!card)return;
  var mine=+((document.querySelector('meta[name=rv]')||{}).content||0);
  var lbl=(document.querySelector('meta[name=rvl]')||{}).content;
  var ar=(typeof lang!=='undefined'&&lang==='ar');
  var d=document.createElement('div');d.id='rvbuild';
  d.style.cssText='text-align:center;font-size:12px;opacity:.7;margin:16px 0 10px;cursor:pointer;user-select:none';
  d.textContent=(ar?'الإصدار ':'Version ')+(lbl||mine);
  d.onclick=function(){try{window.rvVer()}catch(e){}};
  app.appendChild(d);
 }catch(e){}
}
function addForgot(){
 try{
  var cur=document.getElementById('scurrent');if(!cur)return;
  var box=cur.parentNode;if(!box||box.querySelector('.rvforgot'))return;
  var ar=(typeof lang!=='undefined'&&lang==='ar');
  var b=document.createElement('button');b.type='button';b.className='btn o rvforgot';
  b.style.cssText='width:100%;margin-top:12px';
  b.textContent=ar?'نسيت كلمة المرور؟ أرسل رمزاً إلى بريدي':'Forgot password? Send a code to my email';
  b.onclick=function(){try{window.forgotFlow((typeof me!=='undefined'&&me&&me.email)||'')}catch(e){}};
  box.appendChild(b);
 }catch(e){}
}
var of=window.forgotFlow;
if(typeof of==='function'&&!of.rv219){window.forgotFlow=function(email){var r=of.apply(this,arguments);try{if(email){var f=document.getElementById('fpem');if(f&&!f.value)f.value=email}}catch(e){}return r};window.forgotFlow.rv219=1}
var os=window.settings;
if(typeof os==='function'&&!os.rv217){window.settings=function(){var r=os.apply(this,arguments);setTimeout(function(){buildLabel();addForgot()},80);return r};window.settings.rv217=1}
setTimeout(function(){buildLabel();addForgot()},1500);
})();

/* v221: native feel + image handling - no tap highlight, no text selection on UI, no scrollbars, press feedback, no long-press menu, lazy/async images */
;(function(){
var st=document.createElement('style');st.id='rvnative';
st.textContent='html,body{-webkit-tap-highlight-color:transparent!important;overscroll-behavior:none!important}'+
'body,#app,nav,#nav,header,.card,.row,button,.btn,a,label,span,div{-webkit-user-select:none;user-select:none}'+
'input,textarea,select,[contenteditable="true"],[contenteditable=""]{-webkit-user-select:text!important;user-select:text!important}'+
'::-webkit-scrollbar{width:0!important;height:0!important;display:none!important}'+
'html{scrollbar-width:none}'+
'button,.btn,a,[onclick]{transition:transform .07s ease,opacity .07s ease}'+
'button:active,.btn:active,a:active,[onclick]:active{transform:scale(.975);opacity:.86}'+
'.card:active{transform:none}'+
'';
document.head.appendChild(st);
try{document.addEventListener('contextmenu',function(e){var t=e.target;if(t&&/^(INPUT|TEXTAREA)$/.test(t.tagName))return;if(t&&t.isContentEditable)return;e.preventDefault()},false)}catch(e){}
function imgPass(){
 try{
  var im=document.querySelectorAll('#app img');
  for(var i=0;i<im.length;i++){
   var g=im[i];
   if(!g.getAttribute('decoding'))g.setAttribute('decoding','async');
   if(!g.hasAttribute('loading')&&!g.closest('.dmlog'))g.setAttribute('loading','lazy');
   if(!g.getAttribute('draggable'))g.setAttribute('draggable','false');
  }
 }catch(e){}
}
var mo=null;
function watch(){
 try{
  if(mo||!window.MutationObserver)return;
  var app=document.getElementById('app');if(!app)return;
  var t=null;
  mo=new MutationObserver(function(){clearTimeout(t);t=setTimeout(imgPass,120)});
  mo.observe(app,{childList:true,subtree:true});
 }catch(e){}
}
watch();setTimeout(watch,1200);setTimeout(imgPass,1500);
})();

/* v222: first-load skeletons for the feed + preconnect warmup (no blank screen, no spinner flash) */
;(function(){
try{
 var st=document.createElement('style');st.id='rvskelcss';
 st.textContent='@keyframes rvshim{0%{background-position:-220px 0}100%{background-position:320px 0}}'+
 '.rvskel{background:#1c1933;border:1px solid #352f5c;border-radius:14px;padding:14px;margin:0 0 12px}'+
 '.rvskel .l{height:12px;border-radius:6px;background:linear-gradient(90deg,#241f42 0%,#332c5e 40%,#241f42 80%);background-size:320px 100%;animation:rvshim 1.1s linear infinite;margin:8px 0}'+
 '.rvskel .top{display:flex;gap:10px;align-items:center}'+
 '.rvskel .av{width:44px;height:44px;border-radius:50%;background:linear-gradient(90deg,#241f42 0%,#332c5e 40%,#241f42 80%);background-size:320px 100%;animation:rvshim 1.1s linear infinite;flex:none}'+
 'body.rvskel #app::before{display:none!important}';
 document.head.appendChild(st);
 var q=new URLSearchParams(location.search).get('screen');
 var want=(q===null||q===''||q==='feed');
 if(!want)return;
 if(document.body.classList.contains('booted'))return;
 var app=document.getElementById('app');if(!app)return;
 var html='';
 for(var i=0;i<3;i++){html+='<div class="rvskel"><div class="top"><div class="av"></div><div style="flex:1"><div class="l" style="width:42%"></div><div class="l" style="width:26%"></div></div></div><div class="l" style="width:88%;margin-top:14px"></div><div class="l" style="width:64%"></div><div class="l" style="width:100%;height:34px;margin-top:12px"></div></div>'}
 app.innerHTML=html;
 document.body.classList.add('rvskel');
 var iv=setInterval(function(){
  if(document.body.classList.contains('booted')||!document.querySelector('.rvskel')){document.body.classList.remove('rvskel');clearInterval(iv)}
 },200);
 setTimeout(function(){document.body.classList.remove('rvskel');clearInterval(iv)},8000);
}catch(e){}
})();

/* v223: password recovery that never asks for an email when we already know the account */
;(function(){
var E=function(id){return document.getElementById(id)};
function isAr(){try{return lang==='ar'}catch(e){return false}}
function tx(en,a){return isAr()?a:en}
function mask(em){try{var p=String(em).split('@');if(p.length!==2)return String(em);var n=p[0];return (n[0]||'')+'***@'+p[1]}catch(e){return String(em)}}
function shell(inner){var app=E('app');if(app)app.innerHTML='<div class="card auth fpflow">'+inner+'</div>'}
function msg(c,t){var m=E('fpmsg');if(m){m.className=c;m.textContent=t}}
function codeScreen(em,note){
 shell('<h2>'+tx('Enter the code','أدخل الرمز')+'</h2><p class="help">'+tx('We sent a code to ','أرسلنا رمزاً إلى ')+'<b dir="ltr">'+mask(em).replace(/</g,'')+'</b>. '+tx('Check your inbox and spam.','تحقق من الوارد والرسائل المزعجة.')+(note?'<br>'+note:'')+'</p><label for="fpcode">'+tx('Code from email','الرمز من البريد')+'</label><input id="fpcode" inputmode="numeric" autocomplete="one-time-code" maxlength="10" style="letter-spacing:6px;font-size:20px;text-align:center"><button class="btn authbtn" id="fpver" type="button">'+tx('Verify code','تأكيد الرمز')+'</button><div id="fpmsg" role="status" style="margin-top:12px;font-size:14px"></div><p class="fprow" style="text-align:center;margin:16px 0 0;font-size:14px"><a href="#" id="fpagain">'+tx('Send a new code','إرسال رمز جديد')+'</a> &middot; <a href="#" id="fpback">'+tx('Back','رجوع')+'</a></p>');
 E('fpback').onclick=function(ev){ev.preventDefault();try{if(typeof settings==='function'&&me)settings(1);else render()}catch(e){render()}};
 E('fpagain').onclick=async function(ev){ev.preventDefault();try{await sb.auth.resetPasswordForEmail(em,{redirectTo:location.origin+location.pathname});msg('ok',tx('A new code was sent.','تم إرسال رمز جديد.'))}catch(e){msg('ok',tx('A new code was sent.','تم إرسال رمز جديد.'))}};
 E('fpcode').onkeydown=function(ev){if(ev.key==='Enter')E('fpver').click()};
 E('fpver').onclick=async function(){
  var c=(E('fpcode').value||'').replace(/\s/g,'');
  if(c.length<6){msg('err',tx('Enter the code from the email.','اكتب الرمز من البريد.'));return}
  var b=E('fpver');b.disabled=true;
  try{recovering=true}catch(e){}
  var r=await sb.auth.verifyOtp({email:em,token:c,type:'recovery'});
  b.disabled=false;
  if(r.error){try{recovering=false}catch(e){}msg('err',tx('That code is wrong or expired. Try again or send a new code.','الرمز خاطئ أو منتهي. حاول مجدداً أو أرسل رمزاً جديداً.'));return}
  try{recoveryView()}catch(e){location.reload()}
 };
 var f=E('fpcode');if(f)setTimeout(function(){try{f.focus()}catch(e){}},250);
}
async function sendThenCode(em,note){
 shell('<h2>'+tx('Sending a code','جارٍ إرسال الرمز')+'</h2><p class="help">'+tx('To ','إلى ')+'<b dir="ltr">'+mask(em).replace(/</g,'')+'</b>…</p>');
 try{await sb.auth.resetPasswordForEmail(em,{redirectTo:location.origin+location.pathname})}catch(e){}
 codeScreen(em,note||'');
}
window.forgotFlow=function(email){
 if(email){return sendThenCode(email)}
 shell('<h2>'+tx('Recover your account','استعادة حسابك')+'</h2><p class="help">'+tx('Enter the email of your account. We will send a code to it.','اكتب بريد حسابك وسنرسل إليه رمزًا.')+'</p><label for="fpem">'+tx('Email','البريد الإلكتروني')+'</label><input id="fpem" type="email" autocomplete="username" inputmode="email" autocapitalize="none" spellcheck="false"><button class="btn authbtn" id="fpsend" type="button">'+tx('Send code','إرسال الرمز')+'</button><div id="fpmsg" role="status" style="margin-top:12px;font-size:14px"></div><p class="fprow" style="text-align:center;margin:16px 0 0;font-size:14px"><a href="#" id="fpback">'+tx('Back to login','العودة لتسجيل الدخول')+'</a></p>');
 var e0=E('em');if(e0&&e0.value)E('fpem').value=e0.value.trim();
 E('fpback').onclick=function(ev){ev.preventDefault();try{render()}catch(e){}};
 E('fpem').onkeydown=function(ev){if(ev.key==='Enter')E('fpsend').click()};
 E('fpsend').onclick=function(){
  var em=(E('fpem').value||'').trim().toLowerCase();
  if(!em||em.indexOf('@')<1){msg('err',tx('Enter a valid email.','اكتب بريدًا صحيحًا.'));return}
  sendThenCode(em,'');
 };
};
window.forgotFlow.rv223=1;
})();

/* v224c: version check on every open/focus: fetch index.html fresh, compare rv meta with the running build, purge caches and reload once if newer */
;(function(){
function chk(){
 try{
  var mine=parseInt((document.querySelector('meta[name=rv]')||{}).content,10)||0;
  fetch('/index.html?vc='+Date.now(),{cache:'no-store',headers:{Range:'bytes=0-4095'}}).then(function(r){return r.text()}).then(function(t){
   var m=t.match(/name="rv"\s+content="(\d+)"/)||t.match(/content="(\d+)"\s+name="rv"/);if(!m)return;
   var live=parseInt(m[1],10);
   if(live>mine){
    var k='rvvc'+live;if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,'1');
    var done=function(){location.reload()};
    try{(caches?caches.keys():Promise.resolve([])).then(function(ks){return Promise.all(ks.map(function(x){return caches.delete(x)}))}).then(done,done)}catch(e){done()}
   }
  }).catch(function(){});
 }catch(e){}
}
setTimeout(chk,2500);
document.addEventListener('visibilitychange',function(){if(!document.hidden)chk()});
})();

/* v225: Settings "Version & updates" section: current version, check, update-now (clear caches + reload), last checked */
;(function(){
function ar(){return typeof lang!=='undefined'&&lang==='ar'}
function mine(){return parseInt((document.querySelector('meta[name=rv]')||{}).content,10)||0}
function label(){return (document.querySelector('meta[name=rvl]')||{}).content||mine()}
function isApp(){try{if((document.referrer||'').indexOf('android-app://')===0)sessionStorage.setItem('rvapp','1');return sessionStorage.getItem('rvapp')==='1'||navigator.standalone===true||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||matchMedia('(display-mode: minimal-ui)').matches}catch(e){return false}}
function fmt(d){var h=d.getHours(),m=('0'+d.getMinutes()).slice(-2),p=h>=12?(ar()?'م':'PM'):(ar()?'ص':'AM');h=h%12||12;return h+':'+m+' '+p}
function apply(){
 var done=function(){location.reload()};
 try{if(navigator.serviceWorker)navigator.serviceWorker.getRegistrations().then(function(rs){rs.forEach(function(r){try{r.unregister()}catch(e){}})}).catch(function(){})}catch(e){}
 try{caches.keys().then(function(ks){return Promise.all(ks.map(function(k){return caches.delete(k)}))}).then(done,done)}catch(e){done()}
}
function check(box,manual){
 var st=box.querySelector('#rvvst'),lc=box.querySelector('#rvvlc'),bt=box.querySelector('#rvvbtn');
 st.textContent=ar()?'جارٍ التحقق...':'Checking...';
 fetch('/index.html?vc='+Date.now(),{cache:'no-store',headers:{Range:'bytes=0-4095'}}).then(function(r){return r.text()}).then(function(t){
  var m=t.match(/name="rv"\s+content="(\d+)"/);if(!m)throw 0;
  var live=parseInt(m[1],10);window.__rvLast=new Date();
  lc.textContent=(ar()?'آخر تحقق: ':'Last checked: ')+fmt(window.__rvLast);
  if(live>mine()){var lm=t.match(/name="rvl"\s+content="([^"]+)"/);st.textContent=(ar()?'تحديث متاح (الإصدار ':'Update available (version ')+(lm?lm[1]:live)+')';st.style.color='#b45309';bt.textContent=ar()?'تحديث الآن':'Update now';bt.style.display='block';bt.onclick=apply}
  else{st.textContent=ar()?'أنت على أحدث إصدار':'You are up to date';st.style.color='#15803d';bt.style.display='none'}
 }).catch(function(){st.textContent=ar()?'تعذر التحقق، تأكد من الاتصال':'Could not check, check your connection';lc.textContent=''});
}
function mount(){
 try{
  var app=document.getElementById('app');if(!app||document.getElementById('rvvbox'))return;
  var old=document.getElementById('rvbuild');if(!old)return;
  if(!isApp()){old.remove();return}
  var box=document.createElement('div');box.id='rvvbox';box.className='card';box.style.cssText='margin:14px 0;text-align:center';
  box.innerHTML='<div style="font-weight:700;margin-bottom:6px"></div><div id="rvvcur" style="font-size:14px"></div><div id="rvvst" style="font-size:14px;margin-top:6px;font-weight:600"></div><div id="rvvlc" style="font-size:12px;opacity:.7;margin-top:4px"></div><button type="button" id="rvvbtn" class="btn" style="display:none;width:100%;margin-top:10px"></button><button type="button" id="rvvchk" class="btn o" style="width:100%;margin-top:8px"></button>';
  box.firstChild.textContent=ar()?'الإصدار والتحديثات':'Version & updates';
  box.querySelector('#rvvcur').textContent=(ar()?'الإصدار الحالي: ':'Current version: ')+label();
  box.querySelector('#rvvchk').textContent=ar()?'التحقق من التحديثات':'Check for updates';
  box.querySelector('#rvvchk').onclick=function(){check(box,1)};
  old.replaceWith(box);
  var d=document.getElementById('rvdiag');if(d)box.appendChild(d);
  check(box);
 }catch(e){}
}
setInterval(function(){if(document.hidden)return;mount()},3000);
})();

/* v226: suspended accounts: full-screen block message + sign out; Admin restore button label/style */
;(function(){
function ar(){return typeof lang!=='undefined'&&lang==='ar'}
var shown=false;
async function gate(){
 try{
  if(shown||typeof sb==='undefined')return;
  var s=await sb.auth.getSession();var u=s&&s.data&&s.data.session&&s.data.session.user;if(!u)return;
  var r=await sb.rpc('my_suspended');
  if(r.data!==true)return;
  shown=true;
  if(window.rvSuspScreen){window.rvSuspScreen();return}
  var o=document.createElement('div');o.id='rvsusp';
  o.style.cssText='position:fixed;inset:0;z-index:99999;background:#f4f1fb;color:#1f1535;display:flex;align-items:center;justify-content:center;padding:28px;text-align:center;direction:'+(ar()?'rtl':'ltr');
  o.innerHTML='<div style="max-width:340px"><div style="font-size:42px">⏸</div><h2 style="margin:10px 0">'+(ar()?'حسابك موقوف':'Your account is suspended')+'</h2><p style="line-height:1.7;opacity:.85">'+(ar()?'تم إيقاف حسابك مؤقتاً من إدارة Recrova Talent. بياناتك محفوظة ولم تُحذف. للاستفسار تواصل مع الإدارة.':'Your account was suspended by the Recrova Talent admins. Your data is kept and was not deleted. Contact the admins for help.')+'</p><button id="rvsuout" class="btn" style="width:100%;margin-top:14px"></button></div>';
  document.body.appendChild(o);
  var b=o.querySelector('#rvsuout');b.textContent=ar()?'تسجيل الخروج':'Sign out';
  b.onclick=async function(){try{await sb.auth.signOut()}catch(e){}location.reload()};
 }catch(e){}
}
setTimeout(gate,2000);setInterval(gate,45000);document.addEventListener('visibilitychange',function(){if(!document.hidden)gate()});
setInterval(function(){
 try{document.querySelectorAll('button[data-act=suspend][data-v="0"]').forEach(function(b){
  if(b.dataset.rv226)return;b.dataset.rv226=1;
  b.textContent=ar()?'إلغاء الإيقاف (استعادة الحساب)':'Restore account (lift suspension)';
  b.style.cssText+=';background:#15803d;color:#fff;border-color:#15803d;font-weight:700';
 })}catch(e){}
},500);
})();


/* v228: iOS scroll/lag fixes. (1) any finger touch or wheel cancels the scroll-restore loop so it never fights the user. (2) Tap on current tab scrolls to top only, no full re-render. (3) press-scale only on real buttons, not on every [onclick]/link/card (on iPhone :active fires when a finger starts a scroll, so big cards were scaling and repainting while scrolling). */
;(function(){
function ab(){window.__rvAbort=1}
addEventListener('touchstart',ab,{passive:true,capture:true});
addEventListener('wheel',ab,{passive:true,capture:true});
var st=document.createElement('style');st.id='rvnative2';
st.textContent='a,[onclick],.card,.row{transition:none!important}a:active,[onclick]:active,.card:active,.row:active{transform:none!important;opacity:1!important}';
document.head.appendChild(st);
})();

/* v230: no visible drawing. (1) kill the page entrance animation that og() re-adds on every tab switch. (2) images never pop in half-drawn: cached ones show in the same frame, new ones fade in once fully loaded (3s fallback so none stay hidden). */
;(function(){
var st=document.createElement('style');st.id='rvnorender';
st.textContent='.rvpg>*,.rvpg{animation:none!important}#app img:not([data-rvl]){opacity:0}#app img[data-rvl="2"]{transition:opacity .18s ease}#app img[data-rvl]{opacity:1}#app .dmlog .av img,#app .dmlog .avatarinner img{opacity:1!important;transition:none!important}';
document.head.appendChild(st);
function mark(img,slow){if(img.getAttribute('data-rvl'))return;img.setAttribute('data-rvl',slow?'2':'1')}
function pass(root){
 try{
  var l=(root||document).querySelectorAll?(root||document).querySelectorAll('#app img:not([data-rvl])'):[];
  for(var i=0;i<l.length;i++){(function(g){
   if(g.complete&&(g.naturalWidth>0||!g.getAttribute('src')))mark(g,0);
   else{g.addEventListener('load',function(){mark(g,1)},{once:true});g.addEventListener('error',function(){mark(g,0)},{once:true});setTimeout(function(){mark(g,1)},3000)}
  })(l[i])}
 }catch(e){}
}
function start(){
 var app=document.getElementById('app');if(!app){setTimeout(start,300);return}
 new MutationObserver(function(){pass()}).observe(app,{childList:true,subtree:true});
 pass();
}
start();
})();

/* v233: visited screens stay alive in memory. Leaving Feed/Jobs/Network detaches the real DOM (images already decoded, scroll kept); coming back re-attaches it in one step: no fetch, no redraw. Data refresh stays with the existing pollers. */
;(function(){
var KEEP={feed:1,jobs:1,network:1},K={},MAXAGE=10*60*1000;
function app(){return document.getElementById('app')}
var prev=window.go;
if(typeof prev!=='function'||prev.rv233)return;
window.go=function(p){
 try{
  var a=app(),cur=(function(){try{return page}catch(e){return null}})();
  if(a&&cur&&cur!==p&&typeof me!=='undefined'&&me&&!window.__rvNoKeep){
   if(KEEP[cur]&&a.firstElementChild&&!document.getElementById('rvsusp')){
    var y0=window.scrollY;var f=document.createDocumentFragment();while(a.firstChild)f.appendChild(a.firstChild);
    K[cur]={f:f,t:Date.now(),y:y0,uid:me.id};
    // put nodes back immediately for the normal path, we only keep a clone-free snapshot when switching to a kept page
    a.appendChild(f);K[cur].nodes=[].slice.call(a.childNodes);
   }
   var k=K[p];
   if(KEEP[p]&&k&&k.uid===me.id&&Date.now()-k.t<MAXAGE&&k.nodes&&k.nodes.length){
    window.onlySaved=false;page=p;try{if(p!=='user'){viewId=null;history.replaceState(null,'',location.pathname)}}catch(e){}
    try{setNav()}catch(e){}
    window.__rvBusy=1;
    var nodes=k.nodes;a.textContent='';var fr=document.createDocumentFragment();nodes.forEach(function(n){fr.appendChild(n)});a.appendChild(fr);
    window.scrollTo(0,k.y||0);
    setTimeout(function(){window.__rvBusy=0},120);
    window.__rvKeepHits=(window.__rvKeepHits||0)+1;
    return;
   }
  }
 }catch(e){}
 return prev.apply(this,arguments);
};
window.go.rv233=1;window.go.rv217=1;window.go.rv211=1;
/* any real data change must drop kept screens so nothing stale shows after sign-out/sign-in */
try{window.addEventListener('rv-drop',function(){K={}})}catch(e){}
})();

/* v235: found the cause of "scroll down then jumps up" and visible redraw. (1) an old tab cache in app2.js put stale HTML back after every tab switch and then forced scrollTo(saved spot) six times over 4 seconds, yanking the user back up while they scrolled. Disabled; v233 keep-alive replaces it for Feed/Jobs/Network. (2) content-visibility:auto with a guessed 160px card height made iPhone Safari re-measure cards while scrolling (scroll jumps). Turned off. */
;(function(){
try{window.__tabcache=new Proxy({},{get:function(){return undefined},set:function(){return true}})}catch(e){}
var st=document.createElement('style');st.id='rvnocv';
st.textContent='.card,.jdetail,#pl>.p,ul.list>li{content-visibility:visible!important;contain-intrinsic-size:none!important}';
document.head.appendChild(st);
})();

/* v235b: Settings must not duplicate the Admin entry (it lives in the ... menu) */
;(function(){
var st=document.createElement('style');st.id='rvnoadminrow';st.textContent='.settingslist button[onclick="settings(11)"]{display:none!important}';document.head.appendChild(st);
function hide(){try{document.querySelectorAll('.settingslist button').forEach(function(b){var t=(b.textContent||'').replace('›','').trim();if(t==='Admin'||t==='الإدارة'||t==='Admin inbox'||t==='صندوق الإدارة')b.style.display='none'})}catch(e){}}
setInterval(function(){if(document.hidden)return;hide()},2000);
})();


/* v236: Settings > Blocked accounts (only place a blocked person is visible, with Unblock). Block itself is enforced by the database. */
;(function(){
function ar(){return typeof lang!=='undefined'&&lang==='ar'}
function esc2(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
window.rvBlockedList=async function(){
 var app=document.getElementById('app');if(!app)return;
 app.innerHTML='<button class="btn o" onclick="settingsRoot()">'+(ar()?'رجوع للإعدادات':'Back to Settings')+'</button><div class="card"><h2>'+(ar()?'الحسابات المحظورة':'Blocked accounts')+'</h2><div id="rvbl" class="muted">...</div></div>';
 var r=await sb.rpc('my_blocks');var box=document.getElementById('rvbl');if(!box)return;
 var d=r.data||[];
 if(r.error){box.textContent=r.error.message;return}
 if(!d.length){box.textContent=ar()?'لا توجد حسابات محظورة.':'No blocked accounts.';return}
 box.className='';
 box.innerHTML=d.map(function(p){return '<div class="row" style="align-items:center;gap:10px;margin-top:10px"><span class="av">'+avatar(p)+'</span><div style="flex:1;min-width:0"><b>'+esc2(p.name)+'</b><div class="muted" style="font-size:13px">'+esc2(p.headline||'')+'</div></div><button class="btn o" data-ub="'+p.id+'">'+(ar()?'إلغاء الحظر':'Unblock')+'</button></div>'}).join('');
 box.querySelectorAll('button[data-ub]').forEach(function(b){b.onclick=async function(){b.disabled=true;var x=await sb.from('user_blocks').delete().eq('blocker_id',me.id).eq('blocked_id',b.getAttribute('data-ub'));if(x.error){b.disabled=false;alert(x.error.message);return}window.rvBlockedList()}});
};
function add(){
 try{
  var l=document.querySelector('.settingslist');if(!l||l.querySelector('.rvblk'))return;
  if(!document.getElementById('scurrent')&&!l.querySelector('button[onclick^="settings("]'))return;
  var b=document.createElement('button');b.className='rvblk';b.type='button';
  b.innerHTML=(ar()?'الحسابات المحظورة':'Blocked accounts')+' <span style="float:inline-end">›</span>';
  b.onclick=function(){window.rvBlockedList()};l.appendChild(b);
 }catch(e){}
}
setInterval(function(){if(document.hidden)return;add()},3000);
})();

/* v237: apply the Admin-row removal and the Blocked accounts row to the real Settings home (.rvsetlist) */
;(function(){
var st=document.createElement('style');st.id='rvnoadminrow2';st.textContent='.rvsetlist button[onclick="settings(25)"]{display:none!important}';document.head.appendChild(st);
function ar(){return typeof lang!=='undefined'&&lang==='ar'}
function add(){
 try{
  var l=document.querySelector('.rvsetlist');if(!l||l.querySelector('.rvblk'))return;
  if(!l.querySelector('button[onclick="settings(20)"]'))return;
  var b=document.createElement('button');b.className='rvblk';b.type='button';
  b.innerHTML=(ar()?'الحسابات المحظورة':'Blocked accounts')+' <span>›</span>';
  b.onclick=function(){window.rvBlockedList()};
  var adm=l.querySelector('button[onclick="settings(25)"]');
  if(adm)l.insertBefore(b,adm);else l.appendChild(b);
 }catch(e){}
}
setInterval(function(){if(document.hidden)return;add()},3000);
})();

/* v238: "..." menus = small anchored dropdown, rows stacked vertically with icons (all menus use rvPop). Own post: Edit post / Delete post rows directly (no centered modal). */
;(function(){
var st=document.createElement('style');st.id='rvpopicons';
st.textContent='.rvpop button{display:flex!important;align-items:center;gap:12px}.rvpop button svg{width:18px;height:18px;flex:none;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;opacity:.85}.rvpop button.rvdanger{color:#e0334c!important}';
document.head.appendChild(st);
function S(p){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>'}
var IC={
 link:S('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1"/>'),
 flag:S('<path d="M5 21V4"/><path d="M5 4h12l-2 4 2 4H5"/>'),
 hide:S('<path d="M3 3l18 18"/><path d="M10.6 6.2A9.6 9.6 0 0 1 12 6c5 0 8.5 4.5 9.5 6a14 14 0 0 1-3 3.4M6.5 7.6A14.6 14.6 0 0 0 2.5 12C3.5 13.5 7 18 12 18c1.4 0 2.6-.3 3.8-.8"/>'),
 edit:S('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'),
 trash:S('<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/>'),
 user:S('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>'),
 mute:S('<path d="M6 8a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7"/><path d="M10 19a2 2 0 0 0 4 0"/><path d="M3 3l18 18"/>'),
 ban:S('<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>'),
 save:S('<path d="M6 4h12v17l-6-4-6 4z"/>'),
 dot:S('<circle cx="12" cy="12" r="2"/>')
};
function pick(l){
 l=String(l||'');
 if(/حذف|Delete/i.test(l))return ['trash',1];
 if(/تعديل|Edit/i.test(l))return ['edit',0];
 if(/رابط|link/i.test(l))return ['link',0];
 if(/إبلاغ|Report/i.test(l))return ['flag',0];
 if(/إخفاء|Hide/i.test(l))return ['hide',0];
 if(/إلغاء الكتم|كتم|Unmute|Mute/i.test(l))return ['mute',0];
 if(/حظر|Block/i.test(l))return ['ban',1];
 if(/حفظ|Save/i.test(l))return ['save',0];
 if(/الملف|profile/i.test(l))return ['user',0];
 return ['dot',0];
}
var prev=window.rvPop;
if(typeof prev==='function'&&!prev.rv238){
 window.rvPop=function(anchor,items){
  var r=prev.apply(this,arguments);
  try{
   var d=document.getElementById('rvpop');if(!d)return r;
   var bs=d.querySelectorAll('button');
   for(var i=0;i<bs.length&&i<items.length;i++){
    if(bs[i].querySelector('svg'))continue;
    var k=pick(items[i][0]);var label=bs[i].textContent;
    bs[i].innerHTML=IC[k[0]]+'<span></span>';bs[i].lastChild.textContent=label;
    if(k[1])bs[i].classList.add('rvdanger');
   }
   // re-measure position after rows grew
   var rect=anchor.getBoundingClientRect(),dw=d.offsetWidth,dh=d.offsetHeight,rtl=document.documentElement.dir==='rtl';
   var x=rtl?rect.left:(rect.right-dw);x=Math.max(8,Math.min(x,innerWidth-dw-8));
   var y=rect.bottom+6;if(y+dh>innerHeight-8)y=rect.top-dh-6;if(y<8)y=8;
   d.style.left=x+'px';d.style.top=y+'px';
  }catch(e){}
  return r;
 };
 window.rvPop.rv238=1;
}
/* own post: direct Edit / Delete rows */
var pm=window.postMenu;
if(typeof pm==='function'&&!pm.rv238){
 window.postMenu=async function(id){
  var ar=typeof lang!=='undefined'&&lang==='ar';
  var origPop=window.rvPop;
  window.rvPop=function(anchor,items){
   window.rvPop=origPop;
   var out=[];
   items.forEach(function(it){
    if(/تعديل أو حذف المنشور|Edit or delete post/.test(it[0])){
     var go1=it[1];
     out.push([ar?'تعديل المنشور':'Edit post',function(){go1();setTimeout(function(){var ds=document.querySelectorAll('dialog.cropdialog');var d=ds[ds.length-1];var b=d&&d.querySelector('#editpost');if(b)b.click()},30)}]);
     out.push([ar?'حذف المنشور':'Delete post',function(){go1();setTimeout(function(){var ds=document.querySelectorAll('dialog.cropdialog');var d=ds[ds.length-1];var b=d&&d.querySelector('#deletepost');if(b)b.click()},30)}]);
    }else out.push(it);
   });
   return origPop.call(this,anchor,out);
  };
  try{return await pm.apply(this,arguments)}finally{setTimeout(function(){},0)}
 };
 window.postMenu.rv238=1;
}
})();

/* v240: composer photo preview with remove / replace / rotate / square crop (single photo; multiple photos not built yet). Composer is rebuilt by feed() after a post, which clears the file and the preview. */
;(function(){
function ar(){return typeof lang!=='undefined'&&lang==='ar'}
var st=document.createElement('style');st.id='rvprevcss';
st.textContent='#rvprev{position:relative;margin:10px 0 2px;border-radius:12px;overflow:hidden;background:#0d0b1c;border:1px solid #352f5c}#rvprev img{display:block;width:100%;max-height:340px;object-fit:contain;background:#0d0b1c}#rvprev .rvpa{position:absolute;top:8px;inset-inline-end:8px;display:flex;gap:6px}#rvprev .rvpa button{width:36px;height:36px;border-radius:50%;border:0;background:rgba(15,12,32,.78);color:#fff;font-size:18px;line-height:1;display:flex;align-items:center;justify-content:center;padding:0;cursor:pointer}#rvprev .rvpb{position:absolute;bottom:8px;inset-inline-start:8px;font-size:12px;color:#fff;background:rgba(15,12,32,.7);padding:3px 8px;border-radius:10px}#postchosen{display:none!important}';
document.head.appendChild(st);
var cur=null;
function setFile(inp,file){try{var dt=new DataTransfer();dt.items.add(file);inp.files=dt.files}catch(e){}}
function clear(inp){try{inp.value=''}catch(e){}var p=document.getElementById('rvprev');if(p){var im=p.querySelector('img');if(im&&im.src.indexOf('blob:')===0)URL.revokeObjectURL(im.src);p.remove()}}
function render(inp,file){
 var old=document.getElementById('rvprev');if(old)old.remove();
 var tools=inp.parentNode.querySelector('.composertools');if(!tools)return;
 var d=document.createElement('div');d.id='rvprev';
 var url=URL.createObjectURL(file);
 d.innerHTML='<img alt=""><div class="rvpa"><button type="button" data-a="rot" aria-label="rotate">⟳</button><button type="button" data-a="crop" aria-label="crop">▢</button><button type="button" data-a="rep" aria-label="replace">⇄</button><button type="button" data-a="x" aria-label="remove">✕</button></div><div class="rvpb"></div>';
 d.querySelector('img').src=url;
 d.querySelector('.rvpb').textContent=(ar()?'معاينة الصورة':'Photo preview');
 tools.parentNode.insertBefore(d,tools);
 d.addEventListener('click',function(e){
  var b=e.target.closest('button[data-a]');if(!b)return;e.preventDefault();var a=b.getAttribute('data-a');
  if(a==='x'){clear(inp);return}
  if(a==='rep'){inp.click();return}
  var im=d.querySelector('img');if(!im.naturalWidth)return;
  var c=document.createElement('canvas'),w=im.naturalWidth,h=im.naturalHeight;
  var sc=Math.min(1,2000/Math.max(w,h));w=Math.round(w*sc);h=Math.round(h*sc);
  if(a==='rot'){c.width=h;c.height=w;var x=c.getContext('2d');x.translate(h,0);x.rotate(Math.PI/2);x.drawImage(im,0,0,w,h)}
  else{var s=Math.min(w,h);c.width=s;c.height=s;var x2=c.getContext('2d');x2.drawImage(im,(w-s)/2/sc,(h-s)/2/sc,s/sc,s/sc,0,0,s,s)}
  c.toBlob(function(bl){if(!bl)return;var f=new File([bl],'photo.jpg',{type:'image/jpeg'});setFile(inp,f);var nu=URL.createObjectURL(bl);if(im.src.indexOf('blob:')===0)URL.revokeObjectURL(im.src);im.src=nu},'image/jpeg',.9);
 });
}
document.addEventListener('change',function(e){
 var t=e.target;if(!t||t.id!=='postfile')return;
 var f=t.files&&t.files[0];if(!f){var p=document.getElementById('rvprev');if(p)p.remove();return}
 if(!/^image\//.test(f.type))return;
 render(t,f);
},true);
})();

/* v242 chat redesign */
(function(){
if(window.__rvChat)return;window.__rvChat=1;
var ar=function(){return typeof lang!=='undefined'&&lang==='ar'};
var css=document.createElement('style');css.id='rvchatcss';
css.textContent=[
'body.rvchat #rvfoot,body.rvchat .appbadges{display:none!important}',
'body.rvchat main#app{padding-bottom:0}',
/* list */
'.rvlisthd{padding:14px 14px 4px}.rvlisthd h2{margin:0 0 10px;font-size:22px;font-weight:800;color:#fff}',
'.rvchips{display:flex;gap:8px;margin:10px 0 2px}.rvchips button{border:1px solid #4a3f86;background:transparent;color:#cfc8ee;border-radius:18px;padding:6px 16px;font-size:14px;font-weight:600;cursor:pointer}.rvchips button.on{background:#7c3aed;border-color:#7c3aed;color:#fff}',
'.dmlist .dmsearch{padding:0 14px 6px}.dmlist .dmsearch input{width:100%;box-sizing:border-box;border-radius:22px;background:#26214a;border:1px solid #3a3270;color:#fff;padding:11px 16px;font-size:15px}',
'.dmlist .dmthread{padding:12px 14px!important;gap:12px;border-bottom:1px solid #2a2450!important;background:transparent!important;min-height:72px}',
'.dmlist .dmthread:active{background:#26214a!important}',
'.dmlist .dmthread .av{width:52px;height:52px;flex:none}.dmlist .dmthread .avatarinner{width:52px!important;height:52px!important}',
'.dmthreadtext b{font-size:16px;color:#f4f1ff;display:flex;align-items:center;gap:4px}.dmthreadtext small{display:block;margin-top:3px;color:#a59fc8;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
'.dmthread.rvun .dmthreadtext b{font-weight:800}.dmthread.rvun .dmthreadtext small{color:#e9e5ff;font-weight:600}',
'.rvtm{font-size:12px;color:#8f89b5;align-self:flex-start;margin-top:4px;flex:none}.dmthread.rvun .rvtm{color:#b79cff;font-weight:700}',
'.dmunread{background:#7c3aed!important;min-width:22px!important;height:22px!important;box-shadow:0 0 0 3px #7c3aed33}',
'.rvempty{text-align:center;padding:48px 24px;color:#a59fc8}.rvempty .ic{width:84px;height:84px;margin:0 auto 14px;border-radius:50%;background:linear-gradient(135deg,#3b2a8c,#7c3aed);display:grid;place-items:center}.rvempty h3{margin:0 0 6px;color:#fff;font-size:18px}.rvempty p{margin:0;font-size:14px;line-height:1.6}',
'.dmlist.rvonlyun .dmthread:not(.rvun){display:none}',
'body.rvchat .dm.dmlist{border:0!important;background:transparent!important;box-shadow:none!important;padding:0!important}body.rvchat .dmlist .dmthreads{border:0!important;min-height:55vh}body.rvchat .dmlist aside.l{border:0!important;padding:0!important}',
'.dmthread:has(.rvmeta) .rvtm{display:none}',
'.dmlist .rvmeta{align-self:flex-start;margin-top:4px;display:flex;flex-direction:column;align-items:flex-end;gap:4px;font-size:12px;color:#8f89b5}',
/* thread */
'body.rvthread .dmactive{position:fixed!important;left:0;right:0;top:var(--rvoff,0px);height:var(--rvvh,100dvh);z-index:60;margin:0!important;border-radius:0!important;border:0!important;background:#0f0c20;display:flex!important;flex-direction:column;padding:0!important;overflow:hidden}',
'body.rvthread .dmactive .l{display:none}',
'body.rvthread .dmroom{display:flex!important;flex-direction:column;height:100%!important;min-height:0!important;padding:0!important}',
'.rvhd{display:flex;align-items:center;gap:8px;padding:calc(env(safe-area-inset-top,0px) + 8px) 10px 8px;background:#17133a;border-bottom:1px solid #2f2860;flex:none}',
'.rvhd .rvback{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#fff;display:grid;place-items:center;cursor:pointer;flex:none}.rvhd .rvback:active{background:#ffffff18}[dir=rtl] .rvhd .rvback svg{transform:scaleX(-1)}',
'.rvhd .dmcompact{flex:1;min-width:0;padding:0!important;border:0!important;background:transparent!important;margin:0!important}',
'.rvhd .dmcompact .av{width:42px!important;height:42px!important}.rvhd .dmcompact .avatarinner{width:42px!important;height:42px!important}',
'.rvhd{min-height:64px;box-sizing:border-box}.rvhd .dmwho{min-height:44px}.rvhd #presline{min-height:16px;font-size:12px;line-height:16px}.rvhd .dmhl{min-height:16px}',
'.rvhd .dmnm{font-size:16px}.rvhd .dmhl{font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
'.rvhd .dmmore{padding:6px 12px!important;font-size:20px;border:0!important;background:transparent!important;color:#fff!important}',
'body.rvthread .dmback{display:none}',
'body.rvthread .dmlog{flex:1 1 auto;min-height:0;height:auto!important;max-height:none!important;overflow-y:auto!important;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:10px 12px 8px!important;background:radial-gradient(1200px 400px at 50% -100px,#1d1745,#0f0c20)}',
'.dmlog .dmentry{margin:2px 0!important;align-items:stretch!important;position:relative}',
'.dmlog .dmentry .dmbubble{width:fit-content;margin-right:auto!important;margin-left:0!important}.dmlog .dmentry.own .dmbubble{margin-left:auto!important;margin-right:0!important}.dmlog .dmentry .dmtools{margin-right:auto}.dmlog .dmentry.own .dmtools{margin-left:auto;margin-right:0}',
'.dmlog .dmsender{display:none!important}',
'.dmlog .dmbubble{max-width:82%;border-radius:18px!important;padding:8px 12px 6px!important;font-size:15.5px;line-height:1.45;background:#26214a!important;color:#f0ecff!important;border-bottom-left-radius:18px;transition:transform .15s}',
'.dmlog .dmentry.own .dmbubble{background:linear-gradient(135deg,#7c3aed,#5b21b6)!important;color:#fff!important}',
'.dmlog .dmentry:not(.own) .dmbubble{border-bottom-left-radius:5px!important}.dmlog .dmentry.own .dmbubble{border-bottom-right-radius:5px!important}',
'.dmlog .rvmid .dmbubble{border-radius:18px!important}',
'.dmlog .dmentry.rvcont{margin-top:1px!important}.dmlog .dmentry.rvgap{margin-top:10px!important}',
'.dmlog .dmbubble blockquote{margin:0 0 6px;padding:5px 9px;border-inline-start:3px solid #c4b5fd;background:#00000030;border-radius:8px;font-size:13px;opacity:.9}',
'.dmlog .dmtime{display:flex!important;justify-content:flex-end;align-items:center;gap:4px;font-size:11px!important;margin-top:3px!important;opacity:.8!important;color:#d9d3f7!important;direction:ltr}',
'.dmlog .dmimage{border-radius:12px;max-height:300px;display:block}',
'.rvtk{display:inline-flex;vertical-align:middle}.rvtk svg{width:17px;height:11px}.rvtk.seen{color:#7dd3fc}',
'.dmlog .dmtools{display:none;gap:6px;margin-top:4px;flex-wrap:wrap}.dmlog .dmentry.rvopen .dmtools{display:flex}',
'.dmlog .dmtools button{border:1px solid #3a3270;background:#1d1945;color:#e9e5ff;border-radius:16px;padding:5px 12px;font-size:13px}',
'.rvintro{display:flex;flex-direction:column;align-items:center;gap:4px;padding:18px 12px 10px;text-align:center}.rvintro .rvia{width:72px;height:72px}.rvintro .rvia .avatarinner{width:72px!important;height:72px!important}.rvintro .rvin{font-size:19px;color:#fff}.rvintro .rvih{font-size:14px;color:#b9b2dc;max-width:85%}.rvintro .rvih:empty{display:none}',
'.dmlog .dmentry.rvwav{padding-left:38px}.dmlog .rvsav{position:absolute;left:0;bottom:2px;width:30px;height:30px;padding:0;border:0;background:transparent;overflow:hidden;border-radius:50%}.dmlog .rvsav .avatarinner{width:30px!important;height:30px!important;font-size:11px}',
'.rvday{align-self:center;text-align:center;margin:14px auto 8px;font-size:12px;color:#a59fc8;background:#1d1945;border-radius:12px;padding:3px 12px;width:max-content}',
/* composer */
'body.rvkb .rvcwrap{padding-bottom:6px!important}.rvcwrap{flex:none;padding:6px max(10px,env(safe-area-inset-right,0px)) calc(env(safe-area-inset-bottom,0px) + 8px) max(10px,env(safe-area-inset-left,0px));background:#17133a;border-top:1px solid #2f2860;box-sizing:border-box;width:100%;max-width:100vw;overflow:hidden}',
'#dmreply:not(:empty){display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 6px;padding:7px 10px;border-inline-start:3px solid #a78bfa;background:#26214a;border-radius:10px;font-size:13px;color:#d9d3f7}',
'#dmfilelabel:not(:empty){font-size:12px;color:#c4b5fd;padding:0 6px 6px}',
'.rvbar{display:flex;align-items:flex-end;gap:6px;box-sizing:border-box;min-width:0;max-width:100%}',
'.rvbar textarea#mi{flex:1;min-width:0;resize:none;border-radius:22px;background:#26214a;border:1px solid #3a3270;color:#fff;padding:10px 16px;font-size:16px;line-height:1.35;max-height:120px;height:42px;box-sizing:border-box;margin:0;overflow-y:auto}',
'.rvbar .rvib{width:42px;height:42px;flex:none;border-radius:50%;border:0!important;background:transparent!important;color:#c4b5fd!important;display:grid;place-items:center;padding:0!important;cursor:pointer}.rvbar .rvib:active{background:#ffffff18!important}',
'.rvbar #dmsend{width:42px;height:42px;flex:none;flex-shrink:0;position:relative;border-radius:50%!important;padding:0!important;display:none;place-items:center;background:linear-gradient(135deg,#8b5cf6,#6d28d9)!important;color:#fff!important}.rvbar #dmsend:before{content:"";position:absolute;inset:-8px}.rvbar #dmsend svg,.rvbar .rvib svg{pointer-events:none}.rvbar.hastext #dmsend{display:grid}.rvbar.hastext #dmrecord{display:none}',
'[dir=rtl] .rvbar #dmsend svg{transform:scaleX(-1)}',
'#dmerr:empty{display:none}#dmerr{padding:4px 8px}',
'.dmcompose{display:none!important}',
'.dmlog .dmtools{display:none!important}',
'.rvmpo{position:fixed;inset:0;z-index:400;background:#0006}.rvmp{position:fixed;z-index:401;background:#1d1945;border:1px solid #4a3f86;border-radius:18px;box-shadow:0 12px 36px #000a;padding:8px;max-width:calc(100vw - 16px);box-sizing:border-box}',
'.rvmpe{display:flex;gap:2px;justify-content:center;direction:ltr}.rvmpe button{width:44px;height:44px;border:0;background:transparent;font-size:26px;border-radius:12px;padding:0}.rvmpe button:active{background:#ffffff1f;transform:scale(1.15)}',
'.rvmpa{display:flex;gap:4px;justify-content:center;margin-top:4px;padding-top:6px;border-top:1px solid #35306a}.rvmpa button{display:flex;flex-direction:column;align-items:center;gap:3px;min-width:60px;border:0;background:transparent;color:#e9e5ff;font-size:12px;padding:6px 8px;border-radius:12px}.rvmpa button:active{background:#ffffff1f}.rvmpa .rvmpd{color:#ff7a8a}',
'.dmlog .rvrx{display:block;margin:-6px 8px 0;padding:2px 8px;border-radius:12px;background:#1d1945;border:1px solid #3a3270;font-size:14px;color:#fff;width:fit-content;position:relative;z-index:1}.dmlog .dmentry.own .rvrx{margin-left:auto}',
'@media(min-width:701px){body.rvthread .dmactive{position:relative!important;inset:auto!important;top:auto!important;height:calc(100vh - 150px)!important;min-height:480px;display:grid!important;grid-template-columns:340px 1fr;z-index:auto;border-radius:16px!important;border:1px solid #2f2860!important;background:#17133a;overflow:hidden}body.rvthread .dmactive .l{display:block!important;overflow-y:auto;border-inline-end:1px solid #2f2860}.rvhd .rvback{display:none}.rvhd{padding-top:8px}html.rvlock,html.rvlock body{position:static!important;overflow:auto!important}body.rvchat .dm.dmlist{border:1px solid #2f2860!important}}',
'dialog.reactionpicker{position:fixed;inset:0;margin:auto!important;height:fit-content;width:min(92vw,330px);box-sizing:border-box;background:#1d1945;color:#f0ecff;border:1px solid #4a3f86;border-radius:22px;padding:14px 12px;overflow:visible}',
'.reactionpicker .reactiontitle{gap:12px;color:#c4b5fd;justify-content:space-between;padding:0 6px}',
'.reactionpicker .reactionchoices{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;direction:ltr}',
'.reactionpicker .reactionchoices button{width:46px;height:48px;font-size:28px;background:#26214a;border-radius:14px}',
].join('');
document.head.appendChild(css);
var ICON={
 back:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
 clip:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.4 11.1l-8.5 8.5a5.5 5.5 0 0 1-7.8-7.8l8.5-8.5a3.7 3.7 0 0 1 5.2 5.2l-8.5 8.5a1.8 1.8 0 0 1-2.6-2.6l7.8-7.8"/></svg>',
 send:'<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M3.4 20.4l17.4-8a.5.5 0 0 0 0-.9L3.4 3.6a.5.5 0 0 0-.7.6L5 11l9 1-9 1-2.3 6.8a.5.5 0 0 0 .7.6z"/></svg>',
 one:'<svg viewBox="0 0 17 11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 6l3.2 3L11 1.8"/></svg>',
 two:'<svg viewBox="0 0 17 11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M1 6l3.2 3L10.5 1.8M7 8.2l1.3 1L15.5 1.8"/></svg>',
 chat:'<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>'
};
function hm(d){return d.toLocaleTimeString(ar()?'ar-EG':'en-US',{hour:'numeric',minute:'2-digit',hour12:true})}
function dayKey(d){return d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate()}
function dayLabel(d){var n=new Date(),y=new Date(Date.now()-864e5);if(dayKey(d)===dayKey(n))return ar()?'اليوم':'Today';if(dayKey(d)===dayKey(y))return ar()?'أمس':'Yesterday';return d.toLocaleDateString(ar()?'ar-EG':'en-US',{day:'numeric',month:'short',year:d.getFullYear()===n.getFullYear()?undefined:'numeric'})}
function shortTime(d){var n=new Date();if(dayKey(d)===dayKey(n))return hm(d);var y=new Date(Date.now()-864e5);if(dayKey(d)===dayKey(y))return ar()?'أمس':'Yesterday';return d.toLocaleDateString(ar()?'ar-EG':'en-US',{day:'numeric',month:'short'})}
function byId(id){var a=window.dmMessages||[];for(var i=0;i<a.length;i++)if(String(a[i].id)===String(id))return a[i]}
function post(){
 var app=document.getElementById('app');if(!app)return;
 var on=typeof page!=='undefined'&&page==='msgs';
 document.body.classList.toggle('rvchat',on);
 var dm=app.querySelector('.dm');
 document.body.classList.toggle('rvthread',!!(on&&dm&&dm.classList.contains('dmactive')));
 if(!on||!dm)return;
 if(dm.classList.contains('dmlist'))list(dm);else{if(window.innerWidth>700)list(dm);thread(dm)}
}
var RQ={d:null,at:0,busy:false};
function rqLoad(cb){if(RQ.busy||typeof sb==='undefined'||typeof me==='undefined'||!me)return;RQ.busy=true;Promise.all([sb.from('follows').select('followee_id').eq('follower_id',me.id),sb.from('msg_requests').select('other_id,status,updated_at').eq('user_id',me.id)]).then(function(r){var f={},st={};((r[0]&&r[0].data)||[]).forEach(function(x){f[x.followee_id]=1});((r[1]&&r[1].data)||[]).forEach(function(x){st[x.other_id]=x});var sig=Object.keys(f).sort().join(',')+'|'+Object.keys(st).map(function(k){return k+st[k].status+st[k].updated_at}).sort().join(',');var ch=!RQ.d||RQ.d.sig!==sig;RQ.d={f:f,st:st,sig:sig};RQ.at=Date.now();RQ.busy=false;if(ch&&cb)cb()},function(){RQ.busy=false})}
function rqApply(dm){var aside=dm.querySelector('aside.l');if(!aside||!RQ.d)return;var d=RQ.d,sent={},lastIn={},ms=window.dmMessages||[];ms.forEach(function(m){if(m.sender_id===me.id)sent[m.recipient_id]=1;else if(m.recipient_id===me.id){var t=+new Date(m.created_at);if(!lastIn[m.sender_id]||t>lastIn[m.sender_id])lastIn[m.sender_id]=t}});var n=0;
 aside.querySelectorAll('.dmthread').forEach(function(r){var m=(r.getAttribute('onclick')||'').match(/chatWith='([^']+)'/);if(!m)return;var id=m[1];var s=d.st[id];var isReq=id!=='a0000000-0000-4000-8000-00000000ec01'&&!d.f[id]&&!sent[id]&&!(s&&s.status==='accepted');var ign=false;if(isReq&&s&&s.status==='ignored'&&lastIn[id]&&lastIn[id]<=+new Date(s.updated_at)){ign=true}
  r.classList.toggle('rvreq',isReq&&!ign);r.classList.toggle('rvign',ign);var a=r.nextElementSibling;var has=a&&a.classList&&a.classList.contains('rvreqacts');
  if(isReq&&!ign){n++;if(!has){a=document.createElement('div');a.className='rvreqacts';a.innerHTML='<button class="rvacc">'+(ar()?'قبول':'Accept')+'</button><button class="rvigb">'+(ar()?'تجاهل':'Ignore')+'</button>';r.insertAdjacentElement('afterend',a);
    a.querySelector('.rvacc').onclick=function(e){e.stopPropagation();rqSet(id,'accepted',dm)};a.querySelector('.rvigb').onclick=function(e){e.stopPropagation();rqSet(id,'ignored',dm)}}}else if(has)a.remove()});
 var chips=aside.querySelector('.rvchips'),old=aside.querySelector('.rvreqbar');if(old)old.remove();var bar=chips&&chips.querySelector('.rvreqchip');
 if(!chips)return;
 if(!bar){bar=document.createElement('button');bar.className='rvreqchip';bar.dataset.f='rq';chips.appendChild(bar);bar.onclick=function(){dm.classList.remove('rvonlyun');dm.classList.add('rvshowreq');chips.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===bar)});rqApply(dm)};
  chips.querySelectorAll('button:not(.rvreqchip)').forEach(function(b){b.addEventListener('click',function(){dm.classList.remove('rvshowreq')})})}
 bar.textContent=(ar()?'الطلبات':'Requests')+(n?' ('+n+')':'');if(!dm.classList.contains('rvshowreq'))bar.classList.remove('on')}
function rqSet(id,status,dm){var d=RQ.d;if(d)d.st[id]={other_id:id,status:status,updated_at:new Date().toISOString()};rqApply(dm);sb.from('msg_requests').upsert({user_id:me.id,other_id:id,status:status,updated_at:new Date().toISOString()}).then(function(r){if(r&&r.error){RQ.d=null;rqLoad(function(){rqApply(dm)})}})}
function rvReq(dm){if(RQ.d)rqApply(dm);if(!RQ.d||Date.now()-RQ.at>8000)rqLoad(function(){rqApply(dm)})}
var rqs=document.createElement('style');rqs.id='rvreqcss';rqs.textContent='.dmlist .dmthread.rvreq{display:none!important}.dmlist.rvshowreq .dmthread:not(.rvreq){display:none!important}.dmlist.rvshowreq .dmthread.rvreq{display:flex!important}.dmlist .dmthread.rvign{display:none!important}.rvreqacts{display:none;gap:8px;padding:0 14px 10px 78px}.dmlist.rvshowreq .rvreqacts{display:flex}.rvreqacts button{border-radius:16px;padding:6px 18px;font-size:14px;font-weight:700;cursor:pointer;border:1px solid #7c3aed;background:transparent;color:#7c3aed}.rvreqacts .rvacc{background:#7c3aed;color:#fff}.rvchips .rvreqchip{margin-left:auto;border-color:#7c3aed;color:#7c3aed}html[dir=rtl] .rvchips .rvreqchip{margin-left:0;order:-1}html:not([data-theme=dark]) .rvchips .rvreqchip{color:#6d28d9;border-color:#7c3aed}.rvchips .rvreqchip.on{background:#7c3aed;color:#fff}.rvreqbar{display:flex;width:calc(100% - 28px);margin:6px 14px;padding:12px 14px;border-radius:14px;border:1px solid #4a3f86;background:transparent;color:#cfc8ee;font-size:15px;font-weight:700;cursor:pointer;text-align:start}html:not([data-theme=dark]) .rvreqbar{border-color:#d9d2f0;color:#4b3f86;background:#fff}[dir=rtl] .rvreqacts{padding:0 78px 10px 14px}';document.head.appendChild(rqs);
function list(dm){
 var aside=dm.querySelector('aside.l');if(!aside||aside.dataset.rv)return;aside.dataset.rv=1;
 var hd=document.createElement('div');hd.className='rvlisthd';
 hd.innerHTML='<h2>'+(ar()?'الرسائل':'Messaging')+'</h2><div class="rvchips"><button class="on" data-f="all">'+(ar()?'الكل':'All')+'</button><button data-f="un">'+(ar()?'غير المقروءة':'Unread')+'</button></div>';
 aside.insertBefore(hd,aside.firstChild);
 hd.querySelectorAll('button').forEach(function(b){b.onclick=function(){hd.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===b)});dm.classList.toggle('rvonlyun',b.dataset.f==='un');checkEmpty(dm)}});
 var rows=aside.querySelectorAll('.dmthread');
 rows.forEach(function(r){
  var m=(r.getAttribute('onclick')||'').match(/chatWith='([^']+)'/);if(!m)return;var id=m[1];
  var last=null,a=window.dmMessages||[];for(var i=a.length-1;i>=0;i--){var x=a[i];if((x.sender_id===id&&x.recipient_id===me.id)||(x.recipient_id===id&&x.sender_id===me.id)){last=x;break}}
  if(last&&!r.querySelector('.rvmeta,.rvtm')){var t=document.createElement('span');t.className='rvtm';t.textContent=shortTime(new Date(last.created_at));r.querySelector('.dmthreadtext').insertAdjacentElement('afterend',t)}
  if(last&&last.sender_id===me.id){var sm=r.querySelector('.dmthreadtext small');if(sm&&!/^(أنت|You)/.test(sm.textContent))sm.textContent=(ar()?'أنت: ':'You: ')+sm.textContent}
  if(r.querySelector('.dmunread'))r.classList.add('rvun');
 });
 try{rvReq(dm)}catch(e){}
 checkEmpty(dm);
}
function checkEmpty(dm){
 var aside=dm.querySelector('aside.l'),old=aside.querySelector('.rvempty');if(old)old.remove();
 var rows=aside.querySelectorAll('.dmthread'),un=dm.classList.contains('rvonlyun');
 var vis=un?aside.querySelectorAll('.dmthread.rvun').length:rows.length;
 if(vis)return;
 var box=aside.querySelector('.dmthreads');var p=box&&box.querySelector('p.muted');if(p)p.style.display='none';
 var e=document.createElement('div');e.className='rvempty';
 e.innerHTML='<div class="ic">'+ICON.chat+'</div><h3>'+(un?(ar()?'كل رسائلك مقروءة':'You are all caught up'):(ar()?'ابدأ أول محادثة':'Start your first conversation'))+'</h3><p>'+(un?(ar()?'لا توجد رسائل غير مقروءة.':'No unread messages.'):(ar()?'ابحث عن شخص أو شركة بالأعلى وأرسل له رسالة.':'Search for a person or company above and send a message.'))+'</p>';
 (box||aside).appendChild(e);
}
function thread(dm){
 var room=dm.querySelector('.dmroom');if(!room||room.dataset.rv)return;room.dataset.rv=1;
 var back=room.querySelector('.dmback'),head=room.querySelector('.dmcompact'),log=room.querySelector('.dmlog');
 if(head){var hd=document.createElement('div');hd.className='rvhd';var b=document.createElement('button');b.className='rvback';b.setAttribute('aria-label',ar()?'رجوع':'Back');b.innerHTML=ICON.back;b.onclick=function(){
  try{if(back&&back.isConnected)back.click()}catch(e){}
  setTimeout(function(){
    try{
      var d=document.querySelector('.dmactive');
      if(d&&getComputedStyle(d).display!=='none'&&d.getBoundingClientRect().height>40){
        d.classList.remove('dmactive');
        document.documentElement.classList.remove('rvlock');
        document.body.style.position='';
        var nb=[].slice.call(document.querySelectorAll('#nav button')).filter(function(x){return /\u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629|Home/.test(x.textContent||'')});
        if(nb.length)nb[0].click();
      }
    }catch(e){}
  },320)
};hd.appendChild(b);(log&&log.parentNode===room?room.insertBefore(hd,log):room.insertBefore(hd,room.firstChild));hd.appendChild(head)}
 decorate(log);
 try{var hdw=room.querySelector('.rvhd .dmwho');var hav=room.querySelector('.rvhd .dmcompact .av');if(false&&log&&hdw&&!log.querySelector('.rvintro')){var nmE=hdw.querySelector('.dmnm'),hl=hdw.querySelector('.dmhl');var it=document.createElement('div');it.className='rvintro';it.innerHTML='<span class="av rvia"></span><b class="rvin"></b><span class="rvih"></span>';if(hav)it.querySelector('.rvia').innerHTML=hav.innerHTML;it.querySelector('.rvin').textContent=nmE?nmE.textContent:'';it.querySelector('.rvih').textContent=hl?hl.textContent:'';log.insertBefore(it,log.firstChild);
 if(!(hl&&hl.textContent.trim())&&typeof chatWith!=='undefined'&&chatWith){var cid=chatWith;sb.from('profiles').select('headline,industry,kind,looking_for,location,experience,open_to_work').eq('id',cid).maybeSingle().then(function(r){var p=r.data;if(!p||cid!==chatWith)return;var ex=Array.isArray(p.experience)&&p.experience[0]?p.experience[0]:null;var t=p.headline||(ex&&(ex.title||ex.role)?((ex.title||ex.role)+(ex.company?(ar()?' في ':' at ')+ex.company:'')):'')||p.industry||(p.looking_for?String(p.looking_for):'')||(p.open_to_work?(ar()?'يبحث عن عمل':'Open to work'):'')||p.location||'';var el=document.querySelector('.rvintro .rvih');if(el&&t)el.textContent=t}).catch(function(){})}
}}catch(e){}
 function decorate(log){
  if(!log)return;
  var arts=[].slice.call(log.querySelectorAll('.dmentry[data-mid]')),prev=null,pd=null;
  arts.forEach(function(el){
   var m=byId(el.dataset.mid);if(!m)return;var d=new Date(m.created_at);
   if(dayKey(d)!==pd){var s=document.createElement('div');s.className='rvday';s.textContent=dayLabel(d);el.parentNode.insertBefore(s,el);pd=dayKey(d);prev=null}
   var same=prev&&prev.sender_id===m.sender_id&&(d-new Date(prev.created_at))<300000;
   el.classList.add(same?'rvcont':'rvgap');prev=m;
   var tm=el.querySelector('.dmtime');
   if(tm){var own=m.sender_id===me.id;tm.innerHTML='<span>'+hm(d)+(m.edited_at?' · '+(ar()?'معدلة':'Edited'):'')+'</span>'+(own?'<span class="rvtk'+(m.read_at?' seen':'')+'" title="'+(m.read_at?(ar()?'تمت المشاهدة':'Seen'):(ar()?'تم الإرسال':'Sent'))+'">'+(m.read_at?ICON.two:ICON.one)+'</span>':'')}
   el.querySelectorAll('blockquote').forEach(function(q){fixq(q,'')});
   var bub=el.querySelector('.dmbubble');
   var rx=[].slice.call(el.querySelectorAll('.dmtools button[aria-label^="Reaction"]')).map(function(b){return b.textContent.trim()}).filter(Boolean);
   if(rx.length&&bub&&!el.querySelector('.rvrx')){var rr=document.createElement('button');rr.type='button';rr.className='rvrx';rr.textContent=rx.join(' ');rr.onclick=function(ev){ev.stopPropagation();window.rvMsgPop(el,m)};bub.insertAdjacentElement('afterend',rr)}
   if(bub){var lp=0;bub.addEventListener('click',function(ev){if(ev.target.closest('a,audio,button,img'))return;window.rvMsgPop(el,m)});bub.addEventListener('contextmenu',function(ev){ev.preventDefault();window.rvMsgPop(el,m)})}
   var sx=0,sy=0,dx=0,act=false;
   el.addEventListener('touchstart',function(e){var t=e.touches[0];sx=t.clientX;sy=t.clientY;dx=0;act=true},{passive:true});
   el.addEventListener('touchmove',function(e){if(!act)return;var t=e.touches[0];dx=t.clientX-sx;var dy=t.clientY-sy;if(Math.abs(dy)>Math.abs(dx)+6){act=false;bub.style.transform='';return}var lim=Math.max(-70,Math.min(70,dx));bub.style.transition='none';bub.style.transform='translateX('+lim+'px)'},{passive:true});
   el.addEventListener('touchend',function(){if(!bub)return;bub.style.transition='';bub.style.transform='';if(act&&Math.abs(dx)>60&&typeof replyMessage==='function'){replyMessage(m.id);if(navigator.vibrate)try{navigator.vibrate(8)}catch(e){}}act=false},{passive:true});
  });
  var list=arts.filter(function(e){return byId(e.dataset.mid)});
  list.forEach(function(el,i){
   var m=byId(el.dataset.mid),n=list[i+1],nm=n&&byId(n.dataset.mid);
   var last=!nm||nm.sender_id!==m.sender_id||(new Date(nm.created_at)-new Date(m.created_at))>=300000;
   el.classList.add('rvwav');
   if(last){var src=el.querySelector('.dmsenderavatar');if(src&&!el.querySelector('.rvsav')){var a=document.createElement('button');a.type='button';a.className='rvsav av';a.innerHTML=src.innerHTML;a.onclick=src.onclick;el.appendChild(a)}}
  });
 }
 window.__rvDecorate=decorate;
 /* composer */
 var mi=room.querySelector('#mi');if(!mi)return;
 var wrap=document.createElement('div');wrap.className='rvcwrap';
 var reply=room.querySelector('#dmreply'),lab=room.querySelector('#dmfilelabel'),err=room.querySelector('#dmerr'),file=room.querySelector('#dmfile');
 var attach=room.querySelector('.dmcompose button[aria-label^="Attach"]'),rec=room.querySelector('#dmrecord'),snd=room.querySelector('#dmsend');
 var bar=document.createElement('div');bar.className='rvbar';
 if(attach){attach.className='rvib';attach.innerHTML=ICON.clip;bar.appendChild(attach)}
 mi.rows=1;mi.setAttribute('autocomplete','one-time-code');mi.setAttribute('autocorrect','off');mi.setAttribute('autocapitalize','off');mi.setAttribute('spellcheck','false');mi.setAttribute('inputmode','text');mi.setAttribute('enterkeyhint','send');mi.removeAttribute('name');mi.setAttribute('data-lpignore','true');mi.setAttribute('data-form-type','other');bar.appendChild(mi);
 if(rec){rec.className='rvib';bar.appendChild(rec)}
 var rf=function(){var m=document.getElementById('mi');if(m&&document.activeElement!==m){try{m.focus({preventScroll:true})}catch(e){m.focus()}}};
 if(snd){snd.className='';snd.innerHTML=ICON.send;snd.setAttribute('aria-label',ar()?'إرسال':'Send');snd.setAttribute('tabindex','-1');snd.style.userSelect='none';snd.style.webkitUserSelect='none';snd.style.webkitTapHighlightColor='transparent';snd.style.touchAction='manipulation';snd.addEventListener('touchstart',function(e){if(e.cancelable)e.preventDefault();e.stopPropagation();rf();try{window.send&&window.send()}catch(x){}},{passive:false});snd.addEventListener('touchend',function(e){if(e.cancelable)e.preventDefault();e.stopPropagation()},{passive:false});['mousedown','pointerdown'].forEach(function(ev){snd.addEventListener(ev,function(e){e.preventDefault()})});snd.addEventListener('click',function(){rf()});bar.appendChild(snd)}
 if(reply)wrap.appendChild(reply);if(lab)wrap.appendChild(lab);wrap.appendChild(bar);if(err)wrap.appendChild(err);if(file)wrap.appendChild(file);
 room.appendChild(wrap);
 wrap.addEventListener('touchstart',function(e){if(e.target.closest('#mi,#dmreply,#dmfilelabel,#dmerr,input,textarea,a'))return;if(e.cancelable)e.preventDefault();var b=e.target.closest('button');if(!b)return;if(b.id==='dmsend'){rf();try{window.send&&window.send()}catch(x){}}else if(b===attach||b===rec){try{b.click()}catch(x){}}},{passive:false});
 wrap.addEventListener('touchend',function(e){if(e.target.closest('#mi,#dmreply,#dmfilelabel,#dmerr,input,textarea,a'))return;if(e.cancelable)e.preventDefault()},{passive:false});
 var upd=function(){mi.style.height='42px';mi.style.height=Math.min(120,mi.scrollHeight+2)+'px';bar.classList.toggle('hastext',!!mi.value.trim()||!!(file&&file.files.length)||!!window.dmVoice)};
 mi.addEventListener('input',upd);mi.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();try{window.send&&window.send()}catch(x){}}});if(file)file.addEventListener('change',function(){setTimeout(upd,50)});
 window.__rvUpd=upd;upd();
 mi.addEventListener('focus',function(){var l0=document.querySelector('.dmlog');window.__rvWasPin=l0?(l0.scrollHeight-l0.scrollTop-l0.clientHeight)<120:true;setTimeout(function(){var l=document.querySelector('.dmlog');if(l&&window.__rvWasPin!==false)l.scrollTop=l.scrollHeight},300)});
 var l2=room.querySelector('.dmlog');if(l2)l2.scrollTop=l2.scrollHeight;
}
var pc={};
function pv(id){return pc[id]||(pc[id]=sb.from('posts').select('body,author_id,image_path').eq('id',id).maybeSingle().then(async function(r){var p=r.data;if(!p)return ar()?'منشور غير متاح':'Post unavailable';var q=await sb.from('profiles').select('name').eq('id',p.author_id).maybeSingle();var tx=(p.body||'').replace(/\s+/g,' ').trim().slice(0,60)||(p.image_path?(ar()?'صورة':'Photo'):'');return (ar()?'منشور ':'Post ')+(q.data&&q.data.name?(ar()?'من ':'by ')+q.data.name:'')+(tx?': '+tx:'')}).catch(function(){return ar()?'منشور':'Post'}))}
function fixq(el,prefix){var t=(el.textContent||'');var m=t.match(/[?&]post=(\d+)/);if(!m)return;el.textContent=(prefix||'')+(ar()?'منشور...':'Post...');pv(m[1]).then(function(x){el.textContent=(prefix||'')+x})}
window.__rvFixQ=fixq;
window.replyMessage=function(id){dmReply=id;var m=byId(id);var el=document.getElementById('dmreply');if(!el)return;var txt=(m&&(m.body||m.attachment_name))||(ar()?'رسالة':'Message');var pre=ar()?'رد على: ':'Replying to: ';el.innerHTML='<span class="rvrt" style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"></span><button class="countlink" type="button" aria-label="'+(ar()?'إلغاء':'Cancel')+'" style="flex:none">&#10005;</button>';var sp=el.querySelector('.rvrt');sp.textContent=pre+txt.slice(0,90);fixq(sp,pre);el.querySelector('button').onclick=function(){dmReply=null;el.textContent=''};var mi=document.getElementById('mi');if(mi){try{mi.focus({preventScroll:true})}catch(e){mi.focus()}}};
function mpClose(){document.querySelectorAll('.rvmp,.rvmpo').forEach(function(x){x.remove()})}
var IC={reply:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 6 6v3"/></svg>',copy:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>',edit:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',del:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>',smile:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/></svg>'};
window.rvMsgPop=function(el,m){
 mpClose();var own=m.sender_id===me.id;var bub=el.querySelector('.dmbubble');if(!bub)return;var r=bub.getBoundingClientRect();
 var o=document.createElement('div');o.className='rvmpo';o.onclick=mpClose;document.body.appendChild(o);
 var p=document.createElement('div');p.className='rvmp';
 var h='<div class="rvmpe">'+['👍','❤️','😂','🎉','😮','😢'].map(function(e){return '<button type="button" data-e="'+e+'">'+e+'</button>'}).join('')+'</div><div class="rvmpa">';
 h+='<button type="button" data-a="reply">'+IC.reply+'<span>'+(ar()?'رد':'Reply')+'</span></button>';
 if(m.body)h+='<button type="button" data-a="copy">'+IC.copy+'<span>'+(ar()?'نسخ':'Copy')+'</span></button>';
 if(own&&m.body&&Date.now()-new Date(m.created_at).getTime()<420000)h+='<button type="button" data-a="edit">'+IC.edit+'<span>'+(ar()?'تعديل':'Edit')+'</span></button>';
 h+='<button type="button" data-a="del" class="rvmpd">'+IC.del+'<span>'+(ar()?'حذف':'Delete')+'</span></button>';
 p.innerHTML=h+'</div>';document.body.appendChild(p);
 var w=p.offsetWidth,hh=p.offsetHeight,vw=window.innerWidth,vh=(window.visualViewport?window.visualViewport.height:window.innerHeight);
 var left=Math.max(8,Math.min(vw-w-8,r.left+r.width/2-w/2)),top=r.top-hh-8;if(top<64)top=r.bottom+8;if(top+hh>vh-8)top=Math.max(64,vh-hh-8);
 p.style.left=left+'px';p.style.top=top+'px';
 p.addEventListener('click',function(ev){var b=ev.target.closest('button');if(!b)return;mpClose();
  if(b.dataset.e){reactMessage(m.id,b.dataset.e);return}
  var a=b.dataset.a;
  if(a==='reply')window.replyMessage(m.id);
  else if(a==='copy'){try{navigator.clipboard.writeText(m.body)}catch(e){var t=document.createElement('textarea');t.value=m.body;document.body.appendChild(t);t.select();try{document.execCommand('copy')}catch(e2){}t.remove()}}
  else if(a==='edit')editDM(m.id);
  else if(a==='del'){window.rvMsgDeleteSheet(String(m.id),own)}
 });
};
/* keyboard / viewport */
function vv(){var v=window.visualViewport,r=document.documentElement.style;if(!v){r.setProperty('--rvvh',window.innerHeight+'px');return}r.setProperty('--rvvh',v.height+'px');r.setProperty('--rvoff',v.offsetTop+'px');document.body.classList.toggle('rvkb',(window.innerHeight-v.height)>140);if(document.body.classList.contains('rvthread')){var l=document.querySelector('.dmlog');if(l&&document.activeElement&&document.activeElement.id==='mi')l.scrollTop=l.scrollHeight}}
if(window.visualViewport){visualViewport.addEventListener('resize',vv);visualViewport.addEventListener('scroll',vv)}
window.addEventListener('resize',vv);vv();
/* wrap msgs and send */
var om=window.msgs;
function softApply(app,v){
 var tmp=document.createElement('div');tmp.innerHTML=v;
 var nd=tmp.querySelector('.dm'),nl=nd&&nd.querySelector('.dmlog'),ol=app.querySelector('.dm.dmactive .dmlog');
 if(!nd||!nd.classList.contains('dmactive')||!nl||!ol||!window.__rvDecorate){app.innerHTML=v;return}
 var pin=(ol.scrollHeight-ol.scrollTop-ol.clientHeight)<90,y=ol.scrollTop,h0=ol.scrollHeight;
 var hd=nl.querySelector('.dmcompact');if(hd)hd.remove();
 window.__rvDecorate(nl);
 var k=function(c){return c.dataset&&c.dataset.mid?('m'+c.dataset.mid):(c.classList&&c.classList.contains('rvday')?('d'+c.textContent.trim().slice(0,20)):null)};
 var stripRvl=function(s){return s.replace(/ data-rvl="[12]"/g,'')};
 var sig=function(el){return [].map.call(el.children,function(c){var kk=k(c);return kk?kk+':'+stripRvl(c.innerHTML).length:''}).join(',')};
 if(sig(nl)===sig(ol))return;
 var oldK=[].slice.call(ol.children),map={},used={};
 oldK.forEach(function(c){var kk=k(c);if(kk)map[kk]=c});
 var nlKeys={};[].forEach.call(nl.children,function(c){var kk=k(c);if(kk)nlKeys[kk]=1});
 var pool={};oldK.forEach(function(c){var kk=k(c);if(kk&&!nlKeys[kk]){[].forEach.call(c.querySelectorAll('img'),function(im){if(im.src)pool[im.src]=im})}});
 var migr=function(nc){[].forEach.call(nc.querySelectorAll('img'),function(im){var o=pool[im.src];if(o){try{im.replaceWith(o)}catch(e){}}})};
 var patch=function(oc,nc){try{var oi={};[].forEach.call(oc.querySelectorAll('img'),function(im){if(im.src)oi[im.src]=im});[].forEach.call(nc.querySelectorAll('img'),function(im){var o=oi[im.src];if(o){try{im.replaceWith(o)}catch(e){}}});oc.replaceWith(nc)}catch(e){}};
 [].slice.call(nl.children).forEach(function(nc){var kk=k(nc),oc=kk?map[kk]:null;if(oc&&!used[kk]){used[kk]=1;var node=oc;if(stripRvl(oc.outerHTML)!==stripRvl(nc.outerHTML)){patch(oc,nc);node=nc}ol.appendChild(node)}else{if(kk)used[kk]=1;migr(nc);ol.appendChild(nc)}});
 oldK.forEach(function(c){var kk=k(c);if(kk&&!used[kk])c.remove()});
 ol.scrollTop=pin?ol.scrollHeight:y;
}
if(typeof om==='function'){window.msgs=async function(){
 var app=document.getElementById('app'),soft=false;
 try{soft=!!(app&&typeof page!=='undefined'&&page==='msgs'&&app.querySelector('.dm.dmactive .rvcwrap')&&window.__dmThread===chatWith&&chatWith)}catch(e){}
 if(soft){var d=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');Object.defineProperty(app,'innerHTML',{configurable:true,get:function(){return d.get.call(this)},set:function(v){delete app.innerHTML;try{softApply(app,v)}catch(e){console.log('rvchat soft',e);d.set.call(app,v)}}})}
 try{var r=await om.apply(this,arguments)}finally{if(soft&&Object.prototype.hasOwnProperty.call(app,'innerHTML'))delete app.innerHTML}
 try{post()}catch(e){console.log('rvchat',e)}return r}}
var os=window.send;
if(typeof os==='function'){window.send=async function(){var r=await os.apply(this,arguments);try{window.__rvUpd&&window.__rvUpd();var l=document.querySelector('.dmlog');if(l)l.scrollTop=l.scrollHeight}catch(e){}return r}}
new MutationObserver(function(){try{if(typeof page!=='undefined'&&page==='msgs'){post()}else if(document.body.classList.contains('rvchat')){document.body.classList.remove('rvchat','rvthread')}}catch(e){console.log('rvchat',e)}}).observe(document.getElementById('app')||document.body,{childList:true});
})();

/* v246: hidden posts: Undo toast after Hide, Settings > Hidden posts with Unhide (hidden list lives on this device) */
;(function(){
function ar(){return typeof lang!=='undefined'&&lang==='ar'}
function esc2(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function setH(h){try{localStorage.setItem('rvhide',JSON.stringify(h))}catch(e){}}
function rvHidden(){try{return JSON.parse(localStorage.getItem('rvhide')||'[]')}catch(e){return[]}}
var st=document.createElement('style');st.id='rvundocss';
st.textContent='#rvundo{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 96px);z-index:300;display:flex;align-items:center;gap:14px;background:#2a2450;color:#fff;border:1px solid #4a3f86;border-radius:14px;padding:11px 16px;box-shadow:0 8px 24px #0008;font-size:15px;max-width:92vw}#rvundo button{background:transparent;border:0;color:#c4b5fd;font-weight:800;font-size:15px;cursor:pointer;padding:2px 4px}';
document.head.appendChild(st);
window.rvHiddenList=async function(){
 var app=document.getElementById('app');if(!app)return;
 app.innerHTML='<button class="btn o" onclick="settingsRoot()">'+(ar()?'رجوع للإعدادات':'Back to Settings')+'</button><div class="card"><h2>'+(ar()?'المنشورات المخفية':'Hidden posts')+'</h2><div id="rvhl" class="muted">...</div></div>';
 var ids=rvHidden(),box=document.getElementById('rvhl');if(!box)return;
 if(!ids.length){box.textContent=ar()?'لا توجد منشورات مخفية.':'No hidden posts.';return}
 var r=await sb.from('posts').select('id,body,author_id,image_path,created_at').in('id',ids);
 var posts=r.data||[],pr={};
 if(posts.length){var pp=await sb.from('profiles').select('id,name').in('id',posts.map(function(p){return p.author_id}));(pp.data||[]).forEach(function(x){pr[x.id]=x.name})}
 var found={};posts.forEach(function(p){found[p.id]=1});
 var rows=posts.sort(function(a,b){return ids.indexOf(b.id)-ids.indexOf(a.id)}).map(function(p){return '<div class="row" style="align-items:center;gap:10px;margin-top:12px;padding-bottom:10px;border-bottom:1px solid #2a2450"><div style="flex:1;min-width:0"><b>'+esc2(pr[p.author_id]||'')+'</b><div class="muted" style="font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc2((p.body||(p.image_path?(ar()?'منشور بصورة':'Photo post'):'')).slice(0,80))+'</div></div><button class="btn o" data-uh="'+esc2(p.id)+'">'+(ar()?'إظهار':'Unhide')+'</button></div>'}).join('');
 var gone=ids.filter(function(x){return !found[x]}).length;
 box.className='';
 box.innerHTML=rows+(gone?'<div class="muted" style="margin-top:12px;font-size:13px">'+(ar()?'منشورات محذوفة أو غير متاحة: ':'Deleted or unavailable posts: ')+gone+' <button class="btn o" data-uhc="1" style="margin-inline-start:8px">'+(ar()?'مسحها من القائمة':'Clear')+'</button></div>':'')+'<div style="margin-top:14px"><button class="btn o" data-uha="1">'+(ar()?'إظهار الكل':'Unhide all')+'</button></div>';
 box.querySelectorAll('[data-uh]').forEach(function(b){b.onclick=function(){var id=b.getAttribute('data-uh');setH(rvHidden().filter(function(x){return String(x)!==id}));window.rvHiddenList()}});
 var a=box.querySelector('[data-uha]');if(a)a.onclick=function(){setH([]);window.rvHiddenList()};
 var c=box.querySelector('[data-uhc]');if(c)c.onclick=function(){setH(rvHidden().filter(function(x){return found[x]}));window.rvHiddenList()};
};

})();

/* v254: iOS Safari keyboard: lock page, size/position the thread from visualViewport, re-measure in a burst after focus changes */
;(function(){
var st=document.createElement('style');st.id='rvlockcss';
st.textContent='body.rvkb.rvthread header{display:none!important}body.rvthread .dmactive{overscroll-behavior:contain}body.rvthread .dmactive .dmlog{overscroll-behavior:contain;-webkit-overflow-scrolling:touch}#rvdbg{position:fixed;left:4px;bottom:4px;z-index:999;background:#000c;color:#0f0;font:11px monospace;padding:2px 6px;border-radius:6px;pointer-events:none}';
document.head.appendChild(st);
var dbg=/[?&]rvdbg=1/.test(location.search);
var raf=0;
function apply(){
 raf=0;
 var on=document.body.classList.contains('rvthread')&&window.innerWidth<=700&&!!document.querySelector('.dmactive');
 if(document.documentElement.classList.contains('rvlock'))document.documentElement.classList.remove('rvlock');
 var dm=document.querySelector('.dmactive');
 if(!on||!dm)return;
 var v=window.visualViewport,h=v?v.height:window.innerHeight,t=v?v.offsetTop:0;
 dm.style.setProperty('height',Math.round(h)+'px','important');
 dm.style.setProperty('top',Math.round(t)+'px','important');
 dm.style.setProperty('bottom','auto','important');
 if(window.scrollY||document.documentElement.scrollTop){window.scrollTo(0,0)}
 var kb=(window.innerHeight-h)>140;
 var foc=document.activeElement&&document.activeElement.id==='mi';
 if(foc&&!kb){if(!window.__rvFocT)window.__rvFocT=Date.now();if(Date.now()-window.__rvFocT>700){var est=Math.round(Math.min(340,Math.max(250,window.innerHeight*0.38)));h=h-est;dm.style.setProperty('height',Math.round(h)+'px','important');kb=true;window.__rvOv=est}}else{window.__rvFocT=0;window.__rvOv=0}
 document.body.classList.toggle('rvkb',kb);
 if(kb){var l=dm.querySelector('.dmlog');if(l&&document.activeElement&&document.activeElement.id==='mi'&&window.__rvStick!==false&&window.__rvWasPin!==false)l.scrollTop=l.scrollHeight}
 if(dbg){var d=document.getElementById('rvdbg');if(!d){d=document.createElement('div');d.id='rvdbg';document.body.appendChild(d)}var cw=dm.querySelector('.rvcwrap'),r=cw&&cw.getBoundingClientRect();d.textContent='vvh '+Math.round(h)+' off '+Math.round(t)+' inner '+window.innerHeight+' comp.bottom '+(r?Math.round(r.bottom):'-')+' dm.h '+Math.round(dm.getBoundingClientRect().height)}
}
function sched(){if(!raf)raf=requestAnimationFrame(apply)}
function burst(){var n=0;var iv=setInterval(function(){apply();if(++n>24)clearInterval(iv)},50)}
if(window.visualViewport){visualViewport.addEventListener('resize',sched);visualViewport.addEventListener('scroll',sched)}
window.addEventListener('resize',sched);window.addEventListener('scroll',function(){if(document.documentElement.classList.contains('rvlock'))sched()},{passive:true});
document.addEventListener('focusin',function(e){if(e.target&&e.target.id==='mi')burst()});
document.addEventListener('focusout',function(e){if(e.target&&e.target.id==='mi')burst()});
window.addEventListener('orientationchange',function(){setTimeout(apply,300)});
new MutationObserver(function(){sched()}).observe(document.getElementById('app')||document.body,{childList:true});
new MutationObserver(function(){sched()}).observe(document.body,{attributes:true,attributeFilter:['class']});
sched();
})();

/* v259 company page management */
(function(){
if(window.__rvPM)return;window.__rvPM=1;
var A=function(){return (document.documentElement.lang||'ar').indexOf('ar')===0||true};
function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var mine=null,mineAt=0;window.__rvMyPages=function(){return myPages()};
async function myPages(){if(mine&&Date.now()-mineAt<20000)return mine;try{var r=await sb.rpc('my_pages');mine=r.data||[];mineAt=Date.now()}catch(e){mine=[]}return mine}
var css=document.createElement('style');css.textContent='.rvpmb{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin:0 0 10px;padding:12px;border:0;border-radius:12px;background:linear-gradient(135deg,#7c4dff,#5b2fd6);color:#fff;font-weight:700;font-size:15px}.rvpmo{position:fixed;inset:0;z-index:500;background:#0009;display:flex;align-items:flex-end;justify-content:center}.rvpm{background:#17133a;color:#eee;width:100%;max-width:640px;height:92vh;border-radius:18px 18px 0 0;display:flex;flex-direction:column;overflow:hidden;direction:rtl}.rvpmh{display:flex;align-items:center;justify-content:space-between;padding:12px 14px;border-bottom:1px solid #2f2860;font-weight:700}.rvpmh button{background:none;border:0;color:#fff;font-size:22px}.rvpmt{display:flex;gap:4px;padding:8px;overflow-x:auto;border-bottom:1px solid #2f2860}.rvpmt button{flex:0 0 auto;border:0;border-radius:18px;padding:8px 14px;background:#25205a;color:#ddd;font-size:14px}.rvpmt button.on{background:#7c4dff;color:#fff}.rvpmc{padding:14px;overflow-y:auto;flex:1}.rvpmc label{display:block;font-size:13px;color:#aaa;margin:10px 0 4px}.rvpmc input,.rvpmc textarea{width:100%;box-sizing:border-box;background:#0f0c2b;border:1px solid #3a3270;color:#fff;border-radius:10px;padding:10px;font-size:15px}.rvpmc .go{margin-top:14px;width:100%;padding:12px;border:0;border-radius:12px;background:#7c4dff;color:#fff;font-weight:700}.rvpmc .sm{border:0;border-radius:10px;padding:6px 12px;background:#2f2860;color:#fff;font-size:13px}.rvpmc .dg{background:#5a1f33}.rvpmr{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid #2a2557}.rvpmr .n{flex:1;min-width:0}.rvpmr .n small{display:block;color:#9a95c8}.rvpmk{display:grid;grid-template-columns:1fr 1fr;gap:10px}.rvpmk div{background:#201b4d;border-radius:12px;padding:12px;text-align:center}.rvpmk b{display:block;font-size:22px}.rvpmk span{font-size:12px;color:#aaa}.rvpmm{color:#9fe;font-size:13px;margin-top:8px}';document.head.appendChild(css);
var RL={owner:'مالك',admin:'مدير',manager:'مشرف'};
var SL={followers:'المتابعون',posts:'المنشورات',archived:'مؤرشفة',likes:'الإعجابات',comments:'التعليقات',views:'المشاهدات',views_7d:'مشاهدات 7 أيام',profile_views_7d:'زيارات الصفحة 7 أيام',profile_views_30d:'زيارات الصفحة 30 يوم',profile_views:'زيارات الصفحة'};
function msg(el,t,bad){var m=el.querySelector('.rvpmm');if(!m){m=document.createElement('div');m.className='rvpmm';el.appendChild(m)}m.style.color=bad?'#ff8a9a':'#9fe';m.textContent=t}
window.rvPageManage=async function(pid){
 var pg=(await myPages()).find(function(x){return x.id===pid});if(!pg)return;var role=pg.role;
 var o=document.createElement('div');o.className='rvpmo';o.innerHTML='<div class="rvpm"><div class="rvpmh"><span>إدارة الصفحة: '+E(pg.name)+' ('+(RL[role]||role)+')</span><button type="button" id="rvpmx">✕</button></div><div class="rvpmt"></div><div class="rvpmc"></div></div>';document.body.appendChild(o);
 var tabs=o.querySelector('.rvpmt'),c=o.querySelector('.rvpmc');o.querySelector('#rvpmx').onclick=function(){o.remove();if(typeof render==='function')render()};
 var T=[['act','التصرف كالصفحة'],['post','نشر باسم الصفحة'],['edit','تعديل البيانات'],['team','الفريق'],['stats','الإحصائيات'],['posts','المنشورات']].concat((role==='owner'||role==='admin')?[['status','حالة الصفحة']]:[]);
 T.forEach(function(t){var b=document.createElement('button');b.type='button';b.textContent=t[1];b.dataset.k=t[0];b.onclick=function(){show(t[0])};tabs.appendChild(b)});
 function show(k){tabs.querySelectorAll('button').forEach(function(b){b.classList.toggle('on',b.dataset.k===k)});c.innerHTML='<p style="color:#aaa">...</p>';V[k]()}
 var V={
 act:function(){var on=window.__rvActAs===pid;c.innerHTML='<p>وضع التصرف كالصفحة: كل نشر وإعجاب وتعليق ورد ورسالة بيطلع باسم <b>'+E(pg.name)+'</b> وصورتها، لحد ما ترجع لحسابك. زرار الرجوع بيفضل ظاهر تحت.</p><p style="color:#aaa;font-size:13px">لو عملت تحديث للصفحة أو سجلت خروج، الوضع بيتقفل لوحده وترجع لحسابك.</p><button class="go" type="button" id="aa">'+(on?'الرجوع لحسابي':'ابدأ التصرف كـ '+E(pg.name))+'</button>';c.querySelector('#aa').onclick=async function(){if(on){window.rvActStop()}else{await window.rvActStart(pid)}o.remove()}},
 status:async function(){var r=await sb.rpc('page_is_active',{pid:pid});var sus=r.data===false;c.innerHTML='<p>الحالة الحالية: <b>'+(sus?'متوقفة (مخفية عن الجميع)':'نشطة')+'</b></p><p style="color:#aaa;font-size:13px">إيقاف الصفحة بيخفيها هي ومنشوراتها عن الناس. تقدر ترجعها في أي وقت من هنا. الصلاحية للمالك والمدير فقط.</p><button class="go '+(sus?'':'dg')+'" type="button" id="st" style="'+(sus?'':'background:#a3203a')+'">'+(sus?'إعادة تفعيل الصفحة':'إيقاف الصفحة')+'</button>';c.querySelector('#st').onclick=async function(){if(!await rvConfirm(sus?'إعادة تفعيل الصفحة؟':'إيقاف الصفحة وإخفاؤها عن الناس؟'))return;var x=await sb.rpc('page_set_active',{pid:pid,active:sus});if(x.error)msg(c,x.error.message,1);else V.status()}},
 post:function(){c.innerHTML='<label>النص</label><textarea id="pmt" rows="5" placeholder="اكتب منشور باسم الصفحة"></textarea><label>صورة (اختياري)</label><input type="file" id="pmf" accept="image/*"><button class="go" type="button" id="pmg">نشر باسم '+E(pg.name)+'</button>';
  c.querySelector('#pmg').onclick=async function(){var b=this,v=c.querySelector('#pmt').value.trim(),f=c.querySelector('#pmf').files[0];if(!v&&!f)return;b.disabled=true;msg(c,'جاري النشر...');var path=null;try{if(f)path=await putFile(f,'recrova-images','post');var r=await sb.from('posts').insert({author_id:pid,body:v,image_path:path});if(r.error)throw r.error;c.querySelector('#pmt').value='';c.querySelector('#pmf').value='';msg(c,'تم النشر باسم الصفحة')}catch(e){msg(c,e.message||'حدث خطأ',1)}b.disabled=false}},
 edit:async function(){var r=await sb.from('profiles').select('name,headline,industry,location,about,instagram,facebook,avatar_path').eq('id',pid).maybeSingle();var p=r.data||{};
  function F(id,l,v,ta){return '<label>'+l+'</label>'+(ta?'<textarea id="'+id+'" rows="5">'+E(v)+'</textarea>':'<input id="'+id+'" value="'+E(v)+'">')}
  c.innerHTML=F('pe_n','اسم الصفحة',p.name)+F('pe_h','نبذة قصيرة',p.headline)+F('pe_i','المجال',p.industry)+F('pe_l','الموقع',p.location)+F('pe_a','عن الشركة',p.about,1)+F('pe_ig','انستجرام (رابط)',p.instagram)+F('pe_fb','فيسبوك (رابط)',p.facebook)+'<label>الشعار (صورة جديدة)</label><input type="file" id="pe_f" accept="image/*"><button class="go" type="button" id="pe_s">حفظ</button>';
  c.querySelector('#pe_s').onclick=async function(){var b=this;b.disabled=true;msg(c,'جاري الحفظ...');try{var u={name:c.querySelector('#pe_n').value.trim()||p.name,headline:c.querySelector('#pe_h').value,industry:c.querySelector('#pe_i').value,location:c.querySelector('#pe_l').value,about:c.querySelector('#pe_a').value,instagram:c.querySelector('#pe_ig').value,facebook:c.querySelector('#pe_fb').value};var f=c.querySelector('#pe_f').files[0];if(f)u.avatar_path=await putFile(f,'recrova-images','avatar');var x=await sb.from('profiles').update(u).eq('id',pid);if(x.error)throw x.error;msg(c,'تم الحفظ')}catch(e){msg(c,e.message||'حدث خطأ',1)}b.disabled=false}},
 team:async function(){var r=await sb.rpc('page_team',{pid:pid});var rows=r.data||[];
  c.innerHTML=rows.map(function(m){var ownerMe=role==='owner';var canRm=m.role!=='owner'&&(role==='owner'||(role==='admin'&&m.role==='manager'));return '<div class="rvpmr"><div class="n"><b>'+E(m.name)+'</b><small>'+(RL[m.role]||m.role)+'</small></div>'+(canRm?'<button class="sm dg" data-rm="'+m.user_id+'">إزالة</button>':'')+(ownerMe&&m.role!=='owner'?'<button class="sm" data-tr="'+m.user_id+'">نقل الملكية</button>':'')+'</div>'}).join('')+(role==='manager'?'':'<label>إضافة شخص (ابحث بالاسم)</label><input id="ts" placeholder="الاسم"><div id="tr"></div>');
  c.querySelectorAll('[data-rm]').forEach(function(b){b.onclick=async function(){if(!await rvConfirm('إزالة هذا الشخص من الفريق؟'))return;var x=await sb.rpc('page_remove_role',{pid:pid,uid:b.dataset.rm});if(x.error)msg(c,x.error.message,1);else V.team()}});
  c.querySelectorAll('[data-tr]').forEach(function(b){b.onclick=async function(){if(!await rvConfirm('نقل ملكية الصفحة؟ هتبقى مدير بعد النقل.'))return;var x=await sb.rpc('page_transfer_owner',{pid:pid,uid:b.dataset.tr});if(x.error)msg(c,x.error.message,1);else{mine=null;o.remove()}}});
  var ts=c.querySelector('#ts');if(ts){var tm;ts.oninput=function(){clearTimeout(tm);tm=setTimeout(async function(){var q=ts.value.trim();var box=c.querySelector('#tr');if(q.length<2){box.innerHTML='';return}var s=await sb.from('profiles').select('id,name,headline').eq('kind','person').ilike('name','%'+q.replace(/[%_]/g,'')+'%').limit(8);box.innerHTML=(s.data||[]).map(function(u){return '<div class="rvpmr"><div class="n"><b>'+E(u.name)+'</b><small>'+E(u.headline||'')+'</small></div>'+(role==='owner'?'<button class="sm" data-a="'+u.id+'" data-r="admin">مدير</button>':'')+'<button class="sm" data-a="'+u.id+'" data-r="manager">مشرف</button></div>'}).join('')||'<p style="color:#aaa">لا نتائج</p>';box.querySelectorAll('[data-a]').forEach(function(b){b.onclick=async function(){var x=await sb.rpc('page_add_role',{pid:pid,uid:b.dataset.a,r:b.dataset.r});if(x.error)msg(c,x.error.message,1);else V.team()}})},300)}}},
 stats:async function(){var r=await sb.rpc('page_stats',{pid:pid});var s=r.data||{};c.innerHTML='<div class="rvpmk">'+Object.keys(s).filter(function(k){return k!=='followers_7d'}).map(function(k){return '<div><b>'+E(s[k])+'</b><span>'+E(SL[k]||k)+'</span></div>'}).join('')+'</div>'},
 posts:async function(){var r=await sb.from('posts').select('id,body,created_at,archived_at').eq('author_id',pid).order('created_at',{ascending:false}).limit(30);var rows=r.data||[];c.innerHTML=rows.map(function(p){return '<div class="rvpmr"><div class="n"><b>'+E((p.body||'(صورة)').slice(0,60))+'</b><small>'+(p.archived_at?'مؤرشف':'ظاهر')+'</small></div><button class="sm" data-id="'+p.id+'" data-ar="'+(p.archived_at?'0':'1')+'">'+(p.archived_at?'استعادة':'أرشفة')+'</button><button class="sm dg" data-del="'+p.id+'">حذف</button></div>'}).join('')||'<p style="color:#aaa">لا توجد منشورات</p>';
  c.querySelectorAll('[data-ar]').forEach(function(b){b.onclick=async function(){var x=await sb.from('posts').update({archived_at:b.dataset.ar==='1'?new Date().toISOString():null}).eq('id',b.dataset.id);if(x.error)msg(c,x.error.message,1);else V.posts()}});
  c.querySelectorAll('[data-del]').forEach(function(b){b.onclick=async function(){if(!await rvConfirm('حذف المنشور نهائيًا؟'))return;var x=await sb.from('posts').delete().eq('id',b.dataset.del);if(x.error)msg(c,x.error.message,1);else V.posts()}})}
 };
 show('act');
};
var busy=0;
async function inject(){document.querySelectorAll('.rvpmb').forEach(function(x){x.remove()});return;if(busy)return;busy=1;try{
 var vid=(typeof viewId!=='undefined')?viewId:null;if(typeof page==='undefined'||page!=='user'||!vid){document.querySelectorAll('.rvpmb').forEach(function(x){x.remove()});return}
 var app=document.getElementById('app');if(!app||app.querySelector('.rvpmb'))return;var card=app.querySelector('.card');if(!card||card.textContent.trim()==='...')return;
 var m=await myPages();if(!m.some(function(x){return x.id===vid}))return;
 if(app.querySelector('.rvpmb'))return;var b=document.createElement('button');b.type='button';b.className='rvpmb';b.textContent='⚙ إدارة الصفحة';b.onclick=function(){window.rvPageManage(vid)};app.insertBefore(b,app.firstChild)
}catch(e){}finally{busy=0}}
new MutationObserver(function(){inject()}).observe(document.getElementById('app')||document.body,{childList:true,subtree:true});
inject();
})();

/* v259b chat fixes */
(function(){
var st=document.createElement('style');st.textContent='.rvintro{display:none!important}.dmlog{padding-bottom:36px!important}.dmlog .dmentry.own.rvwav{padding-left:0;padding-right:38px}.dmlog .dmentry.own .rvsav{left:auto;right:0}.rvsav .frameword,.dmsenderavatar .frameword{display:none!important}.dmlog .dmentry.own .dmsender{display:none}';document.head.appendChild(st);
function sumFor(mid,rs){var c={};rs.forEach(function(r){if(String(r.message_id)===String(mid))c[r.emoji]=(c[r.emoji]||0)+1});return Object.keys(c).map(function(e){return c[e]>1?e+c[e]:e}).join(' ')}
function paint(){var rs=(window.__msgCache&&window.__msgCache.rs)||[];document.querySelectorAll('.dmlog .dmentry[data-mid]').forEach(function(el){var t=sumFor(el.dataset.mid,rs);var b=el.querySelector('.rvrx');if(!t){if(b)b.remove();return}var bub=el.querySelector('.dmbubble');if(!bub)return;if(!b){b=document.createElement('button');b.type='button';b.className='rvrx';b.onclick=function(ev){ev.stopPropagation();var m=(window.dmMessages||[]).find(function(x){return String(x.id)===String(el.dataset.mid)});if(m)window.rvMsgPop(el,m)};bub.insertAdjacentElement('afterend',b)}if(b.textContent!==t)b.textContent=t})}
window.rvPaintRx=paint;
var orig=window.reactMessage;
window.reactMessage=reactMessage=async function(id,emoji){
 var c=window.__msgCache;if(!c){return orig(id,emoji)}
 var old=c.rs.slice(),mine=c.rs.find(function(r){return String(r.message_id)===String(id)&&r.user_id===me.id});
 c.rs=c.rs.filter(function(r){return !(String(r.message_id)===String(id)&&r.user_id===me.id)});
 if(!mine||mine.emoji!==emoji)c.rs.push({message_id:id,user_id:me.id,emoji:emoji,id:'tmp'+Date.now()});
 paint();
 try{var d=await sb.from('message_reactions').delete().eq('message_id',id).eq('user_id',me.id);if(d.error)throw d.error;if(!mine||mine.emoji!==emoji){var i=await sb.from('message_reactions').insert({message_id:id,user_id:me.id,emoji:emoji});if(i.error)throw i.error}}catch(e){c.rs=old;paint();alert(e.message||'error')}
};
var busy=0;
setInterval(async function(){
 if(busy||document.hidden||typeof page==='undefined'||page!=='msgs'||typeof chatWith==='undefined'||!chatWith||!window.__msgCache)return;busy=1;
 try{var ids=(window.dmMessages||[]).filter(function(m){return m.sender_id===chatWith||m.recipient_id===chatWith}).map(function(m){return m.id});if(!ids.length)return;
  var r=await sb.from('message_reactions').select('*').in('message_id',ids);if(r.error||!window.__msgCache)return;
  var key=function(a){return a.map(function(x){return x.message_id+x.user_id+x.emoji}).sort().join('|')};
  var cur=window.__msgCache.rs.filter(function(x){return ids.indexOf(x.message_id)>=0});
  if(key(cur)!==key(r.data||[])){var keep=window.__msgCache.rs.filter(function(x){return ids.indexOf(x.message_id)<0});window.__msgCache.rs=keep.concat(r.data||[]);paint()}
 }catch(e){}finally{busy=0}
},3000);
new MutationObserver(function(){if(document.querySelector('.dmlog'))paint()}).observe(document.getElementById('app')||document.body,{childList:true,subtree:true});
})();

/* v260 Chrome iOS: lift composer above floating pill + arrows bar when keyboard open */
(function(){if(!/CriOS/.test(navigator.userAgent))return;var st=document.createElement('style');st.textContent='body.rvkb .rvcwrap{padding-bottom:62px!important}';document.head.appendChild(st)})();

;(function(){var st=document.createElement('style');st.textContent='#app{padding-bottom:120px!important}';document.head.appendChild(st)})();

/* v262 act-as page */
(function(){
var real=null,realProf=null,origFrom=null,origPut=null;
var st=document.createElement('style');st.textContent='#rvactb{position:fixed;left:50%;transform:translateX(-50%);bottom:92px;z-index:450;background:#5b2fd6;color:#fff;border-radius:22px;padding:8px 8px 8px 14px;display:flex;align-items:center;gap:10px;font-size:13px;box-shadow:0 6px 20px #0008;direction:rtl;max-width:94vw}#rvactb button{border:0;border-radius:16px;background:#fff;color:#5b2fd6;font-weight:700;padding:6px 12px;font-size:13px}';document.head.appendChild(st);
function banner(name){var b=document.getElementById('rvactb');if(!name){if(b)b.remove();return}if(!b){b=document.createElement('div');b.id='rvactb';document.body.appendChild(b)}b.innerHTML='<span>تتصرف كـ <b></b></span><button type="button">رجوع لحسابي</button>';b.querySelector('b').textContent=name;b.querySelector('button').onclick=function(){window.rvActStop()}}
window.rvActStart=async function(pid){
 if(window.__rvActAs)window.rvActStop(true);
 var r=await sb.from('profiles').select('id,kind,name,headline,about,location,created_at,interests,avatar_path,experience,photo_frame,verified,education,skills,open_to_work,looking_for,industry,instagram,facebook,official,onboarded,accept_messages').eq('id',pid).maybeSingle();if(!r.data){alert('تعذر فتح الصفحة');return}
 real=me;realProf=prof;window.__rvActAs=pid;window.__onbDone=pid;window.__rvActName=r.data.name;
 me=Object.assign({},real,r.data,{email:real.email,is_admin:false,email_notify:false,onboarded:true});prof=r.data;
 if(!origFrom){origFrom=sb.from.bind(sb);sb.from=function(t){var q=origFrom(t);if(window.__rvActAs&&t==='messages'){var sel=q.select.bind(q),pid2=window.__rvActAs;q.select=function(){return sel.apply(null,arguments).or('sender_id.eq.'+pid2+',recipient_id.eq.'+pid2)}}return q}}
 if(!origPut){origPut=window.putFile;window.putFile=putFile=async function(f,b,p){if(!window.__rvActAs)return origPut(f,b,p);var pm=me;me=Object.assign({},me,{id:real.id});try{return await origPut(f,b,p)}finally{me=pm}}}
 window.__msgCache=null;banner(r.data.name);go('feed');
};
window.rvActStop=function(quiet){if(!window.__rvActAs)return;me=real;prof=realProf;window.__rvActAs=null;window.__msgCache=null;banner(null);if(!quiet)go('feed')};
setInterval(function(){if(window.__rvActAs&&(!me||me.id!==window.__rvActAs)){window.__rvActAs=null;banner(null)}},1500);
})();

/* v267 photo crop editor: move, zoom, aspect ratios */
(function(){
var css=document.createElement('style');css.textContent='#rvcrop{position:fixed;inset:0;z-index:700;background:#0b0920;display:flex;flex-direction:column;align-items:center;direction:rtl;color:#fff}#rvcrop .ct{display:flex;justify-content:space-between;align-items:center;width:100%;max-width:560px;padding:12px 14px;box-sizing:border-box}#rvcrop .ct button{border:0;border-radius:18px;padding:9px 18px;font-weight:700;font-size:15px;background:#2f2860;color:#fff}#rvcrop .ct .ok{background:#7c4dff}#rvcrop .stg{flex:1;display:flex;align-items:center;justify-content:center;width:100%}#rvcrop .frm{position:relative;overflow:hidden;background:#000;touch-action:none;border:2px solid #fff;box-sizing:content-box;cursor:grab}#rvcrop .frm img{position:absolute;max-width:none;user-select:none;-webkit-user-drag:none;pointer-events:none}#rvcrop .frm:after{content:"";position:absolute;inset:0;background:linear-gradient(#fff3,#fff3) 33.3% 0/1px 100% no-repeat,linear-gradient(#fff3,#fff3) 66.6% 0/1px 100% no-repeat,linear-gradient(#fff3,#fff3) 0 33.3%/100% 1px no-repeat,linear-gradient(#fff3,#fff3) 0 66.6%/100% 1px no-repeat;pointer-events:none}#rvcrop .bt{width:100%;max-width:560px;padding:10px 14px 28px;box-sizing:border-box}#rvcrop .rr{display:flex;gap:8px;overflow-x:auto;justify-content:center;margin-bottom:12px;direction:ltr}#rvcrop .rr button{flex:0 0 auto;border:1px solid #4a3f86;background:transparent;color:#ddd;border-radius:16px;padding:7px 14px;font-size:14px}#rvcrop .rr button.on{background:#7c4dff;border-color:#7c4dff;color:#fff}#rvcrop input[type=range]{width:100%}';document.head.appendChild(css);
var RT=[['الأصلية',0],['1:1',1],['4:5',.8],['5:4',1.25],['16:9',16/9],['1.91:1',1.91],['9:16',9/16]];
function open(src,onDone){
 var im0=new Image();im0.onload=function(){
  var iw=im0.naturalWidth,ih=im0.naturalHeight;var ratio=1,z=1,ox=0,oy=0,fw=0,fh=0,base=1;
  var o=document.createElement('div');o.id='rvcrop';
  o.innerHTML='<div class="ct"><button type="button" class="no">إلغاء</button><button type="button" class="ok">تم</button></div><div class="stg"><div class="frm"><img alt=""></div></div><div class="bt"><div class="rr"></div><input type="range" min="1" max="4" step="0.01" value="1" aria-label="zoom"></div>';
  document.body.appendChild(o);
  var frm=o.querySelector('.frm'),img=frm.querySelector('img'),rg=o.querySelector('input'),rr=o.querySelector('.rr');img.src=src;
  function lay(){var sw=window.innerWidth-28,sh=window.innerHeight-250;var r=ratio||Math.max(.5,Math.min(2,iw/ih));fw=Math.min(sw,560);fh=fw/r;if(fh>sh){fh=sh;fw=fh*r}fw=Math.round(fw);fh=Math.round(fh);frm.style.width=fw+'px';frm.style.height=fh+'px';base=Math.max(fw/iw,fh/ih);put()}
  function put(){var w=iw*base*z,h=ih*base*z;var mx=Math.max(0,(w-fw)/2),my=Math.max(0,(h-fh)/2);ox=Math.max(-mx,Math.min(mx,ox));oy=Math.max(-my,Math.min(my,oy));img.style.width=w+'px';img.style.height=h+'px';img.style.left=(fw/2+ox-w/2)+'px';img.style.top=(fh/2+oy-h/2)+'px'}
  RT.forEach(function(t,i){var b=document.createElement('button');b.type='button';b.textContent=t[0];if(i===0)b.className='on';b.onclick=function(){rr.querySelectorAll('button').forEach(function(x){x.classList.remove('on')});b.classList.add('on');ratio=t[1];ox=0;oy=0;lay()};rr.appendChild(b)});
  rg.oninput=function(){z=parseFloat(rg.value);put()};
  var ptr={},last=null,d0=0,z0=1;
  frm.addEventListener('pointerdown',function(e){frm.setPointerCapture(e.pointerId);ptr[e.pointerId]={x:e.clientX,y:e.clientY};var k=Object.keys(ptr);if(k.length===2){var a=ptr[k[0]],b=ptr[k[1]];d0=Math.hypot(a.x-b.x,a.y-b.y);z0=z}});
  frm.addEventListener('pointermove',function(e){var p=ptr[e.pointerId];if(!p)return;var k=Object.keys(ptr);if(k.length===1){ox+=e.clientX-p.x;oy+=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;put()}else if(k.length===2){p.x=e.clientX;p.y=e.clientY;var a=ptr[k[0]],b=ptr[k[1]];var d=Math.hypot(a.x-b.x,a.y-b.y);if(d0>0){z=Math.max(1,Math.min(4,z0*d/d0));rg.value=z;put()}}});
  var up=function(e){delete ptr[e.pointerId]};frm.addEventListener('pointerup',up);frm.addEventListener('pointercancel',up);
  frm.addEventListener('wheel',function(e){e.preventDefault();z=Math.max(1,Math.min(4,z*(e.deltaY<0?1.08:.93)));rg.value=z;put()},{passive:false});
  o.querySelector('.no').onclick=function(){o.remove()};
  o.querySelector('.ok').onclick=function(){
   var w=iw*base*z,h=ih*base*z;var sx=((w-fw)/2-ox)/(base*z),sy=((h-fh)/2-oy)/(base*z),sw=fw/(base*z),sh=fh/(base*z);
   var outW=Math.min(1600,Math.round(sw)),outH=Math.round(outW*fh/fw);var c=document.createElement('canvas');c.width=outW;c.height=outH;c.getContext('2d').drawImage(im0,sx,sy,sw,sh,0,0,outW,outH);
   c.toBlob(function(bl){if(!bl)return;o.remove();onDone(bl)},'image/jpeg',.9)};
  lay();
 };im0.src=src};
document.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('#rvprev button[data-a="crop"]');if(!b)return;
 e.preventDefault();e.stopImmediatePropagation();
 var im=document.querySelector('#rvprev img');var inp=document.getElementById('postfile');if(!im||!inp)return;
 open(im.src,function(bl){var f=new File([bl],'photo.jpg',{type:'image/jpeg'});try{var dt=new DataTransfer();dt.items.add(f);inp.files=dt.files}catch(x){}var old=im.src;im.src=URL.createObjectURL(bl);if(old.indexOf('blob:')===0)URL.revokeObjectURL(old)});
},true);
window.rvCropOpen=open;
})();

/* v268 @mentions */
(function(){
if(window.__rvMen)return;window.__rvMen=[];
var css=document.createElement('style');css.textContent='#rvmenu{position:fixed;z-index:650;background:#1d1945;border:1px solid #4a3f86;border-radius:14px;box-shadow:0 10px 30px #000a;max-height:260px;overflow-y:auto;direction:rtl}#rvmenu button{display:flex;align-items:center;gap:10px;width:100%;border:0;background:transparent;color:#fff;padding:9px 12px;text-align:start;border-bottom:1px solid #2f2860}#rvmenu button:last-child{border-bottom:0}#rvmenu button:active,#rvmenu button.on{background:#2f2860}#rvmenu .av{width:34px;height:34px;flex:none}#rvmenu .av .avatarinner{width:34px!important;height:34px!important}#rvmenu b{display:block;font-size:14px}#rvmenu small{display:block;font-size:12px;color:#aaa;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:60vw}a.rvmen{color:#a78bfa;font-weight:700;text-decoration:none}';document.head.appendChild(css);
var menu=null,tmr=null,cur=null,seq=0;
function close(){if(menu){menu.remove();menu=null}cur=null}
function isTarget(el){return el&&el.tagName==='TEXTAREA'&&(el.id==='np'||/^(commentbody|replybody)-/.test(el.id))}
function esc2(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
document.addEventListener('input',function(e){
 var el=e.target;if(!isTarget(el))return;
 var pos=el.selectionStart,before=el.value.slice(0,pos);var m=/(^|\s)@([^\s@]{0,30}(?:\s[^\s@]{1,30})?)$/.exec(before);
 if(!m){close();return}
 var q=m[2];clearTimeout(tmr);var my=++seq;
 tmr=setTimeout(async function(){
  if(typeof sb==='undefined')return;
  var qq=sb.from('profiles').select('id,name,headline,avatar_path,photo_frame,verified,kind').limit(6);
  if(q)qq=qq.ilike('name','%'+q.replace(/[%_,()]/g,'')+'%');else qq=qq.order('created_at',{ascending:false});
  var r=await qq;if(my!==seq)return;var rows=(r.data||[]).filter(function(p){return !(typeof me!=='undefined'&&me&&p.id===me.id)});
  if(!rows.length){close();return}
  close();menu=document.createElement('div');menu.id='rvmenu';cur={el:el,start:pos-q.length-1,end:pos};
  menu.innerHTML=rows.map(function(p,i){return '<button type="button" data-i="'+i+'"><span class="av">'+(typeof avatar==='function'?avatar(p):'')+'</span><span><b>'+esc2(p.name)+'</b><small>'+esc2(p.headline||(p.kind==='company'?'شركة':''))+'</small></span></button>'}).join('');
  document.body.appendChild(menu);
  var rc=el.getBoundingClientRect(),w=Math.min(rc.width,360,window.innerWidth-16);menu.style.width=w+'px';menu.style.left=Math.max(8,Math.min(window.innerWidth-w-8,rc.left))+'px';
  var h=menu.offsetHeight,top=rc.bottom+4;if(top+h>window.innerHeight-8)top=Math.max(8,rc.top-h-4);menu.style.top=top+'px';
  menu.onmousedown=function(ev){ev.preventDefault()};
  menu.onclick=function(ev){var b=ev.target.closest('button[data-i]');if(!b)return;var p=rows[+b.dataset.i];var nm=String(p.name||'').replace(/[|\]\[]/g,'').trim();var c=cur;if(!c)return;var v=c.el.value;c.el.value=v.slice(0,c.start)+'@'+nm+' '+v.slice(c.end);var np=c.start+nm.length+2;c.el.focus();try{c.el.setSelectionRange(np,np)}catch(x){}window.__rvMen.push({name:nm,id:p.id});close()};
 },180);
},true);
document.addEventListener('click',function(e){if(menu&&!menu.contains(e.target))close()},true);
document.addEventListener('keydown',function(e){if(e.key==='Escape')close()},true);
function toTok(body){if(!body||body.indexOf('@')<0)return body;var list=window.__rvMen.slice().sort(function(a,b){return b.name.length-a.name.length});var out=body;list.forEach(function(m){var re=new RegExp('@'+m.name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![\\w\\u0600-\\u06FF])','g');out=out.replace(re,'@['+m.name+'|'+m.id+']')});return out}
function wrapFrom(){if(typeof sb==='undefined'||sb.__rvMenWrapped)return;sb.__rvMenWrapped=1;var of=sb.from.bind(sb);sb.from=function(t){var q=of(t);if(t==='posts'||t==='comments'){var ins=q.insert.bind(q),upd=q.update.bind(q);q.insert=function(row){if(row&&!Array.isArray(row)&&typeof row.body==='string')row.body=toTok(row.body);return ins.apply(null,arguments)};q.update=function(row){if(row&&typeof row.body==='string')row.body=toTok(row.body);return upd.apply(null,arguments)}}return q}}
wrapFrom();
var RE=/@\[([^|\]]*)\|([0-9a-fA-F-]{36})\]/g;
function sweep(){var root=document.getElementById('app')||document.body;if(!root||root.textContent.indexOf('@[')<0)return;
 var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),nodes=[],n;while(n=w.nextNode()){if(n.nodeValue.indexOf('@[')>=0&&!(n.parentNode&&/^(TEXTAREA|SCRIPT|STYLE)$/.test(n.parentNode.tagName)))nodes.push(n)}
 nodes.forEach(function(n){var s=n.nodeValue,frag=document.createDocumentFragment(),last=0,m;RE.lastIndex=0;while(m=RE.exec(s)){if(m.index>last)frag.appendChild(document.createTextNode(s.slice(last,m.index)));var a=document.createElement('a');a.className='rvmen';a.href='?profile='+m[2];a.dataset.id=m[2];a.textContent='@'+m[1];frag.appendChild(a);last=m.index+m[0].length}if(last<s.length)frag.appendChild(document.createTextNode(s.slice(last)));n.parentNode.replaceChild(frag,n)})}
var pend=0;new MutationObserver(function(){if(pend)return;pend=1;setTimeout(function(){pend=0;sweep();alertsFix()},120)}).observe(document.body,{childList:true,subtree:true});
function alertsFix(){document.querySelectorAll('.alertcopy>span:not(.alertbody)').forEach(function(s){if(s.textContent==='New mention')s.textContent='ذكرك في منشور'})}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a.rvmen');if(!a)return;e.preventDefault();e.stopPropagation();if(typeof openUser==='function')openUser(a.dataset.id)},true);
sweep();
})();

/* v270 show email in About (optional, user-controlled) */
(function(){
var cache={};
function ar(){return typeof lang!=='undefined'&&lang==='ar'}
var css=document.createElement('style');css.textContent='.rvem{margin-top:6px;font-size:14px}.rvem a{color:#a78bfa}.rvemset{margin:12px 0;padding:12px;border:1px solid #3a3270;border-radius:12px;background:#17133a}.rvemset label{display:flex;align-items:center;gap:8px;font-weight:600}.rvemset input[type=email]{width:100%;box-sizing:border-box;margin-top:8px}.rvemset small{display:block;margin-top:6px;color:#9a95c8}';document.head.appendChild(css);
async function inject(){
 if(typeof sb==='undefined'||typeof me==='undefined'||!me)return;
 var card=document.querySelector('#app .card.profiledata');
 if(card&&!card.querySelector('.rvem')){
  var uid=(typeof page!=='undefined'&&page==='user'&&typeof viewId!=='undefined'&&viewId)?viewId:me.id;
  card.dataset.em='1';var d=document.createElement('div');d.className='rvem';d.style.display='none';card.appendChild(d);
  if(cache[uid]===undefined){var r=await sb.rpc('get_contact',{uid:uid});cache[uid]=r.data||null}
  if(cache[uid]&&d.isConnected){d.style.display='';d.innerHTML='✉ ';var a=document.createElement('a');a.href='mailto:'+cache[uid];a.textContent=cache[uid];d.appendChild(a)}
 }
 var pa=document.getElementById('pa');
 if(pa&&!document.getElementById('rvemset')){
  var box=document.createElement('div');box.id='rvemset';box.className='rvemset';
  box.innerHTML='<label><input type="checkbox" id="rvemck"><span>'+(ar()?'إظهار إيميل التواصل في نبذة عنّي':'Show a contact email in my About')+'</span></label><input type="email" id="rvemin" dir="ltr" placeholder="name@example.com"><small id="rvemst">'+(ar()?'اختياري. الناس بيشوفوه في صفحتك فقط لو فعّلت الخيار.':'Optional. People only see it if this is on.')+'</small>';
  pa.insertAdjacentElement('afterend',box);
  var ck=box.querySelector('#rvemck'),inp=box.querySelector('#rvemin'),st=box.querySelector('#rvemst');
  var c=await sb.rpc('my_contact');var row=c.data&&c.data[0]||{};ck.checked=!!row.show_email;inp.value=row.contact_email||me.email||'';
  var save=async function(){st.textContent='...';var x=await sb.rpc('set_contact',{show:ck.checked,mail:inp.value});if(x.error){st.textContent=x.error.message;if(ck.checked&&/email/i.test(x.error.message))ck.checked=false;return}delete cache[me.id];st.textContent=ar()?'تم الحفظ':'Saved'};
  ck.onchange=save;inp.onchange=function(){if(ck.checked)save()};
 }
}
var p=0;new MutationObserver(function(){if(p)return;p=1;setTimeout(function(){p=0;inject()},150)}).observe(document.body,{childList:true,subtree:true});
inject();
})();

/* v271 hashtags: #tag in post text becomes a link that opens the Posts search */
(function(){
var css=document.createElement('style');css.textContent='a.rvtag{color:#a78bfa;font-weight:600;text-decoration:none}';document.head.appendChild(css);
var RE=/(^|[\s(])#([A-Za-z0-9_\u0600-\u06FF]{2,40})/g;
function sweep(){
 var root=document.getElementById('app');if(!root||root.textContent.indexOf('#')<0)return;
 var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),nodes=[],n;
 while(n=w.nextNode()){if(n.nodeValue.indexOf('#')<0)continue;var pe=n.parentNode;if(!pe||!pe.closest)continue;if(pe.closest('a,button,textarea,input,script,style,h1,h2,h3,h4,select,[contenteditable]'))continue;if(pe.tagName!=='P'&&!pe.closest('p'))continue;RE.lastIndex=0;if(RE.test(n.nodeValue))nodes.push(n)}
 nodes.forEach(function(n){var s=n.nodeValue,frag=document.createDocumentFragment(),last=0,m;RE.lastIndex=0;
  while(m=RE.exec(s)){var st=m.index+m[1].length;if(st>last)frag.appendChild(document.createTextNode(s.slice(last,st)));var a=document.createElement('a');a.className='rvtag';a.href='#';a.dataset.tag=m[2];a.textContent='#'+m[2];frag.appendChild(a);last=st+1+m[2].length}
  if(last<s.length)frag.appendChild(document.createTextNode(s.slice(last)));n.parentNode.replaceChild(frag,n)})}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a.rvtag');if(!a)return;e.preventDefault();e.stopPropagation();
 if(typeof gs==='undefined'||typeof search!=='function')return;
 try{document.querySelectorAll('dialog[open]').forEach(function(d){try{d.close()}catch(x){}})}catch(x){}
 gs.q='#'+a.dataset.tag;gs.tab='posts';search();if(typeof gDebounce==='function')gDebounce();window.scrollTo(0,0)},true);
var p=0;new MutationObserver(function(){if(p)return;p=1;setTimeout(function(){p=0;sweep()},150)}).observe(document.body,{childList:true,subtree:true});
sweep();
})();

/* v272 admin accounts: Suspended / Warned tabs */
(function(){
var AR=function(){return typeof lang!=='undefined'&&lang==='ar'};var FMT=function(d){try{return new Date(d).toLocaleString('en-US',{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit',hour12:true})}catch(e){return d}};
var orig=window.rvAcctReview;if(!orig)return;
window.rvAcctReview=function(){
 orig.apply(this,arguments);
 var ar=AR(),app=document.getElementById('app'),card=app&&app.querySelector('.card');if(!card)return;
 var bar=document.createElement('div');bar.style.cssText='display:flex;gap:8px;margin:10px 0;flex-wrap:wrap';
 var T=[['s',ar?'بحث':'Search'],['suspended',ar?'الموقوفة':'Suspended'],['warned',ar?'المحذَّرة':'Warned']];
 bar.innerHTML=T.map(function(t,i){return '<button class="btn'+(i?' o':'')+'" data-m="'+t[0]+'">'+t[1]+'</button>'}).join('');
 card.parentNode.insertBefore(bar,card);
 var inp=document.getElementById('acrq'),res=document.getElementById('acrres'),hint=card.querySelector('p.muted');
 function setOn(m){bar.querySelectorAll('button').forEach(function(b){var on=b.dataset.m===m;b.classList.toggle('o',!on)})}
 setOn('s');
 bar.addEventListener('click',async function(e){var b=e.target.closest('button');if(!b)return;var m=b.dataset.m;setOn(m);
  if(m==='s'){inp.style.display='';hint.style.display='';res.innerHTML='<p class="muted">'+(ar?'اكتب اسم الحساب للبحث.':'Type an account name to search.')+'</p>';return}
  inp.style.display='none';hint.style.display='none';res.innerHTML='<p class="muted">...</p>';
  var r=await sb.rpc('admin_list_accounts',{p_mode:m});
  if(r.error){res.innerHTML='<p class="muted">'+esc(/not_allowed/i.test(r.error.message)?(ar?'غير مسموح. هذه الميزة لحساب المالك فقط.':'Not allowed. Owner account only.'):r.error.message)+'</p>';return}
  var L=r.data||[];
  res.innerHTML=L.map(function(p){var d=p.at?FMT(p.at):'';var extra=m==='warned'?((p.n>1?(ar?p.n+' تحذيرات · ':p.n+' warnings · '):'')+d+(p.detail?' · '+esc(p.detail):'')):d;
   return '<div class="srow" data-open="'+p.id+'"><span class="av">'+avatar(p)+'</span><span class="st"><b>'+esc(p.name||'')+(p.verified?badge(true,p.id):'')+'</b><span class="muted">'+(p.suspended?(ar?'موقوف · ':'Suspended · '):'')+extra+'</span></span></div>'}).join('')||'<p class="muted">'+(m==='warned'?(ar?'لا توجد تحذيرات.':'No warnings yet.'):(ar?'لا توجد حسابات موقوفة.':'No suspended accounts.'))+'</p>'});
};
})();


/* v274 suspended screen redesign + suspend reason + review request (appeal) */
(function(){
var AR=function(){return typeof lang!=='undefined'&&lang==='ar'};
var IDB='id-verification';
var css=document.createElement('style');css.textContent='#rvsusp{position:fixed;inset:0;z-index:99999;background:radial-gradient(circle at 50% 0,#2a1b66 0,#0f0c1d 55%);color:#eee9ff;overflow:auto;padding:22px 16px 40px;display:flex;justify-content:center;align-items:flex-start}#rvsusp .sbox{width:100%;max-width:420px;margin-top:4vh}#rvsusp .slogo{display:flex;align-items:center;justify-content:center;gap:8px;font-weight:800;font-size:20px;margin-bottom:18px}#rvsusp .slogo img{width:34px;height:34px;border-radius:9px}#rvsusp .scard{background:#1d1a30;border:1px solid #352f5c;border-radius:16px;padding:22px 18px;text-align:center}#rvsusp .sico{width:64px;height:64px;border-radius:50%;background:#3b1d5e;color:#ff9aa8;display:flex;align-items:center;justify-content:center;margin:0 auto 12px}#rvsusp h2{margin:6px 0 8px;font-size:22px}#rvsusp p{line-height:1.8;color:#c9c1e6;margin:6px 0}#rvsusp .sreason{background:#26203f;border:1px solid #4a3f7d;border-radius:12px;padding:10px 12px;margin:12px 0;text-align:start}#rvsusp .sreason small{color:#a99fd6;display:block;margin-bottom:4px}#rvsusp .sst{border-radius:12px;padding:10px 12px;margin:12px 0;font-weight:700}#rvsusp .sst.p{background:#3a3210;color:#ffd666}#rvsusp .sst.r{background:#3d1620;color:#ff9aa8}#rvsusp label{display:block;text-align:start;margin:10px 0 4px;color:#c9c1e6;font-size:14px}#rvsusp input[type=text],#rvsusp textarea{width:100%;box-sizing:border-box}#rvsusp .btn{width:100%;margin-top:10px}#rvsusp .sm{min-height:20px;margin-top:8px;font-size:14px;color:#ffb3bd}';document.head.appendChild(css);
var ICO='<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/></svg>';
async function upl(f,tag,uid){if(!f)throw Error('missing');if(['image/jpeg','image/png','image/webp'].indexOf(f.type)<0)throw Error(AR()?'الصيغ المسموحة JPG أو PNG أو WebP.':'JPG, PNG or WebP only.');if(f.size>3*1024*1024)throw Error(AR()?'الحد الأقصى 3 ميجا لكل صورة.':'Maximum 3 MB per image.');var ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[f.type],path=uid+'/'+tag+'-'+crypto.randomUUID()+'.'+ext;var r=await sb.storage.from(IDB).upload(path,f,{contentType:f.type,upsert:false});if(r.error)throw r.error;return path}
window.rvSuspScreen=async function(){
 if(document.getElementById('rvsusp'))return;
 var ar=AR(),ss=await sb.auth.getSession(),uid=ss.data.session.user.id;
 var o=document.createElement('div');o.id='rvsusp';o.style.direction=ar?'rtl':'ltr';o.innerHTML='<div class="sbox"></div>';document.body.appendChild(o);
 async function draw(){
  var r=await sb.rpc('my_suspension'),d=r.data||{};if(d.suspended===false){location.reload();return}
  var q=d.req,box=o.querySelector('.sbox');
  var st='';if(q&&q.status==='pending')st='<div class="sst p">'+(ar?'طلبك قيد المراجعة. ستتم المراجعة خلال 48 ساعة.':'Your request is under review. It will be reviewed within 48 hours.')+'</div>';
  else if(q&&q.status==='rejected')st='<div class="sst r">'+(ar?'تم رفض طلبك السابق. يمكنك التقديم من جديد.':'Your previous request was not approved. You can apply again.')+'</div>';
  var canApply=!(q&&q.status==='pending');
  box.innerHTML='<div class="slogo"><img src="favicon.svg" alt=""><span>Recrova Talent</span></div><div class="scard"><div class="sico">'+ICO+'</div><h2>'+(ar?'حسابك موقوف':'Your account is suspended')+'</h2><p>'+(ar?'تم إيقاف حسابك مؤقتاً من إدارة Recrova Talent. بياناتك محفوظة ولم تُحذف.':'Your account was suspended by the Recrova Talent admins. Your data is kept and was not deleted.')+'</p>'+(d.reason?'<div class="sreason"><small>'+(ar?'سبب الإيقاف':'Reason')+'</small><div>'+esc(d.reason)+'</div></div>':'')+st+(canApply?'<button class="btn" id="rvsreq">'+(ar?'طلب مراجعة الحساب':'Request a review')+'</button>':'')+'<div id="rvsform"></div><button class="btn o" id="rvsout">'+(ar?'تسجيل الخروج':'Sign out')+'</button></div>';
  box.querySelector('#rvsout').onclick=async function(){try{await sb.auth.signOut()}catch(e){}location.reload()};
  var rq=box.querySelector('#rvsreq');if(rq)rq.onclick=function(){rq.style.display='none';form(box.querySelector('#rvsform'))};
 }
 function form(f){
  f.innerHTML='<p style="margin-top:14px">'+(ar?'اكتب اسمك كما في الهوية وارفع صورة الوجه الأمامي والخلفي. الصور تُحفظ في مساحة خاصة يراها مالك المنصة فقط وتُحذف بعد المراجعة.':'Enter your name as on your ID and upload the front and back. Images are private, only the platform owner can open them, and they are deleted after the review.')+'</p><label>'+(ar?'الاسم كما في الهوية':'Name on ID')+'</label><input type="text" id="rvsn" maxlength="120" autocomplete="name"><label>'+(ar?'الهوية (الأمام)':'ID front')+'</label><input type="file" id="rvsf" accept="image/jpeg,image/png,image/webp"><label>'+(ar?'الهوية (الخلف)':'ID back')+'</label><input type="file" id="rvsb" accept="image/jpeg,image/png,image/webp"><label>'+(ar?'ملاحظة (اختياري)':'Note (optional)')+'</label><textarea id="rvsnote" rows="3" maxlength="500"></textarea><button class="btn" id="rvssend">'+(ar?'إرسال الطلب':'Submit request')+'</button><div class="sm" id="rvsm" role="status"></div>';
  f.querySelector('#rvssend').onclick=async function(){
   var m=f.querySelector('#rvsm'),nm=f.querySelector('#rvsn').value.trim(),f1=f.querySelector('#rvsf').files[0],f2=f.querySelector('#rvsb').files[0],note=f.querySelector('#rvsnote').value.trim();
   if(nm.length<3||!f1||!f2){m.textContent=ar?'اكتب الاسم وارفع الصورتين.':'Enter your name and choose both images.';return}
   var bt=this;bt.disabled=true;m.style.color='#c9c1e6';m.textContent=ar?'جارٍ الرفع...':'Uploading...';var p1,p2;
   try{p1=await upl(f1,'front',uid);p2=await upl(f2,'back',uid);var r=await sb.from('appeal_requests').insert({user_id:uid,full_name:nm,note:note||null,id_front:p1,id_back:p2});if(r.error)throw r.error}
   catch(e){try{await sb.storage.from(IDB).remove([p1,p2].filter(Boolean))}catch(x){}bt.disabled=false;m.style.color='#ffb3bd';m.textContent=(e&&e.code==='23505')?(ar?'لديك طلب قيد المراجعة بالفعل.':'You already have a request under review.'):(e.message||'Error');return}
   draw()};
 }
 draw();setInterval(function(){draw()},60000);
};
/* admin: reason field next to Suspend button */
var orn=window.rvAcctRender;
if(orn)window.rvAcctRender=function(id,d){orn.apply(this,arguments);try{var ar=AR(),b=document.querySelector('#acrview button[data-act=suspend][data-v="1"]');if(b&&!document.getElementById('acrsreason')){var i=document.createElement('input');i.id='acrsreason';i.maxLength=300;i.placeholder=ar?'سبب الإيقاف (يراه المستخدم)':'Suspend reason (shown to the user)';i.style.cssText='width:100%;margin-top:8px';b.parentNode.insertAdjacentElement('afterend',i)}
 var p=(d&&d.profile)||{};if(p.suspended){var al=(d.actions||[]).filter(function(x){return x.action==='suspended'})[0];if(al&&al.detail){var s=document.querySelector('#acrview .card div[style*="ff8080"]');if(s)s.insertAdjacentHTML('afterend','<div class="muted">'+(ar?'السبب: ':'Reason: ')+esc(al.detail)+'</div>')}}}catch(e){}};
/* admin: appeals inside the verification requests page */
var ov=window.verifyAdmin;
if(ov)window.verifyAdmin=async function(){
 await ov.apply(this,arguments);
 try{var ar=AR(),app=document.getElementById('app');if(!app||!window.__adm)return;
  var r=await sb.from('appeal_requests').select('*').eq('status','pending').order('created_at');var rows=r.data||[];window._ap=rows;
  var ids=rows.map(function(x){return x.user_id}),pm={};if(ids.length){var pr=await sb.from('profiles').select('id,name,headline,avatar_path,verified').in('id',ids);(pr.data||[]).forEach(function(x){pm[x.id]=x})}
  var out='';for(var i=0;i<rows.length;i++){var x=rows[i],p=pm[x.user_id]||{},u1=x.id_front?(await sb.storage.from(IDB).createSignedUrl(x.id_front,600)).data:null,u2=x.id_back?(await sb.storage.from(IDB).createSignedUrl(x.id_back,600)).data:null;
   out+='<div class="vrrow"><div class="aphead"><span class="av">'+avatar(p)+'</span><div class="apid"><b>'+esc(p.name||'')+'</b><div class="muted">'+(ar?'الاسم في الهوية: ':'Name on ID: ')+'<b>'+esc(x.full_name)+'</b></div><div class="muted">'+new Date(x.created_at).toLocaleString()+'</div></div></div>'+(x.note?'<div style="margin-top:8px">'+esc(x.note)+'</div>':'')+'<div class="vrimgs" style="margin-top:10px">'+(u1?'<img src="'+u1.signedUrl+'" alt="front" onclick="window.open(this.src)">':'')+(u2?'<img src="'+u2.signedUrl+'" alt="back" onclick="window.open(this.src)">':'')+'</div><div class="vrbtns"><button class="btn" onclick="reviewAppeal(\''+x.id+'\',true)">'+(ar?'قبول واستعادة الحساب':'Approve and restore')+'</button><button class="btn o" onclick="reviewAppeal(\''+x.id+'\',false)">'+(ar?'رفض':'Reject')+'</button></div></div>'}
  var c=document.createElement('div');c.className='card';c.id='appealcard';c.innerHTML='<h2>'+(ar?'طلبات مراجعة الحسابات الموقوفة':'Suspended account review requests')+' ('+rows.length+')</h2>'+(out||'<p class="muted">'+(ar?'لا توجد طلبات.':'No pending requests.')+'</p>');
  var old=document.getElementById('appealcard');if(old)old.remove();app.appendChild(c)}catch(e){}};
window.reviewAppeal=async function(id,ok){
 var ar=AR();if(!await rvConfirm(ok?(ar?'قبول الطلب واستعادة هذا الحساب؟':'Approve and restore this account?'):(ar?'رفض هذا الطلب؟':'Reject this request?')))return;
 var row=(window._ap||[]).find(function(x){return x.id===id});var r=await sb.rpc('review_appeal',{req:id,approve:ok});if(r.error){alert(r.error.message);return}
 if(row){try{await sb.storage.from(IDB).remove([row.id_front,row.id_back].filter(Boolean));await sb.from('appeal_requests').update({id_front:null,id_back:null}).eq('id',id)}catch(e){}}
 verifyAdmin()};
})();

/* v275 instant paint: own Profile and Notifications show the last seen version at once, then refresh with fresh data */
;(function(){
var C={},MAX=30*60*1000;
function wrapFn(name){
 var o=window[name];if(typeof o!=='function'||o.rv275)return;
 var f=async function(){
  var a=document.getElementById('app'),edit=arguments[0]===true,mine=(typeof me!=='undefined'&&me)?me.id:null;
  try{var k=C[name];if(a&&!edit&&mine&&k&&k.uid===mine&&Date.now()-k.t<MAX&&!document.getElementById('rvsusp')){a.innerHTML=k.h;window.scrollTo(0,0)}}catch(e){}
  var r=await o.apply(this,arguments);
  try{setTimeout(function(){try{var b=document.getElementById('app');if(!edit&&mine&&b&&page===(name==='alerts'?'alerts':'profile')){var h=b.innerHTML,tx=b.textContent||'';if(h.length>300&&tx.indexOf('Loading')<0&&tx.indexOf('جارٍ')<0&&!b.querySelector('#pa,textarea'))C[name]={h:h,t:Date.now(),uid:mine}}}catch(e){}},700)}catch(e){}
  return r};
 f.rv275=1;window[name]=f;
}
wrapFn('profile');wrapFn('alerts');
try{window.addEventListener('rv-drop',function(){C={}})}catch(e){}
})();

/* v280 hashtags: "#" suggestion dropdown in the composer + hashtag header on the tag search page */
(function(){
var AR=function(){return typeof lang!=='undefined'&&lang==='ar'};
var css=document.createElement('style');css.textContent='#rvtagdd{position:fixed;z-index:9000;background:#1c1a30;border:1px solid #352f5c;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.45);padding:4px;max-height:240px;overflow:auto;min-width:180px}#rvtagdd button{display:flex;justify-content:space-between;gap:16px;width:100%;background:none;border:0;color:inherit;padding:10px 12px;border-radius:8px;font:inherit;cursor:pointer;text-align:start}#rvtagdd button:hover,#rvtagdd button:active{background:rgba(124,58,237,.25)}#rvtagdd small{opacity:.6}#rvtaghd h2{margin:0;color:#a78bfa}#rvtaghd p{margin:4px 0 0}';document.head.appendChild(css);
var cache=null,cacheAt=0,loading=null;
function tags(){if(cache&&Date.now()-cacheAt<300000)return Promise.resolve(cache);if(loading)return loading;
 loading=sb.from('posts').select('body').is('archived_at',null).ilike('body','%#%').order('created_at',{ascending:false}).limit(300).then(function(r){var c={},RE=/(^|[\s(])#([A-Za-z0-9_\u0600-\u06FF]{2,40})/g;(r.data||[]).forEach(function(p){var m,seen={};RE.lastIndex=0;while(m=RE.exec(p.body||'')){var k=m[2],l=k.toLowerCase();if(seen[l])continue;seen[l]=1;if(!c[l])c[l]={t:k,n:0};c[l].n++}});cache=Object.keys(c).map(function(k){return c[k]}).sort(function(a,b){return b.n-a.n});cacheAt=Date.now();loading=null;return cache}).catch(function(){loading=null;return[]});return loading}
var dd=null,cur=null;
function hide(){if(dd){dd.remove();dd=null}cur=null}
function tokenOf(ta){var v=ta.value,p=ta.selectionStart==null?v.length:ta.selectionStart,m=/(^|\s)#([A-Za-z0-9_\u0600-\u06FF]{0,40})$/.exec(v.slice(0,p));if(!m)return null;return{q:m[2],start:p-m[2].length-1,end:p}}
async function show(ta){var tk=tokenOf(ta);if(!tk){hide();return}
 var list=await tags();tk=tokenOf(ta);if(!tk){hide();return}
 var q=tk.q.toLowerCase(),items=list.filter(function(x){return x.t.toLowerCase().indexOf(q)===0&&x.t.toLowerCase()!==q}).slice(0,6);
 if(!items.length){hide();return}
 if(!dd){dd=document.createElement('div');dd.id='rvtagdd';document.body.appendChild(dd)}
 cur={ta:ta,tk:tk};var ar=AR();
 dd.innerHTML=items.map(function(x){return '<button type="button" data-t="'+x.t.replace(/"/g,'')+'"><b dir="ltr">#'+x.t.replace(/</g,'&lt;')+'</b><small>'+x.n+(ar?' منشور':' posts')+'</small></button>'}).join('');
 dd.dir=ar?'rtl':'ltr';
 var r=ta.getBoundingClientRect(),w=Math.min(r.width,320);dd.style.width=w+'px';dd.style.top=Math.min(r.bottom+4,window.innerHeight-250)+'px';
 if(ar){dd.style.right=Math.max(8,window.innerWidth-r.right)+'px';dd.style.left='auto'}else{dd.style.left=Math.max(8,r.left)+'px';dd.style.right='auto'}}
document.addEventListener('input',function(e){var ta=e.target;if(ta&&ta.id==='np')show(ta)},true);
document.addEventListener('click',function(e){if(!dd)return;var b=e.target.closest&&e.target.closest('#rvtagdd button');if(b&&cur){e.preventDefault();var ta=cur.ta,tk=cur.tk,v=ta.value;ta.value=v.slice(0,tk.start)+'#'+b.dataset.t+' '+v.slice(tk.end);var pos=tk.start+b.dataset.t.length+2;ta.focus();try{ta.setSelectionRange(pos,pos)}catch(x){}hide();return}
 if(!e.target.closest||!e.target.closest('#rvtagdd'))hide()},true);
document.addEventListener('keydown',function(e){if(e.key==='Escape')hide()},true);
window.addEventListener('scroll',function(){if(dd&&cur)hide()},{passive:true});
/* hashtag header above the results */
var origRS=window.runSearch;
if(typeof origRS==='function'){window.runSearch=async function(){var r=await origRS.apply(this,arguments);try{
 var g=window.gs,box=document.getElementById('gres');if(!box)return r;var old=document.getElementById('rvtaghd');var q=(g&&g.q||'').trim();
 if(g&&g.tab==='posts'&&/^#[A-Za-z0-9_\u0600-\u06FF]{2,40}$/.test(q)){var n=box.querySelectorAll('.card').length,ar=AR();
  var h=old||document.createElement('div');h.id='rvtaghd';h.className='card';h.innerHTML='<h2 dir="ltr" style="text-align:start">'+q.replace(/</g,'&lt;')+'</h2><p class="muted">'+(ar?('المنشورات التي تحتوي على هذا الوسم'+(n?': '+n:'')):('Posts with this hashtag'+(n?': '+n:'')))+'</p>';
  if(!old)box.parentNode.insertBefore(h,box)}else if(old)old.remove()}catch(e){}return r};
 try{runSearch=window.runSearch}catch(e){}}
})();

/* v283 owner analytics drill-down: tap a stat card or a day bar to see the list behind it */
(function(){
var AR=function(){return typeof lang!=='undefined'&&lang==='ar'};
var FM=function(d){try{return new Date(d).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit',hour12:true})}catch(e){return d}};
var E=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var KEYS={0:'users',1:'companies',2:'verified',4:'posts',6:'jobs'};
function box(){var b=document.getElementById('andrill');if(!b){var a=document.getElementById('anbody');if(!a)return null;b=document.createElement('div');b.id='andrill';b.style.marginTop='12px';a.appendChild(b)}return b}
async function load(kind,from,to){
 var q;
 if(kind==='users'||kind==='companies'||kind==='verified'||kind==='signups'){q=sb.from('profiles').select('id,name,kind,headline,verified,created_at').order('created_at',{ascending:false}).limit(30);
  if(kind==='companies')q=q.eq('kind','company');if(kind==='verified')q=q.eq('verified',true)}
 else if(kind==='posts'){q=sb.from('posts').select('id,body,author_id,created_at').order('created_at',{ascending:false}).limit(30)}
 else if(kind==='jobs'){q=sb.from('jobs').select('id,title,company_name,created_at').order('created_at',{ascending:false}).limit(30)}
 else return {rows:[],none:1};
 if(from)q=q.gte('created_at',from);if(to)q=q.lt('created_at',to);
 var r=await q;return {rows:r.data||[],err:r.error}}
function row(kind,x){
 if(kind==='posts')return '<div style="border-top:1px solid rgba(124,58,237,.2);padding:8px 0"><div>'+E((x.body||'').slice(0,100)||'🖼')+'</div><div class="muted" style="font-size:12px">'+FM(x.created_at)+'</div></div>';
 if(kind==='jobs')return '<div style="border-top:1px solid rgba(124,58,237,.2);padding:8px 0"><b>'+E(x.title)+'</b><div class="muted" style="font-size:12px">'+E(x.company_name||'')+' · '+FM(x.created_at)+'</div></div>';
 return '<div style="border-top:1px solid rgba(124,58,237,.2);padding:8px 0;cursor:pointer" onclick="openUser(\''+E(x.id)+'\')"><b>'+E(x.name||'')+'</b>'+badge(x.verified,x.id)+'<div class="muted" style="font-size:12px">'+E(x.headline||(x.kind==='company'?(AR()?'شركة':'Company'):''))+' · '+FM(x.created_at)+'</div></div>'}
async function show(kind,title,from,to){
 var b=box();if(!b)return;var ar=AR();b.innerHTML='<h3 style="margin:0 0 6px">'+E(title)+'</h3><p class="muted">...</p>';
 var r=await load(kind,from,to);
 if(r.none){b.innerHTML='<h3 style="margin:0 0 6px">'+E(title)+'</h3><p class="muted">'+(ar?'العدد فقط، بدون تفاصيل.':'Count only, no details.')+'</p>';return}
 if(r.err){b.innerHTML='<p class="muted">'+E(r.err.message)+'</p>';return}
 b.innerHTML='<h3 style="margin:0 0 2px">'+E(title)+'</h3><div class="muted" style="font-size:12px;margin-bottom:4px">'+(ar?'الأحدث أولاً (حتى ٣٠)':'Newest first (up to 30)')+'</div>'+(r.rows.length?r.rows.map(function(x){return row(kind,x)}).join(''):'<p class="muted">'+(ar?'لا يوجد':'None')+'</p>');
 b.scrollIntoView({behavior:'smooth',block:'nearest'})}
function wireCards(){
 var el=document.getElementById('anbody');if(!el||el.dataset.dd)return;var grid=el.querySelector('div[style*="grid-template-columns"]');if(!grid)return;el.dataset.dd=1;var ar=AR();
 [].forEach.call(grid.children,function(c,i){if(!KEYS[i])return;c.style.cursor='pointer';var lb=c.querySelector('.muted');c.addEventListener('click',function(){show(KEYS[i],lb?lb.textContent:'',null,null)})})}
var oa=window.rvAnalytics;
if(typeof oa==='function')window.rvAnalytics=async function(){var r=await oa.apply(this,arguments);try{wireCards()}catch(e){}return r};
var oc=window.rvAnChart;
if(typeof oc==='function')window.rvAnChart=function(){var r=oc.apply(this,arguments);try{
 var el=document.getElementById('anchart');if(!el)return r;var rows=(window.__anData||{}).series||[],m=window.__anMetric||'signups';
 if(m!=='signups'&&m!=='posts'&&m!=='jobs')return r;
 el.querySelectorAll('rect[data-i]').forEach(function(rc){rc.addEventListener('click',function(){var s=rows[+rc.getAttribute('data-i')];if(!s||!s[m])return;var from=s.d+'T00:00:00+02:00',to=new Date(new Date(from).getTime()+864e5).toISOString();show(m==='signups'?'signups':m,s.d,from,to)})})}catch(e){}return r};
})();

/* v295: light-mode colors for Messaging list + chat page */
(function(){
var st=document.createElement('style');st.id='rvmsglight';
var L='html:not([data-theme=dark]) ';
st.textContent=[
L+'.rvlisthd h2{color:#1f1747}',
L+'.rvchips button{border-color:#cfc6f0;color:#4b3f86}',
L+'.rvchips button.on{background:#7c3aed;border-color:#7c3aed;color:#fff}',
L+'.dmlist .dmsearch input{background:#fff;border-color:#d9d2f0;color:#1f1747}',
L+'.dmlist .dmsearch input::placeholder{color:#7a72a0}',
L+'.dmlist .dmthread{border-bottom-color:#ece8f8!important}',
L+'.dmlist .dmthread:active{background:#f1edff!important}',
L+'.dmthreadtext b{color:#1f1747}',
L+'.dmthreadtext small{color:#6b6290}',
L+'.dmthread.rvun .dmthreadtext small{color:#2b2160}',
L+'.rvtm,'+L+'.dmlist .rvmeta{color:#6b6290}',
L+'.dmthread.rvun .rvtm{color:#6d28d9}',
L+'.rvempty{color:#6b6290}.html-x{}',
L+'.rvempty h3{color:#1f1747}'
].join('\n');
document.head.appendChild(st);
})();

/* v297: open chat follows light mode; header taps do nothing; badge in list opens the chat */
(function(){
var st=document.createElement('style');st.id='rvchatlight';
var L='html:not([data-theme=dark]) body.rvthread ';
st.textContent=[
L+'.dmactive{background:#f6f5fb!important}',
L+'.rvhd{background:#fff;border-bottom-color:#e6e1f5}',
L+'.rvhd .rvback,'+L+'.rvhd .dmmore{color:#4b3f86!important}',
L+'.rvhd .rvback:active{background:#0000000f}',
L+'.rvhd .pl,'+L+'.rvhd .dmnm,'+L+'.rvhd .dmnm a{color:#1f1747!important}',
L+'.rvhd .muted,'+L+'.rvhd .dmhl,'+L+'.rvhd #presline{color:#6b6290!important}',
L+'.dmlog{background:#f6f5fb!important}',
L+'.dmlog .dmbubble{background:#fff!important;color:#1f1747!important;border:1px solid #e6e1f5}',
L+'.dmlog .dmentry.own .dmbubble{background:linear-gradient(135deg,#7c3aed,#5b21b6)!important;color:#fff!important;border-color:transparent}',
L+'.dmlog .dmbubble blockquote{background:#00000010;border-inline-start-color:#7c3aed}',
L+'.dmlog .dmtime{color:#7a72a0!important}',
L+'.dmlog .dmentry.own .dmtime{color:#e9e1ff!important}',
L+'.rvtk.seen{color:#2563eb}',L+'.dmlog .dmentry.own .rvtk.seen{color:#7dd3fc}',
L+'.rvday{background:#ece8f8;color:#6b6290!important}',
L+'.rvintro .rvin{color:#1f1747!important}',
L+'.rvintro .rvih{color:#6b6290!important}',
L+'.rvcwrap{background:#fff;border-top-color:#e6e1f5}',
L+'.rvbar textarea#mi{background:#f1edfb!important;border-color:#d9d2f0;color:#1f1747!important}',
L+'.rvbar textarea#mi::placeholder{color:#7a72a0}',
L+'.rvbar .rvib{color:#6d4bd8!important}.rvbar .rvib:active{background:#0000000f!important}',
L+'#dmreply:not(:empty){background:#efe9ff;color:#4b3f86}',
L+'#dmfilelabel:not(:empty){color:#6d4bd8}',
L+'.dmlog .rvrx{background:#fff;border-color:#e6e1f5;color:#1f1747}',
'html:not([data-theme=dark]) .rvmp{background:#fff;border-color:#d9d2f0;box-shadow:0 12px 36px #2a1a6a33}',
'html:not([data-theme=dark]) .rvmpa{border-top-color:#ece8f8}',
'html:not([data-theme=dark]) .rvmpa button{color:#1f1747}html:not([data-theme=dark]) .rvmpa button:active,html:not([data-theme=dark]) .rvmpe button:active{background:#0000000f}',
'html:not([data-theme=dark]) dialog.reactionpicker{background:#fff;color:#1f1747;border-color:#d9d2f0}',
'html:not([data-theme=dark]) .reactionpicker .reactiontitle{color:#4b3f86}',
'html:not([data-theme=dark]) .reactionpicker .reactionchoices button{background:#f1edfb}',
'@media(min-width:701px){html:not([data-theme=dark]) body.rvthread .dmactive{border-color:#e6e1f5!important;background:#fff}html:not([data-theme=dark]) body.rvthread .dmactive .l{border-inline-end-color:#e6e1f5}html:not([data-theme=dark]) body.rvchat .dm.dmlist{border-color:#e6e1f5!important}}'
].join('\n');
document.head.appendChild(st);
document.addEventListener('click',function(e){var t=e.target;if(!t||!t.closest)return;
 if(t.closest('.rvhd .dmcompact')&&!t.closest('.dmmore')){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();return}
 var vi=t.closest('.verifiedicon');if(!vi)return;
 var row=vi.closest('.dmthread');if(row){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();row.click();return}
 if(document.body.classList.contains('rvthread')&&vi.closest('.dmactive')){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation()}
},true);
})();

/* v302: chat input never hides behind iOS autofill/accessory bar or keyboard */
;(function(){
function fix(t){if(!t||t.__rvf)return;t.__rvf=1;
 t.setAttribute('autocomplete','one-time-code');t.setAttribute('autocorrect','off');t.setAttribute('autocapitalize','off');t.setAttribute('spellcheck','false');
 t.setAttribute('enterkeyhint','send');t.setAttribute('inputmode','text');t.setAttribute('data-lpignore','true');t.setAttribute('data-1p-ignore','true');t.setAttribute('data-form-type','other');t.removeAttribute('name');
 var up=function(){var v=window.visualViewport,box=t.closest('.rvcwrap,.dmcomposer,form,.dm')||t;
  var go=function(){try{if(document.documentElement.classList.contains('rvlock'))return;var r=t.getBoundingClientRect(),vh=v?v.height:innerHeight,top=v?v.offsetTop:0,pad=64;
   if(r.bottom>top+vh-pad){window.scrollBy(0,r.bottom-(top+vh-pad))}}catch(e){}};
  go();setTimeout(go,150);setTimeout(go,400);setTimeout(go,800)};
 t.addEventListener('focus',up);t.addEventListener('input',function(){if(document.activeElement===t)up()});
 if(window.visualViewport)visualViewport.addEventListener('resize',function(){if(document.activeElement===t)up()});
}
document.addEventListener('focusin',function(e){if(e.target&&e.target.id==='mi')fix(e.target)},true);fix(document.getElementById('mi'));
})();

/* v303: smooth send animation for chat bubbles (transform/opacity only) */
;(function(){
var st=document.createElement('style');st.id='rvsendanim';
st.textContent='@keyframes rvIn{0%{opacity:0;transform:translateY(10px)}100%{opacity:1;transform:none}}@keyframes rvTick{0%{opacity:0;transform:scale(.4)}70%{transform:scale(1.25)}100%{opacity:1;transform:scale(1)}}.dmentry.rvnew .dmbubble{animation:rvIn .16s ease-out both;transform-origin:100% 100%;will-change:transform,opacity}[dir=rtl] .dmentry.rvnew .dmbubble{transform-origin:0 100%}.dmentry.rvtkpop .rvtk svg{animation:rvTick .28s ease-out both}.dmlog.rvsmooth{scroll-behavior:smooth}.dmlog .rvsav{will-change:transform;backface-visibility:hidden;-webkit-backface-visibility:hidden}@media(prefers-reduced-motion:reduce){.dmentry.rvnew .dmbubble,.dmentry.rvtkpop .rvtk svg{animation:none!important}.dmlog.rvsmooth{scroll-behavior:auto}.dmlog .rvsav{will-change:auto}}';
document.head.appendChild(st);
var T=0;
function log(){return document.querySelector('.dmlog')}
function mark(){T=Date.now();var l=log();if(l){l.classList.add('rvsmooth');setTimeout(function(){l.classList.remove('rvsmooth')},1200)}}
function flyAv(){var l=log();if(!l)return;var tmps=l.querySelectorAll('[data-mid="tmp-pending"]');if(!tmps.length)return;var tmp=tmps[tmps.length-1];tmp.classList.add('rvwav');
 var prev=tmp.previousElementSibling;if(!prev||!prev.classList||!prev.classList.contains('dmentry')||!prev.classList.contains('own'))return;
 try{var pm=(window.dmMessages||[]).filter(function(m){return m.sender_id===me.id&&m.recipient_id===chatWith}).pop();if(pm&&Date.now()-new Date(pm.created_at).getTime()>=300000)return}catch(e){}
 var av=null;for(var i=0;i<prev.children.length;i++){if(prev.children[i].classList&&prev.children[i].classList.contains('rvsav')){av=prev.children[i];break}}
 if(!av)return;var r1=av.getBoundingClientRect();tmp.appendChild(av);var r2=av.getBoundingClientRect();
 var dx=r1.left-r2.left,dy=r1.top-r2.top;if(!dx&&!dy)return;
 av.style.transition='none';av.style.transform='translate('+dx+'px,'+dy+'px)';
 requestAnimationFrame(function(){requestAnimationFrame(function(){av.style.transition='transform .16s ease-out';av.style.transform='';setTimeout(function(){av.style.transition='';av.style.transform=''},220)})})}
function wrap(){var o=window.send;if(typeof o!=='function'||o.__rva)return;var w=function(){mark();var r=o.apply(this,arguments);try{flyAv()}catch(e){}return r};w.__rva=1;window.send=w}
wrap();setInterval(function(){if(document.hidden)return;wrap()},5000);
document.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey&&e.target&&e.target.id==='mi')mark()},true);
document.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('#msend,.dmsend,button[onclick^="send("]');if(b)mark()},true);
function anim(el){if(!el||el.__rva||!el.classList||!el.classList.contains('dmentry')||!el.classList.contains('own'))return;
 var mid=el.dataset.mid;if(!mid||String(mid).indexOf('tmp-')!==0)return;el.__rva=1;
 el.classList.add('rvnew');setTimeout(function(){el.classList.remove('rvnew')},260)}
var MO=new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var m=ms[i];
 for(var j=0;j<m.addedNodes.length;j++){var n=m.addedNodes[j];if(n.nodeType!==1)continue;
  if(n.classList.contains('dmentry'))anim(n);
  else if(n.classList.contains('rvtk')){var e=n.closest('.dmentry');if(e&&Date.now()-T<8000){e.classList.add('rvtkpop');setTimeout(function(){e.classList.remove('rvtkpop')},500)}}
  else if(n.querySelectorAll){n.querySelectorAll('.dmentry.own').forEach(anim)}}}
});
var cur=null;setInterval(function(){var l=document.querySelector('.dmlog');if(l===cur)return;MO.disconnect();cur=l;if(l)MO.observe(l,{childList:true,subtree:true})},1000);
})();

/* v323: in-app delete sheet (Delete for me / Delete for everyone) + device-local hidden messages */
;(function(){
function arNow(){return typeof lang!=='undefined'&&lang==='ar'}
var st=document.createElement('style');st.id='rvdmcss';
st.textContent='.rvdmo{position:fixed;inset:0;background:rgba(10,6,30,.55);z-index:99999;display:flex;align-items:flex-end;justify-content:center;animation:pvin .12s}.rvdms{width:100%;max-width:520px;background:#fff;color:#33284f;border-radius:18px 18px 0 0;padding:8px 14px calc(env(safe-area-inset-bottom,0px) + 14px);display:flex;flex-direction:column;gap:8px;box-shadow:0 -12px 40px #0004}html[data-theme=dark] .rvdms{background:#1c1933;color:#e6e1ff;box-shadow:0 -12px 40px #000a}.rvdms .rvdmt{font-weight:800;text-align:center;padding:8px 0 2px;font-size:15px}.rvdms button{display:block;width:100%;padding:13px;border-radius:12px;border:1px solid #e4ddef;background:#f7f5ff;color:inherit;font:inherit;font-weight:700;cursor:pointer}html[data-theme=dark] .rvdms button{background:#2a2450;border-color:#4a3f86}.rvdms .rvdmd{color:#c62848}html[data-theme=dark] .rvdms .rvdmd{color:#ff8aa8}.rvdms .rvdmx{background:transparent;border-color:transparent;color:#6b6585}html[data-theme=dark] .rvdms .rvdmx{color:#a79fd0}';
document.head.appendChild(st);
window.__dmHidden=function(){if(!window.__dmHideSet){var s=new Set();try{(JSON.parse(localStorage.getItem('rvhidemsg')||'[]')||[]).forEach(function(x){s.add(String(x))})}catch(e){}window.__dmHideSet=s}return window.__dmHideSet};
function persistH(){try{localStorage.setItem('rvhidemsg',JSON.stringify(Array.from(window.__dmHidden())))}catch(e){}}
window.rvHideMsg=function(id){window.__dmHidden().add(String(id));persistH();if(window.__msgCache)window.__msgCache.ms=(window.__msgCache.ms||[]).filter(function(m){return String(m.id)!==String(id)});var n=document.querySelector('.dmentry[data-mid="'+String(id)+'"]');if(n)n.remove();if(typeof msgs==='function'&&typeof page!=='undefined'&&page==='msgs')msgs()};
window.rvMsgDeleteSheet=function(mid,own){
 var old=document.querySelector('.rvdmo');if(old)old.remove();
 var ar=arNow();
 var o=document.createElement('div');o.className='rvdmo';
 o.innerHTML='<div class="rvdms" role="dialog" aria-modal="true"><div class="rvdmt">'+(ar?'حذف الرسالة':'Delete message')+'</div>'
  +'<button type="button" data-k="me">'+(ar?'حذف لديّ':'Delete for me')+'</button>'
  +(own?'<button type="button" data-k="all" class="rvdmd">'+(ar?'حذف لدى الجميع':'Delete for everyone')+'</button>':'')
  +'<button type="button" data-k="x" class="rvdmx">'+(ar?'إلغاء':'Cancel')+'</button></div>';
 document.body.appendChild(o);
 o.addEventListener('click',async function(ev){
  if(ev.target===o){o.remove();return}
  var b=ev.target.closest('button');if(!b)return;
  var k=b.dataset.k;o.remove();
  if(k==='x')return;
  if(k==='me'){window.rvHideMsg(mid);return}
  var r=await sb.rpc('delete_message',{mid:Number(mid)});
  if(r.error){alert(r.error.message);return}
  if(window.__msgCache)window.__msgCache.ms=(window.__msgCache.ms||[]).filter(function(m){return String(m.id)!==String(mid)});
  var n=document.querySelector('.dmentry[data-mid="'+String(mid)+'"]');if(n)n.remove();
  if(typeof msgs==='function'&&typeof page!=='undefined'&&page==='msgs')msgs();
 });
};
})();

/* v323: stale page shells - show last content instantly while fresh data loads */
;(function(){
var MAP={feed:['posts','.card'],jobs:['jl','.card'],network:['pl','.netrow']};
function sv(){try{var p=typeof page!=='undefined'?page:null;
 if(p==='user'){var a=document.getElementById('app'),t=a?(a.textContent||'').trim():'';if(a&&t&&t!=='...'&&a.querySelector('.card')&&typeof viewId!=='undefined'&&viewId)sessionStorage.setItem('rvst_user_'+viewId,a.innerHTML);return}
 var m=p&&MAP[p];if(!m)return;var c=document.getElementById(m[0]);if(c&&c.querySelector(m[1]))sessionStorage.setItem('rvst_'+p,c.innerHTML)}catch(e){}}
setInterval(function(){if(document.hidden)return;sv()},5000);
var _ou=window.user;
if(typeof _ou==='function'&&!_ou.rvst){var _wu=function(){var r=_ou.apply(this,arguments);try{var h=typeof viewId!=='undefined'&&viewId?sessionStorage.getItem('rvst_user_'+viewId):null,a=document.getElementById('app');if(h&&a&&(a.textContent||'').trim()==='...')a.innerHTML=h}catch(e){}return r};_wu.rvst=1;window.user=_wu}
Object.keys(MAP).forEach(function(fn){
 var of=window[fn];if(typeof of!=='function'||of.rvst)return;
 var w=function(){var r=of.apply(this,arguments);try{var m=MAP[fn],h=sessionStorage.getItem('rvst_'+fn),c=document.getElementById(m[0]);if(h&&c&&!c.querySelector(m[1]))c.innerHTML=h}catch(e){}return r};
 w.rvst=1;window[fn]=w;
});
})();

/* v331 live chat: incoming messages append in place even while the composer keeps focus (keyboard open) - no full re-render, no flicker */
(function(){
function ar(){try{return lang==='ar'}catch(e){return false}}
function ppl(){var m={};((window.__msgCache&&window.__msgCache.ps)||[]).forEach(function(p){m[p.id]=p});return m}
function articleHTML(m){
 var ps=ppl(),sender=ps[m.sender_id]||{name:'User'},own=m.sender_id===me.id;
 var r=null;if(m.reply_to)r=((window.dmMessages||[]).concat((window.__msgCache&&window.__msgCache.ms)||[])).find(function(x){return String(x.id)===String(m.reply_to)});
 var urls=window.__dmUrls||{},att='';
 if(m.attachment_path){
  if(urls[m.id]){
   if((m.attachment_type||'').indexOf('image/')===0)att='<a href="'+esc(urls[m.id])+'" target="_blank" rel="noopener"><img class="dmimage" src="'+esc(urls[m.id])+'" alt="'+esc(m.attachment_name||'Photo')+'"></a>';
   else if((m.attachment_type||'').indexOf('audio/')===0)att='<div class="voicebubble"><span class="voicelabel">'+menuSVG('<path d="M12 3v18M6 8v8M18 6v12M3 11v2M21 10v4"/>')+' '+(ar()?'رسالة صوتية':'Voice message')+'</span><audio controls preload="metadata" src="'+esc(urls[m.id])+'"></audio></div>';
   else att='<a href="'+esc(urls[m.id])+'" target="_blank" rel="noopener">📄 '+esc(m.attachment_name||'PDF document')+'</a>';
  }else att='<small>Attachment unavailable. Refresh to retry.</small>';
 }
 var time;try{time=new Date(m.created_at).toLocaleString(ar()?'ar-EG':'en-US',{year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'2-digit',hour12:true})}catch(e){time=''}
 var seen=own?' · <span class="'+(m.read_at?'dmseen':'')+'">'+(m.read_at?(ar()?'تمت المشاهدة':'Seen'):(ar()?'تم الإرسال':'Sent'))+'</span>':'';
 return '<article class="dmentry '+(own?'own':'')+'" data-mid="'+m.id+'" data-own="'+(own?1:0)+'"><div class="dmsender"><button class="av dmsenderavatar" onclick="openUser(\''+m.sender_id+'\')" aria-label="'+esc(sender.name||'User')+'">'+avatar(sender)+'</button>'+lk(m.sender_id,sender.name,sender.verified)+'</div><div class="dmbubble">'+(r?'<blockquote>'+esc(String(r.body||r.attachment_name||'Attachment').slice(0,120))+'</blockquote>':'')+(m.body?window.dmBodyHTML(m.body):'')+att+'<small class="dmtime">'+time+(m.edited_at?' · '+(ar()?'معدلة':'Edited'):'')+seen+'</small></div><div class="dmtools"><button onclick="replyMessage('+m.id+')">'+(ar()?'رد':'Reply')+'</button><button onclick="reactionPicker('+m.id+')" aria-label="React to message">'+menuSVG('<path d="M15 3.6A9 9 0 1 0 21 12M8 14s1.5 2 4 2 4-2 4-2M8 9h.01M15 9h.01M20 2v6M17 5h6"/>')+'</button></div></article>';
}
var syncing=false;
async function syncThread(){
 if(syncing)return;
 if(typeof me==='undefined'||!me||typeof page==='undefined'||page!=='msgs'||typeof chatWith==='undefined'||!chatWith)return;
 var log=document.querySelector('.dmlog');if(!log)return;
 syncing=true;
 try{
  var f='and(sender_id.eq.'+me.id+',recipient_id.eq.'+chatWith+'),and(sender_id.eq.'+chatWith+',recipient_id.eq.'+me.id+')';
  var r=await sb.from('messages').select('*').or(f).order('id');
  if(r.error)return;
  var ms=r.data||[];
  var ids=ms.map(function(m){return m.id});
  var rr=ids.length?await sb.from('message_reactions').select('message_id',{count:'exact',head:true}).in('message_id',ids):{count:0};
  window.__msig='c'+chatWith+'|'+ms.map(function(m){return m.id+(m.read_at?'r':'u')+(m.edited_at||'')}).join(',')+'|'+(rr.count||0);
  var rendered={};log.querySelectorAll('.dmentry[data-mid]').forEach(function(e){rendered[e.dataset.mid]=e});
  var c=window.__msgCache,urls=window.__dmUrls=window.__dmUrls||{},now=Date.now();
  var fresh=ms.filter(function(m){return !rendered[String(m.id)]});
  await Promise.all(fresh.filter(function(m){return m.attachment_path&&!(urls[m.id]&&urls[m.id+'_t']>now-3e6)}).map(async function(m){var d=await sb.storage.from('recrova-messages').createSignedUrl(m.attachment_path,3600);if(d.data){urls[m.id]=d.data.signedUrl;urls[m.id+'_t']=now}}));
  var winScrollable=log.scrollHeight<=log.clientHeight+50;
  var pin=winScrollable?(document.documentElement.scrollHeight-window.scrollY-window.innerHeight)<90:(log.scrollHeight-log.scrollTop-log.clientHeight)<90;
  var added=false;
  fresh.forEach(function(m){
   if(String(m.id).indexOf('tmp')===0)return;
   var t=document.createElement('template');t.innerHTML=articleHTML(m).trim();
   if(!t.content.firstChild)return;
   log.appendChild(t.content.firstChild);added=true;
   if(window.dmMessages&&!window.dmMessages.some(function(x){return String(x.id)===String(m.id)}))window.dmMessages.push(m);
   if(c&&c.ms&&!c.ms.some(function(x){return String(x.id)===String(m.id)}))c.ms.push(m);
  });
  ms.forEach(function(m){
   if(m.sender_id!==me.id||!m.read_at)return;
   var el=rendered[String(m.id)];
   if(el){var sp=el.querySelector('.dmtime span');if(sp&&!sp.classList.contains('dmseen')){sp.classList.add('dmseen');sp.textContent=ar()?'تمت المشاهدة':'Seen'}}
   if(c&&c.ms){var cm=c.ms.find(function(x){return String(x.id)===String(m.id)});if(cm)cm.read_at=m.read_at}
   var dm=(window.dmMessages||[]).find(function(x){return String(x.id)===String(m.id)});if(dm)dm.read_at=m.read_at;
  });
  if(added){try{window.rvPaintRx&&window.rvPaintRx()}catch(e){}try{window.hydrateCards&&window.hydrateCards()}catch(e){}}
  if(added&&pin){if(winScrollable){window.scrollTo(0,document.documentElement.scrollHeight)}else{log.scrollTop=log.scrollHeight}}
  var incoming=fresh.filter(function(m){return m.recipient_id===me.id&&!m.read_at});
  if(incoming.length&&document.visibilityState==='visible'){
   var thru=Math.max.apply(null,incoming.map(function(m){return m.id}));
   var rd=await sb.rpc('read_conversation',{peer:chatWith,through_id:thru});
   if(!rd.error){
    var cnt=await sb.from('messages').select('*',{count:'exact',head:true}).eq('recipient_id',me.id).is('read_at',null);
    window.messageUnread=cnt.count||0;try{setNav()}catch(e){}
    document.querySelectorAll('.dmthread').forEach(function(b){if((b.getAttribute('onclick')||'').indexOf(chatWith)>-1){var u=b.querySelector('.dmunread');if(u)u.remove()}});
   }
  }
 }catch(e){}finally{syncing=false}
}
function composerBusy(){
 var ae=document.activeElement,mi=document.getElementById('mi'),ds=document.getElementById('dmsearch'),df=document.getElementById('dmfile');
 if(ae&&(ae.id==='mi'||ae.id==='dmsearch'))return true;
 if(mi&&mi.value)return true;
 if(ds&&ds.value)return true;
 if(df&&df.files&&df.files.length)return true;
 try{if(typeof dmVoice!=='undefined'&&dmVoice)return true}catch(e){}
 try{if(typeof dmRecorder!=='undefined'&&dmRecorder&&dmRecorder.state==='recording')return true}catch(e){}
 return false;
}
window.msgsPollRefresh=async function(){
 try{
  if(typeof me==='undefined'||!me||typeof page==='undefined'||page!=='msgs')return;
  if(composerBusy()){if(chatWith)await syncThread();return}
  var s;
  if(chatWith){var f='and(sender_id.eq.'+me.id+',recipient_id.eq.'+chatWith+'),and(sender_id.eq.'+chatWith+',recipient_id.eq.'+me.id+')';var r=await sb.from('messages').select('id,read_at,edited_at').or(f).order('id');var ids=(r.data||[]).map(function(m){return m.id});var rr=ids.length?await sb.from('message_reactions').select('message_id',{count:'exact',head:true}).in('message_id',ids):{count:0};s='c'+chatWith+'|'+(r.data||[]).map(function(m){return m.id+(m.read_at?'r':'u')+(m.edited_at||'')}).join(',')+'|'+(rr.count||0)}
  else{var r2=await sb.from('messages').select('id,read_at,recipient_id,sender_id').or('sender_id.eq.'+me.id+',recipient_id.eq.'+me.id).order('id',{ascending:false}).limit(60);s='l|'+(r2.data||[]).map(function(m){return m.id+(m.read_at?'r':'u')}).join(',')}
  if(window.__msigHold&&Date.now()<window.__msigHold){window.__msig=s;return}
  if(window.__msig!==undefined&&window.__msig!==s){window.__msig=s;window.__msgCache=null;msgs()}else window.__msig=s;
 }catch(e){}
};
window.msgsPollRefresh.rv331=1;window.msgsPollRefresh.rv214=1;
setInterval(function(){
 try{
  if(document.hidden||document.visibilityState!=='visible')return;
  if(typeof page==='undefined'||page!=='msgs'||typeof chatWith==='undefined'||!chatWith)return;
  if(document.querySelector('dialog'))return;
  window.msgsPollRefresh();
 }catch(e){}
},6000);
var attachedCh=null;
setInterval(function(){
 try{
  var ch=window.rvTypingTest&&window.rvTypingTest();
  if(ch&&ch!==attachedCh){attachedCh=ch;try{ch.on('broadcast',{event:'newmsg'},function(m){try{if(!m||!m.payload||!me||m.payload.from===me.id)return;window.msgsPollRefresh()}catch(e){}})}catch(e){}}
  if(!ch)attachedCh=null;
 }catch(e){}
},5000);
function wrapSend(){var o=window.send;if(typeof o!=='function'||o.__rv331)return;var w=async function(){var r=await o.apply(this,arguments);try{var ch=window.rvTypingTest&&window.rvTypingTest();if(ch)ch.send({type:'broadcast',event:'newmsg',payload:{from:me.id}})}catch(e){}return r};w.__rv331=1;window.send=w}
wrapSend();setInterval(function(){if(document.hidden)return;wrapSend()},5000);
})();

/* v334: Web Push (VAPID) - subscribe + enable-notifications card; zero-cost web push via send-push edge function */
;(function(){
var VPUB='BDzbB_LAMnLaDEqjJHHya7lAhGC0lDG884Glf1OLVRqbWDRafB3Nr0k8kAohlXLemxrHrIEXD77zfAuM0rbf9jE';
function b64u(s){var p='='.repeat((4-s.length%4)%4);var b=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));var u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
function ar(){return typeof lang!=='undefined'&&lang==='ar'}
function ok(){return 'serviceWorker' in navigator&&'PushManager' in window&&typeof Notification!=='undefined'&&typeof sb!=='undefined'}
async function sub(){
 try{
  if(!ok()||typeof me==='undefined'||!me||!me.id)return;
  var reg=await navigator.serviceWorker.ready;
  var s=await reg.pushManager.getSubscription();
  if(!s)s=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(VPUB)});
  var j=s.toJSON();if(!j||!j.endpoint||!j.keys)return;
  await sb.from('push_subscriptions').upsert({user_id:me.id,endpoint:j.endpoint,p256dh:j.keys.p256dh,auth:j.keys.auth,user_agent:navigator.userAgent.slice(0,200)},{onConflict:'endpoint'});
  var c=document.getElementById('rvpush');if(c)c.remove();
 }catch(e){}
}
function snoozed(){try{var t=+localStorage.getItem('rvpush_x')||0;return t&&Date.now()-t<6048e5}catch(e){return false}}
function card(){
 try{
  if(document.getElementById('rvpush')||snoozed())return;
  if(!document.getElementById('rvpushcss')){var st=document.createElement('style');st.id='rvpushcss';st.textContent='#rvpush{position:fixed;bottom:calc(66px + env(safe-area-inset-bottom,0px));left:50%;transform:translateX(-50%);z-index:99996;background:#fff;color:#171040;border:1px solid #e4ddef;border-radius:14px;padding:12px 14px;font-family:inherit;font-size:13.5px;box-shadow:0 10px 30px rgba(0,0,0,.25);width:min(92vw,340px)}#rvpush.up1{bottom:calc(140px + env(safe-area-inset-bottom,0px))}#rvpush.up2{bottom:calc(266px + env(safe-area-inset-bottom,0px))}#rvpush b{display:block;margin-bottom:3px;font-size:14px}#rvpush .sub{display:block;margin-bottom:10px;color:#71668b;font-size:12.5px}#rvpush .row{display:flex;gap:8px}#rvpush button{flex:1;border-radius:10px;padding:9px 8px;font-family:inherit;font-size:13px;font-weight:700;cursor:pointer}#rvpush .on{background:#5b2de8;color:#fff;border:0}#rvpush .lt{background:transparent;color:#5b2de8;border:1px solid #d9d0f2}html[data-theme=dark] #rvpush{background:#241f4a;color:#efeaff;border-color:#3d3570}html[data-theme=dark] #rvpush .sub{color:#b3a8d9}html[data-theme=dark] #rvpush .lt{color:#cfc3f5;border-color:#3d3570}';document.head.appendChild(st)}
  var d=document.createElement('div');d.id='rvpush';if(ar())d.dir='rtl';
  if(document.getElementById('rvapk'))d.className='up2';else if(document.getElementById('rvupd'))d.className='up1';
  d.innerHTML='<b>'+(ar()?'فعّل الإشعارات':'Turn on notifications')+'</b><span class="sub">'+(ar()?'عشان توصلك الرسايل والتنبيهات الجديدة فورًا حتى لو التطبيق مقفول':'Get new messages and alerts instantly, even when the app is closed')+'</span>';
  var r=document.createElement('div');r.className='row';
  var b=document.createElement('button');b.type='button';b.className='on';b.textContent=ar()?'تفعيل':'Enable';
  b.onclick=async function(){b.disabled=true;b.textContent=ar()?'جارٍ التفعيل...':'Enabling...';try{var p=await Notification.requestPermission();if(p==='granted'){await sub()}else{d.remove()}}catch(e){d.remove()}};
  var x=document.createElement('button');x.type='button';x.className='lt';x.textContent=ar()?'لاحقًا':'Later';
  x.onclick=function(){try{localStorage.setItem('rvpush_x',String(Date.now()))}catch(e){}d.remove()};
  r.appendChild(b);r.appendChild(x);d.appendChild(r);document.body.appendChild(d);
 }catch(e){}
}
function boot(){
 if(!ok())return;
 if(typeof me==='undefined'||!me||!me.id){setTimeout(boot,1500);return}
 if(Notification.permission==='granted'){sub();return}
 if(Notification.permission==='default'){
  if(snoozed())return;
  if(!document.body){setTimeout(boot,1500);return}
  card();
 }
}
setTimeout(boot,4000);
window.RVPUSH={enable:async function(){try{var p=await Notification.requestPermission();if(p==='granted')await sub();return p}catch(e){return 'err'}},sync:sub};
})();
/* v276: APK version awareness + update check from version.json */
;(function(){
try{
 var q=new URLSearchParams(location.search);
 var av=q.get('appv')||'';
 if(av){try{sessionStorage.setItem('rvapp','1')}catch(e){}}
 if(!av)return;
 window.__RVAPPV=av;
 function ar2(){return typeof lang!=='undefined'&&lang==='ar'}
 function cmp(a,b){a=String(a).split('.').map(Number);b=String(b).split('.').map(Number);for(var i=0;i<3;i++){if((a[i]||0)>(b[i]||0))return 1;if((a[i]||0)<(b[i]||0))return -1}return 0}
 function banner(box,v){
  if(document.getElementById('rvapknew'))return;
  var d=document.createElement('div');d.id='rvapknew';
  d.style.cssText='margin:12px 0;padding:12px;border-radius:14px;background:#2d2656;border:1px solid #5B2DE8;text-align:center';
  var t=document.createElement('div');t.style.cssText='font-weight:700;margin-bottom:8px';t.textContent=ar2()?'نسخة جديدة '+v+' متاحة':'New version '+v+' is available';
  var a=document.createElement('a');a.className='btn';a.style.cssText='display:block;text-decoration:none';a.href=box.__apk||'/download.html';a.textContent=ar2()?'تحميل التحديث':'Download update';
  d.appendChild(t);d.appendChild(a);box.appendChild(d);
 }
 function poll(){
  var box=document.getElementById('rvvbox');
  if(!box)return;
  var cur=box.querySelector('#rvvcur');
  if(cur&&cur.getAttribute('data-av')!==av){cur.setAttribute('data-av',av);cur.textContent=(ar2()?'الإصدار الحالي: ':'Current version: ')+av}
  fetch('/version.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){
   if(!j||!j.version)return;
   box.__apk=j.apk||'/download.html';
   if(cmp(j.version,av)>0)banner(box,j.version);
  }).catch(function(){});
 }
 setInterval(function(){if(document.hidden)return;poll()},60000);
 setTimeout(poll,1200);
 setInterval(poll,300000);
}catch(e){}
})();
/* v277: keep the version box in sync with the APK release check */
;(function(){try{
 if(!window.__RVAPPV)return;
 setInterval(function(){
  var b=document.getElementById('rvapknew');if(!b)return;
  var st=document.getElementById('rvvst');if(!st)return;
  var m=b.textContent.match(/(\d+\.\d+\.\d+)/);if(!m)return;
  var v=m[1];
  var want=(typeof lang!=='undefined'&&lang==='ar')?'نسخة جديدة '+v+' متاحة':'New version '+v+' is available';
  if(st.textContent!==want){st.textContent=want;st.style.color='#b45309'}
 },3000);
}catch(e){}})();
/* v324: "Delete for me" lives on the account, not the device */
;(function(){
try{
 var loaded=false;
 async function uid(){try{var s=await sb.auth.getSession();return s&&s.data&&s.data.session?s.data.session.user.id:null}catch(e){return null}}
 async function pull(){
  if(loaded)return;
  var u=await uid();if(!u)return;
  var r=await sb.from('message_hidden').select('message_id');
  if(r.error)return;
  var rows=r.data||[];
  var set=window.__dmHidden?window.__dmHidden():null;
  if(set)rows.forEach(function(x){set.add(String(x.message_id))});
  var local=[];try{local=JSON.parse(localStorage.getItem('rvhidemsg')||'[]')||[]}catch(e){}
  var have={};rows.forEach(function(x){have[String(x.message_id)]=1});
  var miss=local.filter(function(id){return !have[String(id)]});
  if(miss.length){try{await sb.from('message_hidden').upsert(miss.map(function(id){return {user_id:u,message_id:Number(id)}}),{onConflict:'user_id,message_id'})}catch(e){}}
  loaded=true;
  try{if(typeof page!=='undefined'&&page==='msgs'&&typeof msgs==='function')msgs()}catch(e){}
 }
 var orig=window.rvHideMsg;
 window.rvHideMsg=async function(id){
  try{var u=await uid();if(u)await sb.from('message_hidden').upsert({user_id:u,message_id:Number(id)},{onConflict:'user_id,message_id'})}catch(e){}
  if(orig)return orig(id);
 };
 setTimeout(pull,1200);
 setInterval(function(){if(!loaded&&window.sb&&typeof sb.from==='function')pull()},2500);
}catch(e){}
})();

;(function(){try{var lastPeer=null,lastAt=0;function cur(){try{var m=location.search.match(/[?&]chat=([^&]+)/);return m?decodeURIComponent(m[1]):null}catch(e){return null}}function tick(){try{var peer=cur();if(!peer)return;if(typeof sb==="undefined"||typeof me==="undefined"||!me)return;if(peer===lastPeer&&Date.now()-lastAt<20000)return;lastPeer=peer;lastAt=Date.now();sb.from("messages").update({read_at:new Date().toISOString()}).eq("recipient_id",me.id).eq("sender_id",peer).is("read_at",null).then(function(){});}catch(e){}}setInterval(tick,4000);tick();window.addEventListener("popstate",function(){setTimeout(tick,300)},true);}catch(e){}})();

;(function(){try{function peer(){try{var av=document.querySelector(".card.msgs.dmactive .rvhd [onclick]");if(!av)return null;var m=(av.getAttribute("onclick")||"").match(/'([^']+)'/);return m?m[1]:null}catch(e){return null}}window.addEventListener("click",function(ev){try{var t=ev.target;if(!t||!t.closest)return;var hd=t.closest(".card.msgs.dmactive .rvhd");if(!hd)return;if(t.closest("button"))return;var id=peer();if(!id)return;var c=document.querySelector(".card.msgs.dmactive");if(c)c.style.setProperty("display","none","important");if(typeof openUser==="function")openUser(id);}catch(e){}},true);window.addEventListener("popstate",function(){try{if(!/[?&]chat=/.test(location.search))return;var c=document.querySelector(".card.msgs.dmactive");if(c)c.style.removeProperty("display");}catch(e){}},true);}catch(e){}})();
