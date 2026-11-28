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
 var ar=AR();document.getElementById('chatmenu')?.remove();
 var r=await sb.from('posts').select('id,body,image_path,author_id,created_at,profiles!posts_author_id_fkey(name,headline,kind,verified)').eq('id',id).maybeSingle();
 var p=r.data;if(!p){alert(ar?'المنشور غير موجود':'Post not found');return}
 var a=p.profiles||{};var mine=p.author_id===me.id;
 var url=location.origin+location.pathname+'?post='+id;
 var sv=null,fl=null;
 if(!mine){var both=await Promise.all([sb.from('bookmarks').select('post_id').eq('user_id',me.id).eq('post_id',id).maybeSingle(),sb.from('follows').select('followee_id').eq('follower_id',me.id).eq('followee_id',p.author_id).maybeSingle()]);sv=both[0].data;fl=both[1].data}
 var items=[];
 items.push([ar?'نسخ رابط المنشور':'Copy post link',async function(){try{await navigator.clipboard.writeText(url);alert(ar?'تم نسخ الرابط':'Link copied')}catch(e){rvPrompt(ar?'رابط المنشور':'Post link',url)}}]);
 items.push([ar?'مشاركة المنشور':'Share post',async function(){try{if(navigator.share){await navigator.share({title:a.name||'Recrova Talent',url:url});return}}catch(e){if(e&&e.name==='AbortError')return}try{await navigator.clipboard.writeText(url);alert(ar?'تم نسخ الرابط':'Link copied')}catch(e){rvPrompt(ar?'رابط المنشور':'Post link',url)}}]);
 if(mine){
  items.push([ar?'تعديل أو حذف المنشور':'Edit or delete post',function(){window.feedPosts=window.feedPosts||[];if(!window.feedPosts.find(function(x){return x.id===p.id}))window.feedPosts.push(p);postOptionsDialog(p.id)}]);
 }else{
  items.push([ar?'فتح صفحة الكاتب':'Open author page',function(){openUser(p.author_id)}]);
  items.push([sv?(ar?'إزالة من المحفوظات':'Remove from saved'):(ar?'حفظ المنشور':'Save post'),function(){savePost(id,!!sv)}]);
  items.push([fl?(ar?'إلغاء متابعة ':'Unfollow ')+esc(a.name||''):(ar?'متابعة ':'Follow ')+esc(a.name||''),async function(){var x=fl?await sb.from('follows').delete().eq('follower_id',me.id).eq('followee_id',p.author_id):await sb.from('follows').insert({follower_id:me.id,followee_id:p.author_id});if(x.error)alert(x.error.message)}]);
  items.push([ar?'إخفاء المنشور':'Hide post',function(){rvHidePost(id)}]);
  items.push([ar?'الإبلاغ عن المنشور':'Report post',function(){rvReport('post',p.id,p.author_id,{kind:'post',author_name:a.name||'',body:(p.body||'').slice(0,400),has_image:!!p.image_path,image_url:p.image_path?imageURL(p.image_path):null,captured_at:new Date().toISOString()})}]);
  items.push([ar?'الإبلاغ عن الكاتب':'Report author',function(){rvReport('account',p.author_id,p.author_id,{kind:'account',name:a.name||'',headline:a.headline||'',account_kind:a.kind||'',verified:!!a.verified,captured_at:new Date().toISOString()})}]);
 }
 items.push([ar?'إغلاق':'Close',null]);
 sheet(items);
};
})();

