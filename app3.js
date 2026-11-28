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
