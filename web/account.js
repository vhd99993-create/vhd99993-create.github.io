'use strict';
(()=>{
 const base='https://vhd-daily.nam6-3497.chatgpt.site';
 const dlg=document.createElement('dialog');
 dlg.id='visit-site';
 dlg.setAttribute('aria-labelledby','visit-title');
 dlg.innerHTML='<h2 id="visit-title">Mở VHD Daily</h2><p class="help"></p><div class="quick"><button type="button" class="button secondary">Ở lại</button><a class="button primary" target="_blank" rel="noopener noreferrer">Mở trang chính</a></div>';
 document.body.append(dlg);
 const link=dlg.querySelector('a');
 dlg.querySelector('button').onclick=()=>dlg.close();
 link.onclick=()=>{dlg.close();document.querySelectorAll("video").forEach(v=>v.pause())};
 document.addEventListener('click',e=>{
  const target=e.target.closest('a[href]');
  if(!target||target.origin!==location.origin)return;
  const review=target.pathname.endsWith('/nhan-xet');
  if(!review&&!target.pathname.endsWith('/studio'))return;
  e.preventDefault();
  const u=new URL(target.href),id=u.searchParams.get('video');
  let msg;
  if(review){
   if(!/^(?:[a-f0-9]{64}|\d{13}_[a-f0-9-]{36})$/.test(id))return;
   link.href=base+'/?review='+encodeURIComponent(id);
   msg='Bạn có thể xem và gửi nhận xét cho video này trên trang chính. Cần đăng nhập để gửi.';
  }else{
   const rec=u.searchParams.get('quay')==='1';
   link.href=base+'/studio'+(rec?'?quay=1':'');
   msg='Chỉ chủ trang mới có thể '+(rec?'quay':'đăng')+' video sau khi đăng nhập.';
  }
  dlg.querySelector('p').textContent=msg+' Trang chính sẽ mở ở tab mới. Hãy đăng nhập tại đó nếu được yêu cầu.';
  dlg.showModal();
 });
})();
