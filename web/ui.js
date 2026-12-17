'use strict';
const icons={
 moon:'M21 13a9 9 0 1 1-10-10 7 7 0 0 0 10 10Z M17 3v4m-2-2h4',
 daylight:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4M19 19l-1.4-1.4M5 19l1.4-1.4M19 5l-1.4 1.4',
 chart:'M3 3v17h18M8 15V9m5 6V4m5 11v-4',
 target:'M21 12a9 9 0 1 1-9-9m5 9a5 5 0 1 1-5-5m0 5 6-6m-1-2 4-3v3h2l-3 4h-4z',
 expand:'M9 3H3v6m12-6h6v6m0 6v6h-6M3 15v6h6',
 notebook:'M6 3h12q2 0 2 2v14q0 2-2 2H6q-2 0-2-2V5q0-2 2-2ZM8 3v18M11.5 8H17m-5.5 4H15',
 history:'M3 5v5h5M3 10a9 9 0 1 1 1 7m8-10v5l3 2',
 order:'M7 4v16m-4-4 4 4 4-4M13 8l4-4 4 4m-4-4v16',
 comment:'M21 12a8 8 0 0 1-8 8H4l1.6-4A8.6 8.6 0 0 1 4 11a8 8 0 0 1 8-8h1a8 8 0 0 1 8 8z M9 10h7 M9 14h4',
 library:'M3 6h3v14H3z M10 4h3v16h-3z M16 6l3-1 3 14-3 1z',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 trophy:'M7 3h10v6a5 5 0 0 1-10 0zM7 5H3q0 7 5 7m9-7h4q0 7-5 7m-4 2v5m-4 2h8',
 camera:'M5 5h9q2 0 2 2v10q0 2-2 2H5q-3 0-3-3V8q0-3 3-3ZM16 10l6-4v12l-6-4',
 upload:'M12 16V3m-5 5 5-5 5 5M3 15v3q0 3 3 3h12q3 0 3-3v-3',
 share:'M8 11l8-5M8 13l8 5M5 9a3 3 0 1 1 0 6 3 3 0 1 1 0-6m14-7a3 3 0 1 1 0 6 3 3 0 1 1 0-6m0 14a3 3 0 1 1 0 6 3 3 0 1 1 0-6',
 calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4m10-4v4M3 10h18M8 14h.1m4 0h.1m4 0h.1M8 17h.1m4 0h.1',
 bulb:'M9 17q0-2-2-4a7 7 0 1 1 10 0q-2 2-2 4H9Zm1 4h4M12 17v-5m-2-2 2 2 2-2',
 heart:'M12 21C-7 9 6-2 12 7c6-9 19 2 0 14Z',
 grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 list:'M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5',
 search:'M10.5 3a7.5 7.5 0 1 0 0 15 7.5 7.5 0 1 0 0-15m5.5 13 5 5',
 edit:'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4',
 close:'M6 6l12 12M18 6 6 18',pause:'M8 5v14M16 5v14',play:'M6 4v16l14-8z',
 prev:'m15 5-7 7 7 7',next:'m9 5 7 7-7 7',
 lock:'M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2M8 10V7a4 4 0 0 1 8 0v3m-4 4v3',
 check:'m4 12 5 5L20 6', medal:'M12 10a6 6 0 1 0 0 12 6 6 0 1 0 0-12M9 11 3 2h6l3 6 3-6h6l-6 9'
};
function icon(name){
 const i=document.createElement('i');i.setAttribute('aria-hidden','true');
 i.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="1.85" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[name]+'"/></svg>';
 return i;
}
document.querySelectorAll('[data-i]').forEach(i=>i.replaceWith(icon(i.dataset.i)));
let toastTimer;
function notice(text){
 const t=document.querySelector('#toast');t.textContent=text;
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.textContent='',3800);
}
document.querySelector('#share').onclick=async()=>{
 const url=new URL(location.hash==='#thanh-tich'?'./#thanh-tich':'./',location.href).href;
 try{
  if(navigator.share)await navigator.share({title:'Bàn học của Đăng',url});
  else{await navigator.clipboard.writeText(url);notice('Đã sao chép đường dẫn VHD Daily')}
 }catch(e){if(e.name!=='AbortError')prompt('Sao chép đường dẫn',url)}
};
function navState(){
 const tab=location.pathname.endsWith('/ban-hoc.html')?'planner':location.hash==='#thanh-tich'?'badges':'journal';
 document.querySelectorAll('[data-tab]').forEach(a=>{if(a.dataset.tab===tab)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
}
navState();addEventListener('hashchange',navState);