/* v200: owner Account review screen */
;(function(){
var OWNER='95ab8503-f329-4731-ade5-73e034d6b6a0';
function AR(){return typeof lang!=='undefined'&&lang==='ar'}
function FMT(d){try{return new Date(d).toLocaleString('en-US',{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit',hour12:true})}catch(e){return d}}
window.rvAcctReview=function(){
 var ar=AR(),app=document.getElementById('app');
 app.innerHTML='<button class="btn o" onclick="settingsRoot()">'+(ar?'رجوع إلى الإعدادات':'Back to Settings')+'</button><div class="card"><h2>'+(ar?'مراجعة حساب':'Account review')+'</h2><p class="muted">'+(ar?'ابحث بالاسم عن أي حساب لمراجعته.':'Search any account by name to review it.')+'</p><div style="display:flex;gap:8px"><input id="acrq" placeholder="'+(ar?'اسم الحساب':'Account name')+'" style="flex:1"><button class="btn" id="acrs">'+(ar?'بحث':'Search')+'</button></div><div id="acrres" style="margin-top:10px"></div></div><div id="acrview"></div>';
 function go(){var q=document.getElementById('acrq').value.trim();if(q.length<2)return;var box=document.getElementById('acrres');box.innerHTML='...';
  sb.from('profiles').select('id,name,headline,kind,verified,suspended,avatar_path,photo_frame').ilike('name','%'+q+'%').limit(10).then(function(r){
   if(r.error){box.textContent=r.error.message;return}
   box.innerHTML=(r.data||[]).map(function(p){return '<div class="srow" style="cursor:pointer" onclick="rvAcctOpen(''+p.id+'')"><span class="av">'+avatar(p)+'</span><span class="st"><b>'+esc(p.name||'')+' '+(p.verified?'✓':'')+'</b><span class="muted">'+esc(p.headline||'')+' · '+(p.kind==='company'?(ar?'شركة':'Company'):(ar?'شخص':'Person'))+(p.suspended?' · '+(ar?'موقوف':'SUSPENDED'):'')+'</span></span></div>'}).join('')||'<p class="muted">'+(ar?'لا نتائج.':'No results.')+'</p>'})}
 document.getElementById('acrs').onclick=go;
 document.getElementById('acrq').onkeydown=function(e){if(e.key==='Enter')go()};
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
 +'<button class="btn o" onclick="rvAcctAct(''+id+'','verify','+!p.verified+')">'+(p.verified?(ar?'إلغاء التوثيق':'Unverify'):(ar?'توثيق الحساب':'Verify account'))+'</button>'
 +'<button class="btn o" onclick="rvAcctAct(''+id+'','suspend','+!p.suspended+')">'+(p.suspended?(ar?'رفع الإيقاف':'Unsuspend'):(ar?'إيقاف الحساب':'Suspend account'))+'</button>'
 +(p.avatar_path?'<button class="btn o" onclick="rvAcctAct(''+id+'','avatar')">'+(ar?'إزالة الصورة':'Remove photo')+'</button>':'')
 +'</div><div style="display:flex;gap:8px;margin-top:8px"><input id="acrwarn" placeholder="'+(ar?'نص التحذير':'Warning text')+'" style="flex:1"><button class="btn o" onclick="rvAcctAct(''+id+'','warn')">'+(ar?'تحذير':'Warn')+'</button></div><div id="acrmsg" class="help" role="status"></div></div>';
 if((d.reports||[]).length){h+='<div class="card"><b>'+(ar?'البلاغات على هذا الحساب':'Reports on this account')+'</b>'+d.reports.map(function(r){var sn=r.snapshot||{};var sntxt=sn.body||sn.title||sn.name||'';return '<div style="border-top:1px solid #352f5c;margin-top:8px;padding-top:8px"><b>'+esc(r.item_type)+'</b> · '+esc(r.reason)+' · <span class="muted">'+FMT(r.created_at)+' · '+esc(r.status)+'</span><div class="muted">'+(ar?'المُبلِغ':'by')+': '+esc(r.reporter_name||'')+'</div>'+(r.note?'<div>'+esc(r.note)+'</div>':'')+(sntxt?'<div class="muted" style="font-size:13px">'+esc(String(sntxt).slice(0,200))+'</div>':'')+'</div>'}).join('')+'</div>'}
 if((d.posts||[]).length){h+='<div class="card"><b>'+(ar?'أحدث المنشورات':'Recent posts')+'</b>'+d.posts.map(function(p2){return '<div style="border-top:1px solid #352f5c;margin-top:8px;padding-top:8px"><div>'+esc((p2.body||'').slice(0,160))+(p2.image_path?' 🖼':'')+'</div><div class="muted">'+FMT(p2.created_at)+'</div><button class="btn o" style="margin-top:4px" onclick="rvAcctAct(''+id+'','post',''+p2.id+'')">'+(ar?'إزالة المنشور':'Remove post')+'</button></div>'}).join('')+'</div>'}
 if((d.jobs||[]).length){h+='<div class="card"><b>'+(ar?'أحدث الوظايف':'Recent jobs')+'</b>'+d.jobs.map(function(j){return '<div style="border-top:1px solid #352f5c;margin-top:8px;padding-top:8px"><b>'+esc(j.title||'')+'</b><div class="muted">'+esc(j.location||'')+' · '+FMT(j.created_at)+(j.closed?' · '+(ar?'مغلقة':'closed'):'')+'</div><button class="btn o" style="margin-top:4px" onclick="rvAcctAct(''+id+'','job',''+j.id+'')">'+(ar?'إزالة الوظيفة':'Remove job')+'</button></div>'}).join('')+'</div>'}
 view.innerHTML=h;
};
window.rvAcctAct=async function(id,what,v){
 var ar=AR(),m=document.getElementById('acrmsg'),err=null;
 if(what==='verify'){err=(await sb.rpc('set_verification',{target:id,v:!!v})).error}
 else if(what==='suspend'){if(v&&!await rvConfirm(ar?'إيقاف هذا الحساب؟ لن يستطيع النشر أو التقديم.':'Suspend this account? They cannot post or apply.'))return;err=(await sb.rpc('admin_set_suspended',{p_id:id,p_flag:!!v})).error}
 else if(what==='warn'){var t=document.getElementById('acrwarn').value.trim();if(t.length<2){m.textContent=ar?'اكتب نص التحذير.':'Write the warning text.';return}err=(await sb.rpc('admin_warn',{p_id:id,p_body:t})).error}
 else if(what==='avatar'){if(!await rvConfirm(ar?'إزالة صورة الملف؟':'Remove profile photo?'))return;err=(await sb.rpc('admin_remove_item',{p_type:'avatar',p_id:id})).error}
 else if(what==='post'||what==='job'){if(!await rvConfirm(ar?'إزالة هذا العنصر نهائياً؟':'Remove this item permanently?'))return;err=(await sb.rpc('admin_remove_item',{p_type:what,p_id:String(v)})).error}
 if(m)m.textContent=err?err.message:(ar?'تم.':'Done.');
 if(!err)rvAcctOpen(id);
};
/* settings entry, owner only */
;(function wrap(){var os=window.settings;if(typeof os!=='function'||os.rv200)return;window.settings=function(section){var ar=AR();if(section===12){if(!me||me.id!==OWNER)return;rvAcctReview();return}var r=os.apply(this,arguments);setTimeout(function(){if(me&&me.id===OWNER){var b11=document.querySelector('#app button[onclick="settings(11)"]');if(b11&&!document.querySelector('#app button[onclick="settings(12)"]')){var b=document.createElement('button');b.setAttribute('onclick','settings(12)');b.innerHTML=(ar?'مراجعة حساب':'Account review')+' <span style="float:inline-end">›</span>';b11.insertAdjacentElement('afterend',b)}}},90);return r};window.settings.rv200=1})();
})();
