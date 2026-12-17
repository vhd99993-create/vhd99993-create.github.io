'use strict';
(()=>{
 const root=document.getElementById('hom-nay');
 if(!root)return;
 const el=id=>document.getElementById(id);
 const minute=60000,periods=[10,15,30,45,60];
 let total=15*minute;
 const room=el('room'),openRoom=el('open-room');
 const presets=['Làm 1 câu ĐGNL','Ôn 5 từ tiếng Anh','Giải 1 bài Vật lý','Tóm tắt bài vừa học trong 3 dòng','Làm lại 1 câu từng sai'];
 const localDate=new Intl.DateTimeFormat('sv-SE',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'Asia/Ho_Chi_Minh'});
 const day=()=>localDate.format(new Date());
 const ordinal=d=>Date.parse(d+'T00:00:00Z')/86400000;
 const monday=d=>ordinal(d)-(new Date(d+'T00:00:00Z').getUTCDay()+6)%7;
 const group=el('task-choice'),start=el('task-start'),done=el('task-done'),edit=el('choose-task');
 const timer=start.querySelector('time'),input=el('task-input'),msg=el('task-message');
 let key,owner,available=true,state,session;
 const fresh=d=>({day:d,task:presets[ordinal(d)%presets.length],remaining:total,total,end:null,days:[]});
 function load(){
  const d=day();total=15*minute;state=fresh(d);
  if(!available)return;
  try{
   const old=JSON.parse(localStorage.getItem(key));
   if(!old)return;
   if(periods.includes(old.total/minute))state.remaining=state.total=total=old.total;
   if(Array.isArray(old.days))state.days=[...new Set(old.days.filter(x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(ordinal(x))&&x<=d))].sort();
   if(old.day===d){
    if(typeof old.task==='string'&&old.task.trim())state.task=old.task.slice(0,96);
    if(Number.isFinite(old.remaining))state.remaining=Math.max(0,Math.min(total,old.remaining));
    if(Number.isFinite(old.end))state.end=old.end;
   }
  }catch{available=false}
 }
 function save(){
  if(!available)return;
  try{localStorage.setItem(key,JSON.stringify(state))}catch{available=false}
 }
 const complete=()=>state.days.includes(state.day);
 function stats(){
  const byWeek=new Map();let returned=false;
  state.days.forEach((d,i)=>{
   if(i&&ordinal(d)-ordinal(state.days[i-1])>=2)returned=true;
   const w=monday(d);byWeek.set(w,(byWeek.get(w)||0)+1);
  });
  return {returned,weekly:[...byWeek.values()].some(n=>n>=3),count:byWeek.get(monday(state.day))||0};
 }
 function refreshClock(){
  const remaining=state.end?Math.max(0,state.end-Date.now()):state.remaining;
  const sec=Math.ceil(remaining/1000);
  timer.textContent=String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');
  const fraction=Math.min(1,remaining/total);
  el('dial-time').textContent=complete()?'✓':timer.textContent;
  el('hand').setAttribute('stroke-dashoffset',String(100-fraction*100));
  el('room-time').textContent=timer.textContent;
  el('room-bar').value=fraction;
  if(state.end&&remaining===0){
   state.end=null;state.remaining=0;save();
   msg.textContent='Hết '+total/minute+' phút rồi. Nếu đã hoàn thành, hãy bấm “Đã xong”.';paint();
  }
 }
 function paint(){
  const finished=complete(),m=stats();
  root.classList.toggle('completed',finished);root.classList.toggle('timing',!!state.end);
  el('mission-label').textContent=finished?'Xong mục tiêu hôm nay!':'Hôm nay học gì?';
  el('current-task').textContent=state.task;
  el('week-sessions').textContent='Tuần này · '+m.count+' buổi';
  el('task-profile').textContent=available?'Lưu trên máy này':'Chỉ lưu tạm';
  edit.hidden=finished;start.hidden=finished;edit.disabled=start.disabled=done.disabled=false;
  start.querySelector('span').textContent=state.end?'Tạm dừng':state.remaining===0?'Thêm '+total/minute+' phút':state.remaining<total?'Tiếp tục':'Bắt đầu';
  start.querySelector('i').replaceWith(icon(state.end?'pause':'play'));
  timer.hidden=!state.end&&!state.remaining;
  done.querySelector('span').textContent=finished?'Hoàn tác':'Đã xong';
  done.querySelector('i').hidden=finished;
  el('after-study').hidden=!finished;
  openRoom.disabled=finished;
  openRoom.querySelector('span').hidden=finished;
  if(finished&&room.open)room.close();
  el('room-task').textContent=state.task;
  el('room-start').replaceChildren(icon(state.end?'pause':'play'),document.createTextNode(start.querySelector('span').textContent));
  el('room-message').textContent=msg.textContent;
  if(el('personal-awards')){
   el('personal-awards').hidden=false;
   for(const [id,earned] of [['return-award',m.returned],['weekly-award',m.weekly]]){
    const award=el(id);award.classList.toggle('earned',earned);
    award.querySelector('strong').textContent=earned?'Đã mở khóa':id==='weekly-award'?m.count+' / 3 buổi tuần này':'Chưa mở khóa';
   }
  }
  refreshClock();
 }
 function syncDay(){
  if(!state||!session)return;
  if(state.day!==day()){
   if(group.open)group.close();if(room.open)room.close();
   state={...fresh(day()),days:state.days};msg.textContent='';save();paint();
  }else if(state.end)refreshClock();
 }
 function choose(value){
  if(!state||complete())return;
  if(state.task!==value){
   state.task=value;state.end=null;state.remaining=total;
   msg.textContent='';save();paint();
  }
  group.close();
 }
 for(const text of presets){
  const option=document.createElement('button');option.textContent=text;option.className='button secondary';option.type='button';option.onclick=()=>choose(text);
  group.querySelector('.preset-list').append(option);
 }
 for(const minutes of periods){
  const option=document.createElement('button');option.type='button';option.textContent=minutes+'′';
  option.setAttribute('aria-label',minutes+' phút');option.className='button secondary';
  option.onclick=()=>{
   if(!session||complete())return;
   if(minutes*minute!==total){
    if((state.end||state.remaining!==total)&&!confirm('Đặt lại đồng hồ về '+minutes+' phút?'))return;
    state.remaining=state.total=total=minutes*minute;state.end=null;
    msg.textContent='';save();paint();
   }
   for(const b of el('durations').children)b.setAttribute('aria-pressed',b===option);
  };
  el('durations').append(option);
 }
 openRoom.onclick=()=>{
  if(!session||complete())return;
  document.querySelectorAll('video').forEach(v=>v.pause());
  room.showModal();el('room-start').focus();
 };
 el('room-start').onclick=()=>start.click();
 el('room-done').onclick=()=>done.click();
 el('room-close').onclick=()=>room.close();
 const previous=el('from-notes');
 function clearPrevious(){
  previous.hidden=true;previous.textContent='';previous.onclick=null;
 }
 group.onclose=clearPrevious;
 edit.onclick=()=>{
  clearPrevious();
  try{
   const yesterday=new Date((ordinal(day())-1)*86400000).toISOString().slice(0,10);
   const saved=JSON.parse(localStorage.getItem('vhd.notes.v1.'+(owner?'owner':'visitor')))?.[yesterday]?.next;
   if(typeof saved==='string'&&saved.trim()){
    const goal=saved.trim().slice(0,96);
    previous.textContent='Từ sổ tay hôm qua · '+goal;
    previous.hidden=false;previous.onclick=()=>choose(goal);
   }
  }catch{}
  for(const [i,b] of Array.from(el('durations').children).entries())b.setAttribute('aria-pressed',periods[i]*minute===total);
  input.value='';input.setCustomValidity('');
  for(const b of group.querySelectorAll('.preset-list button'))b.setAttribute('aria-pressed',b.textContent===state.task);
  el('change-hint').textContent=(state.end||state.remaining<total?'Đổi mục tiêu sẽ đặt lại đồng hồ. ':'')+'Mỗi ngày được tính một buổi, theo giờ Việt Nam. Mục tiêu không đăng lên nhật ký.';
  group.showModal();
 };
 el('task-close').onclick=()=>group.close();
 input.oninput=()=>input.setCustomValidity('');
 el('custom-goal').onsubmit=e=>{
  e.preventDefault();const v=input.value.trim();
  if(!v){input.setCustomValidity('Hãy nhập một việc bạn muốn làm.');input.reportValidity();return}
  choose(v);input.value='';
 };
 start.onclick=()=>{
  if(!session||complete())return;
  msg.textContent='';
  if(state.end){state.remaining=Math.max(0,state.end-Date.now());state.end=null}
  else{if(!state.remaining)state.remaining=total;state.end=Date.now()+state.remaining}
  save();paint();
 };
 done.onclick=()=>{
  if(!session)return;
  const before=stats();
  if(complete()){
   state.days=state.days.filter(d=>d!==state.day);msg.textContent='';state.remaining=total;
  }else{
   state.days.push(state.day);state.end=null;state.remaining=total;
   const after=stats(),earned=[];
   if(after.returned&&!before.returned)earned.push('Trở lại bàn học');
   if(after.weekly&&!before.weekly)earned.push('Ba buổi một tuần');
   msg.textContent=earned.length?'Mở khóa · '+earned.join(' · '):'';
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!document.body.classList.contains('still')){
    root.querySelector('.task-mark').animate([{transform:'scale(1)'},{transform:'scale(1.18) rotate(-8deg)'},{transform:'scale(1)'}],{duration:460});
   }
  }
  save();paint();
 };
 function conceal(){
  session=false;state=null;
  if(group.open)group.close();input.value='';msg.textContent='';
  el('current-task').textContent='Đang chọn mục tiêu…';el('week-sessions').textContent='';el('task-profile').textContent='';
  if(room.open)room.close();openRoom.disabled=true;
  el('room-task').textContent='';edit.disabled=start.disabled=done.disabled=true;
  if(el('personal-awards'))el('personal-awards').hidden=true;
 }
 let attempt=0;
 async function init(){
  const id=++attempt;
  try{
   const r=await fetch('./guest.json',{cache:'no-store'});if(!r.ok)throw Error();
   const info=await r.json();if(id!==attempt)return;
   owner=info.signedIn===true&&info.canUpload===true;
   key='vhd.focus.v1.'+(owner?'owner':'visitor');
   session=true;available=true;load();paint();
  }catch{
   if(id!==attempt)return;
   conceal();el('current-task').textContent='Chưa kết nối được. Hãy tải lại trang.';
  }
 }
 addEventListener('storage',e=>{if(session&&(e.key===key||e.key===null)){load();msg.textContent='';paint()}});
 addEventListener('pagehide',()=>{attempt++;conceal()});
 addEventListener('pageshow',e=>{if(e.persisted)init()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){syncDay();if(available)init()}});
 setInterval(syncDay,1000);init();
})();
