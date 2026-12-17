'use strict';
(()=>{
 const box=document.getElementById('exam');
 if(!box)return;
 const day=86400000,offset=7*3600000;
 const dateIndex=iso=>Date.parse(iso+'T00:00:00Z')/day;
 const stamp=(d,year=false)=>new Date(d*day).toISOString().slice(0,10).split('-').reverse().slice(0,year?3:2).join('/');
 const exams=[
  {name:'V-ACT',rounds:[['2027-03-28','Đợt 1'],['2027-05-23','Đợt 2']]},
  {name:'THPT',rounds:[['2027-06-11','THPT']]}
 ];
 // Vietnam 2027. Five dates at Lunar New Year, excluding the two days off in lieu.
 const rest=[
  ['Tết Dương lịch','2027-01-01'],
  ['Tết Nguyên đán','2027-02-04','2027-02-08'],
  ['Giỗ Tổ Hùng Vương','2027-04-16'],
  ['Ngày Chiến thắng','2027-04-30'],
  ['Quốc tế Lao động','2027-05-01']
 ];
 const tabs=Array.from(box.querySelectorAll('.exam-switch button'));
 const digits=box.querySelectorAll('.exam-digits b'),details=box.querySelector('dialog'),info=box.querySelector('#exam-days');
 const text=(selector,value)=>box.querySelector(selector).textContent=value;
 const key='vhd.exam.2027';
 let picked=0,rendered='',target=0;
 try{if(localStorage.getItem(key)==='thpt')picked=1}catch{}
 function render(today){
  const schedules=exams.map(({rounds},i)=>{
   const [iso,round]=rounds.find(([d])=>dateIndex(d)>=today)||rounds[rounds.length-1];
   const date=dateIndex(iso),days=Math.max(0,date-today-1);
   tabs[i].setAttribute('aria-pressed',String(picked===i));
   tabs[i].querySelector('small').textContent=today<date?days+' ngày':date===today?'Hôm nay':'Đã qua';
   return {date,days,round};
  });
  const {date,days,round}=schedules[picked];
  target=date*day-offset;
  box.dataset.exam=tabs[picked].dataset.examId;
  const name=picked===0?'V-ACT '+round.toLowerCase():'Tốt nghiệp THPT';
  text('.exam-date span',round+' · Dự kiến '+stamp(date,true));
  const rows=box.querySelector('#exam-breaks'),seen=new Set();
  rows.replaceChildren();
  for(const [label,from,to=from] of rest){
   const first=Math.max(today+1,dateIndex(from)),last=Math.min(date-1,dateIndex(to));
   const dates=[];
   for(let d=first;d<=last;d++)if(!seen.has(d)){seen.add(d);dates.push(d)}
   if(!dates.length)continue;
   const li=document.createElement('li'),count=document.createElement('b');
   const range=stamp(first)+(last===first?'':'–'+stamp(last));
   count.textContent=dates.length+' ngày';
   li.append(label+' ('+range+')',count);
   rows.append(li);
  }
  const net=days-seen.size;
  const status=today===date?'Hôm nay là ngày thi':today>date?'Mốc thi đã qua':days===0?'Ngày mai thi rồi':(net?'Còn '+net+' ngày ôn':'Không còn ngày ôn trọn vẹn');
  text('#exam-days strong',status);
  text('#exam-days small',days?(seen.size?'Đã trừ '+seen.size+' ngày lễ, Tết':'Không còn ngày lễ trước kỳ thi'):'Xem chi tiết');
  info.setAttribute('aria-label',status+'. Xem cách tính ngày ôn');
  text('#exam-period',name+' · Dự kiến '+stamp(date,true));
  rows.hidden=!seen.size;
  text('#exam-sum',days?days+' ngày − '+seen.size+' ngày nghỉ = '+net+' ngày ôn':status);
 }
 function tick(){
  const now=Date.now(),today=Math.floor((now+offset)/day),token=today+'-'+picked;
  if(rendered!==token){render(today);rendered=token}
  const secs=Math.max(0,Math.floor((target-now-1)/1000));
  [Math.floor(secs/86400),Math.floor(secs/3600)%24,Math.floor(secs/60)%60,secs%60].forEach((n,i)=>{
   const label=String(n).padStart(2,'0');
   if(digits[i].textContent!==label)digits[i].textContent=label;
  });
 }
 tabs.forEach((b,i)=>b.onclick=()=>{
  picked=i;tick();
  try{localStorage.setItem(key,b.dataset.examId)}catch{}
 });
 info.onclick=()=>{tick();details.showModal()};
 details.querySelector('button').onclick=()=>details.close();
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});
 window.addEventListener('pageshow',tick);
 tick();setInterval(()=>{if(!document.hidden)tick()},1000);
})();
