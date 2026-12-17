'use strict';
const videoReviews=(()=>{
 let last,seq=0;
 function attach(card,info,id,title){
  const panel=element('section','','review-panel'),toggle=button('',expand,'review-toggle');
  panel.id='review-'+(++seq);panel.hidden=true;panel.setAttribute('aria-label','Nhận xét cho '+title);
  toggle.setAttribute('aria-controls',panel.id);toggle.setAttribute('aria-expanded','false');
  toggle.setAttribute('aria-label','Nhận xét cho '+title);
  toggle.append(icon('comment'),document.createTextNode('Nhận xét'));info.append(toggle);card.append(panel);
  let active=0;
  function close(){
   active++;panel.hidden=true;panel.replaceChildren();card.classList.remove('review-open');
   toggle.setAttribute('aria-expanded','false');last=null;
  }
  async function expand(){
   if(!panel.hidden){close();return}
   last?.();last=close;const key=++active;
   panel.hidden=false;card.classList.add('review-open');toggle.setAttribute('aria-expanded','true');
   const head=element('div','','review-head'),body=element('div','','review-body');
   head.append(element('h4','Nhận xét'),symbolButton('Đóng nhận xét',()=>{close();toggle.focus({preventScroll:true})},'close'));
   const list=element('div','','review-list'),a=element('a','Mở nhận xét trên trang chính','button primary');
   a.href='./nhan-xet?video='+encodeURIComponent(id);body.append(list,a);
   panel.append(head,body);
   list.append(element('p','Đọc nhận xét đã duyệt hoặc đăng nhập để viết lời nhắn cho buổi học này.','review-empty'));
   if(key===active)(matchMedia('(min-width:861px)').matches?card:panel).scrollIntoView({block:'nearest'});
  }
 }
 return {attach,returnToVideo(){}};
})();
