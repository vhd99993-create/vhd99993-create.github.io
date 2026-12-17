'use strict';
(()=>{
 const el=id=>document.getElementById(id);
 const html=document.documentElement,theme=el('theme');
 function showTheme(night){
  html.dataset.theme=night?'night':'day';
  theme.replaceChildren(icon(night?'daylight':'moon'));
  const label=night?'Chuyển sang chế độ sáng':'Chuyển sang chế độ tối';
  theme.setAttribute('aria-label',label);theme.title=label;
  document.querySelector('meta[name="theme-color"]').content=night?'#102827':'#fffdf8';
 }
 showTheme(html.dataset.theme==='night');
 theme.onclick=()=>{
  showTheme(html.dataset.theme!=='night');
  try{localStorage.setItem('vhd.theme',html.dataset.theme)}catch{}
 };
 addEventListener('storage',e=>{if(e.key==='vhd.theme')showTheme(e.newValue==='night')});
 if(el('vn-clock')){
  const clock=new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit'});
  const update=()=>el('vn-clock').textContent=clock.format(new Date());update();setInterval(update,10000);
  const lines=['Mình giữ chỗ cho bạn rồi. Học thôi!','Thử giải thích bài vừa học cho mình nghe nhé.','Đọc lại câu từng làm sai cùng mình nào.','Đến giờ duỗi vai và uống một ngụm nước rồi.','Bạn học thêm một chút, mình ngủ thêm một chút.','Hôm nay bạn nhớ nhất điều gì?'];
  let i=0,timeout;
  el('pet').onclick=()=>{
   el('cat-line').textContent=lines[i++%lines.length];
   clearTimeout(timeout);timeout=setTimeout(()=>el('cat-line').textContent='',5200);
  };
 }
 const dialog=document.createElement('dialog');dialog.id='notebook';dialog.setAttribute('aria-labelledby','notes-title');
 dialog.innerHTML=`<div class="split"><h2 id="notes-title">Sổ tay sau buổi học</h2><button class="round" aria-label="Đóng sổ tay" id="notes-close"></button></div>
  <p class="help">Chỉ lưu trong trình duyệt này. Nội dung không đăng lên web.</p>
  <p id="note-alert" role="status"></p>
  <form id="note-form" hidden>
   <div class="split"><input type="date" aria-label="Ngày ghi chép" id="note-date" required><select id="past-notes" aria-label="Xem lại ghi chép"></select></div>
   <label for="note-main">Hôm nay mình hiểu thêm điều gì?</label>
   <textarea id="note-main" rows="4" maxlength="1800" placeholder="Ghi lại bằng lời của mình…"></textarea>
   <label for="note-next">Lần tới mình sẽ…</label>
   <input id="note-next" autocomplete="off" maxlength="96" placeholder="Một việc cụ thể để dễ bắt đầu lại">
   <div class="split"><button type="button" id="note-remove" hidden>Xóa ghi chép</button><button class="button primary" type="submit">Lưu ghi chép</button></div>
  </form>`;
 document.body.append(dialog);
 const form=el('note-form'),date=el('note-date'),past=el('past-notes'),note=el('note-main'),next=el('note-next'),status=el('note-alert'),remove=el('note-remove');
 let key,selected,notes={},opening=0;
 const day=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'}).format(new Date());
 function read(){
  const obj=JSON.parse(localStorage.getItem(key)||'{}');
  return obj&&typeof obj==='object'&&!Array.isArray(obj)?obj:{};
 }
 function entry(d){
  date.value=selected=d;
  note.value=notes[d]?.text||'';next.value=notes[d]?.next||'';remove.hidden=!notes[d];
  past.replaceChildren(new Option('Đã lưu ('+Object.keys(notes).length+')',''),new Option('Hôm nay',day()));
  for(const dt of Object.keys(notes).sort().reverse())past.add(new Option(dt.split('-').reverse().join('/'),dt));
  status.textContent='';
 }
 function dirty(){
  return !form.hidden&&(note.value!==(notes[selected]?.text||'')||next.value!==(notes[selected]?.next||''));
 }
 function allowExit(){return !dirty()||confirm('Bỏ phần thay đổi chưa lưu?')}
 function switchTo(d){
  if(!d||d>day()||!allowExit()){date.value=selected;past.value='';return}
  entry(d);
 }
 date.onchange=()=>switchTo(date.value);past.onchange=()=>switchTo(past.value);
 function persist(deleting){
  try{
   const data=read();
   if(JSON.stringify(notes[selected])!==JSON.stringify(data[selected])){
    status.textContent='Ghi chép này vừa thay đổi ở tab khác. Hãy sao chép phần mới trước khi mở lại sổ.';return;
   }
   if(deleting)delete data[selected];else data[selected]={text:note.value.trim(),next:next.value.trim()};
   localStorage.setItem(key,JSON.stringify(data));notes=data;entry(selected);
   status.textContent=deleting?'Đã xóa ghi chép.':'Đã lưu trên máy này.';
  }catch{status.textContent='Không thể lưu. Hãy kiểm tra bộ nhớ trình duyệt.'}
 }
 form.onsubmit=e=>{
  e.preventDefault();if(!selected||selected!==date.value)return;
  if(!note.value.trim()&&!next.value.trim()){status.textContent='Hãy viết ít nhất một dòng.';return}
  persist(false);
 };
 remove.onclick=()=>{if(confirm('Xóa ghi chép ngày '+selected.split('-').reverse().join('/')+'?'))persist(true)};
 el('notes-close').append(icon('close'));
 el('notes-close').onclick=()=>{if(allowExit())dialog.close()};
 dialog.oncancel=e=>{if(!allowExit())e.preventDefault()};
 function reset(){opening++;form.hidden=true;form.reset();past.replaceChildren();notes={};key=selected=null;status.textContent=''}
 dialog.onclose=reset;addEventListener('pagehide',()=>{if(dialog.open)dialog.close();reset()});
 async function open(){
  reset();const ticket=opening;
  document.querySelectorAll('video').forEach(v=>v.pause());
  dialog.showModal();status.textContent='Đang mở sổ…';
  try{
   const r=await fetch('./guest.json',{cache:'no-store'});if(!r.ok)throw Error();
   const s=await r.json();if(ticket!==opening||!dialog.open)return;
   key='vhd.notes.v1.'+(s.signedIn&&s.canUpload?'owner':'visitor');
   notes=read();date.max=day();form.hidden=false;entry(day());
  }catch{if(ticket===opening)status.textContent='Chưa mở được sổ. Hãy kiểm tra kết nối và quyền lưu trữ.'}
 }
 document.querySelectorAll('.notes-open').forEach(button=>button.addEventListener('click',open));
})();
