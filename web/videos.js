'use strict';

const $ = selector => document.querySelector(selector);
const dateTimeZone = 'Asia/Ho_Chi_Minh';
const labelDay = new Intl.DateTimeFormat('vi-VN', {
  timeZone: dateTimeZone, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
});
const compactDate = new Intl.DateTimeFormat('vi-VN', {
  timeZone: dateTimeZone, day: '2-digit', month: '2-digit',
});
const maxSize = 1024 ** 3;
const feedStatus = $('#feed-status');
function element(tag, text, className) {
  const item = document.createElement(tag);
  if (text) item.textContent = text;
  if (className) item.className = className;
  return item;
}

function dateObject(date) {
  return new Date(date + 'T12:00:00+07:00');
}

async function fetchJson(url, options) {
  const response = await fetch(url, options);
  const raw = response.headers.get('Content-Type')?.includes('application/json');
  const result = raw ? await response.json() : null;
  if (!response.ok || !result) {
    throw new Error(result?.error || 'Máy chủ chưa phản hồi. Hãy thử lại.');
  }
  return result;
}

const zoneDay=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:dateTimeZone}).format(new Date());
let feed={today:zoneDay(),items:[]},all=[],visible=[],best=0,week=0,dayFilter='',monthly,likedOnly=false;
const get=(key,defaultValue)=>{try{return JSON.parse(localStorage.getItem('daily-'+key))??defaultValue}catch{return defaultValue}};
const put=(key,v)=>{try{localStorage.setItem('daily-'+key,JSON.stringify(v))}catch{notice('Trình duyệt không lưu được tùy chọn.')}};
const likes=new Set(get('likes',[]));
let goal=Number(get('goal',5)),layout=get('layout','grid');
const pad=n=>String(n).padStart(2,'0'),duration=n=>(n>=3600?Math.floor(n/3600)+':':'')+pad(Math.floor(n/60)%60)+':'+pad(n%60);
const dayIndex=d=>Math.floor(Date.parse(d)/86400000);
const short=d=>d.slice(8)+'/'+d.slice(5,7);
const vietnameseDate=d=>labelDay.format(dateObject(d)).replace(/, (\d{4})$/, ' năm $1').replace(/^./,c=>c.toUpperCase());
const dayName=d=>['CN','T2','T3','T4','T5','T6','T7'][dateObject(d).getUTCDay()];
const prompts=['Giải thích một công thức bằng ví dụ đời thường trong 60 giây.','Quay lại cách bạn sửa một lỗi sai trong bài vừa làm.','Đóng sách lại và kể ba điều bạn còn nhớ từ buổi học.','Chọn một câu khó, quay riêng bước đầu tiên để giải câu đó.','So sánh hai khái niệm bạn từng hay nhầm.','Giả sử một người bạn nghỉ học, bạn sẽ giảng lại phần nào trước?','Chỉ vào trang vở hôm nay và nói điều bạn tự hào nhất.','Đặt một câu hỏi cho chính mình rồi trả lời mà không nhìn vở.','Quay góc bàn trước và sau khi hoàn thành một bài tập.','Nêu một điều bạn muốn tìm hiểu kỹ hơn vào ngày mai.'];
function promptText(){return prompts[get('idea-'+feed.today,dayIndex(feed.today)%prompts.length)]}
function button(label,fn,cls='button secondary',symbol){
 const b=element('button',label,cls);b.type='button';b.onclick=fn;
 if(symbol)b.prepend(icon(symbol));return b;
}
function symbolButton(label,name,fn,cls='round'){
 const b=button('',fn,cls,name);b.setAttribute('aria-label',label);b.title=label;return b;
}
const popup=$('#popup'),body=$('#pop-body');
function modal(title,...nodes){
 $('#pop-title').textContent=title;body.replaceChildren(...nodes);if(!popup.open)popup.showModal();
}
$('#close').onclick=()=>popup.close();
popup.onclick=e=>{if(e.target===popup&&e.clientX!==0){const r=popup.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)popup.close()}};
function idea(){
 const row=element('div','','quick'),a=element('a','Quay video','button primary');
 a.href='./studio?quay=1';a.prepend(icon('camera'));a.onclick=()=>popup.close();
 row.append(a,button('Đổi gợi ý',()=>{put('idea-'+feed.today,(prompts.indexOf(promptText())+1)%prompts.length);idea()}));
 modal('Gợi ý quay hôm nay',element('p',promptText(),'prompt'),row);
}
$('#idea').onclick=idea;
function toggleMotion(paused){
 document.body.classList.toggle('still',paused);
 const b=$('#motion');b.replaceChildren(icon(paused?'play':'pause'));
 b.title=paused?'Bật chuyển động':'Tạm dừng chuyển động';b.setAttribute('aria-label',b.title);
}
toggleMotion(get('pause',false)||matchMedia('(prefers-reduced-motion:reduce)').matches);
$('#motion').onclick=()=>{const pause=!document.body.classList.contains('still');put('pause',pause);toggleMotion(pause)};
for(let i=0;i<24;i++)$('#motes').append(element('b'));
function celebrate(){
 notice('Đã thắp lửa hôm nay!');if(document.body.classList.contains('still'))return;
 const burst=element('div','','confetti');document.body.append(burst);
 for(let i=0;i<48;i++){const c=element('b');burst.append(c);c.animate([{transform:'translate('+Math.random()*100+'vw,-3vh) rotate(0deg)'},{transform:'translate('+Math.random()*100+'vw,104vh) rotate(650deg)'}],{duration:1400+Math.random()*1500,delay:Math.random()*400})}
 setTimeout(()=>burst.remove(),3500);
}
function weekGoal(){
 $('#goal-count').textContent=week+' / '+goal+' ngày';
 $('#goal-bar').max=goal;$('#goal-bar').value=Math.min(week,goal);
 $('#goal').classList.toggle('won',week>=goal);
}
$('#goal').onclick=()=>{
 const row=element('div','','choices');
 for(let i=1;i<=7;i++){
  const b=button(i,()=>{goal=i;put('goal',goal);weekGoal();popup.close();notice('Mục tiêu mới · '+i+' ngày mỗi tuần')});
  b.setAttribute('aria-pressed',i===goal);row.append(b);
 }
 modal('Mục tiêu tuần',element('p','Bạn muốn đăng video vào bao nhiêu ngày mỗi tuần? Tính từ thứ Hai đến Chủ nhật, theo giờ Việt Nam.'),row,element('p','Mục tiêu được lưu riêng trên trình duyệt này.','help'));
};
function stats(){
 const dates=[...new Set(feed.items.map(v=>v.date))].sort();
 best=0;let previous,chain=0;
 for(const d of dates){const n=dayIndex(d);chain=n===previous+1?chain+1:1;previous=n;best=Math.max(best,chain)}
 const today=feed.today,mon=dayIndex(today)-(dateObject(today).getUTCDay()+6)%7;
 week=new Set(all.filter(v=>dayIndex(v.date)>=mon&&v.date<=today).map(v=>v.date)).size;
 $('#today span').textContent=vietnameseDate(today);
 $('#streak-number').textContent=feed.streak;$('#best').textContent=best;
 $('#daily-status').textContent=dates.includes(today)?'Lửa hôm nay đã sáng. Hẹn ngày mai nhé!':'Mỗi ngày một video, mỗi ngày một chút tiến bộ.';
 $('#week').replaceChildren(...feed.dates.map(({date,lit})=>{
  const li=element('li'),b=button('',()=>filterDate(date),'day'+(lit?' lit':'')+(date===today?' current':''));
  b.setAttribute('aria-label',labelDay.format(dateObject(date))+(lit?' · Có nhật ký':' · Chưa có video'));
  const circle=element('span',Number(date.slice(-2)));
  if(lit){const img=element('img');img.src='./fire.svg';img.alt='';circle.replaceChildren(img)}
  b.append(element('small',dayName(date)),circle);li.append(b);return li;
 }));weekGoal();
 const awards=[['Khởi đầu','video',1,all.length],['Giữ lửa','ngày liên tiếp',3,best],['Bền bỉ','ngày liên tiếp',7,best],['Nhà sáng tạo','video',15,all.length],['Vượt giới hạn','ngày liên tiếp',14,best],['Một tháng ghi hình','video',30,all.length],['Ống kính vàng','video',50,all.length],['Trăm buổi học','video',100,all.length]];
 showJourney(today,mon,awards);
 $('#milestones').replaceChildren(...awards.map(([name,unit,target,n])=>{
  const got=n>=target,card=element('article','','award'+(got?' earned':''));
  card.append(icon(got?'medal':'lock'),element('h3',name),element('p',got?'Đạt '+target+' '+unit:n+' / '+target+' '+unit));return card;
 }));
}
function showJourney(today,mon,awards){
 const map=$('#activity-map'),totals=new Map(),summary=$('.activity .summary');
 for(const video of all)totals.set(video.date,(totals.get(video.date)||0)+1);
 const start=mon-77,days=[...totals.keys()].filter(d=>dayIndex(d)>=start&&d<=today);
 const stats=[['Ngày có video',days.length],['Video đã đăng',days.reduce((sum,d)=>sum+totals.get(d),0)],['Huy hiệu video',awards.filter(a=>a[3]>=a[2]).length+' / '+awards.length]];
 summary.replaceChildren(...stats.map(([label,value])=>{
  const box=element('div');box.append(element('strong',value),element('span',label));return box;
 }));
 map.replaceChildren();
 const isoAt=j=>new Date((start+j)*86400000).toISOString().slice(0,10);
 $('#activity-range').textContent=short(isoAt(0))+' – '+short(today);
 for(let j=0;j<7;j++)map.append(element('small',dayName(isoAt(j))));
 for(let j=0;j<84;j++){
  const date=isoAt(j);
  const n=totals.get(date)||0;
  const label=short(date)+' · '+n+' video';
  const square=n?button('',()=>filterDate(date),'record-day') :element('span');
  if(date===today)square.classList.add('now');
  if(date>today)square.classList.add('future');
  else if(n>1)square.classList.add('multiple');
  square.title=label;
  if(n)square.setAttribute('aria-label',label);
  map.append(square);
 }
}
function route(scroll=true){
 const open=location.hash==='#thanh-tich';$('#badges').hidden=!open;
 if(scroll&&(open||location.hash==='#nhat-ky'))$(open?'#badges':'#nhat-ky').scrollIntoView();
}
window.addEventListener('hashchange',()=>route());
function filterDate(d){
 dayFilter=d;likedOnly=false;unfinished=false;$('#query').value='';if(popup.open)popup.close();render();
 if(location.hash!=='#nhat-ky')location.hash='nhat-ky';else route();
}
function calendar(){
 const y=monthly.getUTCFullYear(),m=monthly.getUTCMonth();
 const label=element('strong','Tháng '+(m+1)+' · '+y),row=element('div','','split');
 row.append(symbolButton('Tháng trước','prev',()=>{monthly.setUTCMonth(m-1);calendar()}),label,symbolButton('Tháng sau','next',()=>{monthly.setUTCMonth(m+1);calendar()}));
 const grid=element('div','','calendar');
 for(let s of ['T2','T3','T4','T5','T6','T7','CN'])grid.append(element('small',s));
 for(let i=0;i<(monthly.getUTCDay()+6)%7;i++)grid.append(element('span'));
 for(let n=1;n<=new Date(Date.UTC(y,m+1,0)).getUTCDate();n++){
  const d=y+'-'+pad(m+1)+'-'+pad(n),active=all.some(v=>v.date===d),b=button(n,()=>filterDate(d),'round');
  b.disabled=!feed.items.some(v=>v.date===d);b.classList.toggle('available',active);
  b.setAttribute('aria-label',short(d)+(active?' · Có video':b.disabled?'':' · Riêng tư'));grid.append(b);
 }
 modal('Lịch học',row,grid,element('p','Ngày màu cam có video. Chọn một ngày để xem nhật ký.','help'),button('Xem tất cả',()=>filterDate('')));
}
$('#dates').onclick=()=>{monthly=new Date((dayFilter||feed.today).slice(0,7)+'-01T12:00Z');calendar()};
const lengths=[359,61,202,192,161,1287,759,285,530,403,1251,705,278,310,704,2049];
const savedPositions=get('watch-positions',{});
const positions=savedPositions&&typeof savedPositions==='object'&&!Array.isArray(savedPositions)?savedPositions:{};
let oldest=false,unfinished=false;
function updateContinue(){
 $('#continue').hidden=!unfinished&&!all.some(v=>positions[v.mirror||v.id]);
 $('#continue').setAttribute('aria-pressed',unfinished);
}
function trackPlayback(id,video,media,play){
 const mark=element('span','','watch-position');
 const bar=element('progress','','watch-progress');bar.max=1;
 media.append(bar,mark);
 function draw(){
  const data=positions[id];mark.hidden=bar.hidden=!data;
  if(!data){play.setAttribute('aria-label','Phát '+video.getAttribute('aria-label'));return}
  bar.value=Math.min(1,data.t/data.length);
  mark.textContent='Xem tiếp · '+duration(Math.floor(data.t));
  play.setAttribute('aria-label','Xem tiếp '+video.getAttribute('aria-label')+' từ '+duration(Math.floor(data.t)));
 }
 draw();
 let last=0;
 function save(){
  const t=video.currentTime,length=video.duration;
  if(!Number.isFinite(length)||!length||video.seeking)return;
  if(video.ended||t>=length-2||t<3)delete positions[id];
  else positions[id]={t,length};
  try{localStorage.setItem('daily-watch-positions',JSON.stringify(positions))}catch{}
  draw();updateContinue();
 }
 function resume(){
  const t=Number(positions[id]?.t);
  if(t>=3&&Number.isFinite(video.duration)&&t<video.duration-2&&video.currentTime<1)video.currentTime=t;
 }
 video.addEventListener('loadedmetadata',resume,{once:true});
 video.addEventListener('timeupdate',()=>{if(!video.paused&&Date.now()-last>3500){last=Date.now();save()}});
 video.addEventListener('seeked',save);video.addEventListener('pause',save);video.addEventListener('ended',save);
}
function entry(v){
 const card=element('article','','entry'),media=element('div','','media'),id=v.mirror||v.id;
 const title=element('h3',v.title),text=element('div','','info'),meta=element('p',vietnameseDate(v.date));
 text.append(title,meta);
 if(v.link){const a=element('a','Mở video','button secondary');a.href=v.link;a.target='_blank';a.rel='noopener noreferrer';media.append(a)}
 else{
  const video=element('video');video.src='https://vhd-daily.nam6-3497.chatgpt.site'+(v.mirror?'/watch/'+v.mirror:'/media/'+encodeURIComponent(v.id));
  video.playsInline=true;video.preload='none';video.setAttribute('aria-label',v.title);
  const play=symbolButton('Phát '+v.title,'play',async()=>{try{await video.play()}catch{video.controls=true;media.classList.add('playing')}},'watch');
  const time=element('span','','length');
  if(Number.isInteger(v.poster)&&lengths[v.poster]){video.poster='https://vhd-daily.nam6-3497.chatgpt.site/frame-'+v.poster+'.webp';time.textContent=duration(lengths[v.poster])}
  else{
   media.classList.add('buffering');
   const preview=element('div','','placeholder');
   preview.setAttribute('aria-hidden','true');
   preview.append(element('span',short(v.date)));
   media.append(preview);
   video.addEventListener('loadeddata',()=>{preview.remove();media.classList.remove('buffering')},{once:true});
   video.onloadedmetadata=()=>{if(Number.isFinite(video.duration))time.textContent=duration(Math.floor(video.duration))};
   if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(([item])=>{
     if(item.isIntersecting){observer.disconnect();if(video.paused&&video.readyState===0)video.preload='metadata'}
    },{rootMargin:'180px'});
    observer.observe(video);
    video.stopObserving=()=>observer.disconnect();
   }else video.preload='metadata';
  }
  video.onplay=()=>{document.querySelectorAll('.entry video').forEach(x=>{if(x!==video)x.pause()});video.controls=true;media.classList.add('playing')};
  video.onended=()=>{video.controls=false;media.classList.remove('playing')};
  video.onerror=()=>{const a=element('a','Tải video để xem','button secondary');a.download=v.title;a.href=video.src;media.replaceChildren(a)};
   if(v.music!==false && typeof attachScore==='function')attachScore(video,play,text);
   media.append(video,play,time);
   trackPlayback(id,video,media,play);
 }
 const heart=symbolButton('Yêu thích · '+v.title,'heart',()=>{
  if(likes.has(id))likes.delete(id);else likes.add(id);put('likes',[...likes]);
  heart.setAttribute('aria-pressed',likes.has(id));if(likedOnly)render();
 });
 heart.setAttribute('aria-pressed',likes.has(id));card.append(media,text,heart);
 if(typeof videoReviews!=='undefined')videoReviews.attach(card,text,id,v.title);
 return card;
}
function render(){
 updateContinue();
 $('#order').setAttribute('aria-pressed',oldest);
 $('#order').title=oldest?'Xem video mới nhất trước':'Xem video cũ nhất trước';
 $('#order').setAttribute('aria-label',$('#order').title);
 $('#favorites').setAttribute('aria-pressed',likedOnly);
 $('#filter').hidden=!dayFilter;$('#filter').textContent=dayFilter?'Bỏ lọc · '+short(dayFilter):'';
 const q=$('#query').value.trim().toLowerCase();
 visible=all.filter(v=>(!dayFilter||dayFilter===v.date)&&(!likedOnly||likes.has(v.mirror||v.id))&&[v.title.toLowerCase(),short(v.date),v.date].some(t=>t.includes(q)));
 if(unfinished)visible=visible.filter(v=>positions[v.mirror||v.id]);
 $('#count').textContent=visible.length;
 if(oldest)visible.reverse();
 document.querySelectorAll('.entry video').forEach(v=>{v.stopObserving?.();v.stopMusic?.();v.pause()});
 $('#video-entries').replaceChildren(...visible.map(entry));feedStatus.hidden=!!visible.length;
 if(!visible.length)feedStatus.textContent=dayFilter&&feed.items.some(v=>v.archived&&v.date===dayFilter)?'Ngày này có nhật ký riêng tư.':likedOnly?'Chạm vào trái tim dưới video để lưu vào danh sách yêu thích trên máy này.':'Chưa có video phù hợp.';
 if(!visible.length&&unfinished)feedStatus.textContent='Không có video đang xem dở phù hợp. Bấm lại biểu tượng đồng hồ để xem tất cả.';
}
$('#order').onclick=()=>{oldest=!oldest;render();notice(oldest?'Video cũ nhất trước':'Video mới nhất trước')};
$('#continue').onclick=()=>{unfinished=!unfinished;if(unfinished){likedOnly=false;dayFilter='';$('#query').value=''}render();notice(unfinished?'Video đang xem dở':'Tất cả video')};
addEventListener('pagehide',()=>document.querySelectorAll('.entry video').forEach(v=>v.pause()));
$('#filter').onclick=()=>filterDate('');
$('#favorites').onclick=()=>{likedOnly=!likedOnly;dayFilter='';render()};
$('#search-toggle').onclick=()=>{
 const input=$('#query');input.hidden=!input.hidden;$('#search-toggle').setAttribute('aria-expanded',!input.hidden);
 if(input.hidden){input.value='';render()}else input.focus();
};
$('#query').oninput=render;
function showLayout(l){
 layout=l;$('#video-entries').classList.toggle('rows',l==='list');
 for(const v of ['list','grid'])$('#'+v).setAttribute('aria-pressed',l===v);
}
for(const v of ['list','grid'])$('#'+v).onclick=()=>{showLayout(v);put('layout',v)};
showLayout(layout);
async function loadFeed(){
 try{
  const result=await fetchJson('./feed.json');
  while(result.cursor){const more=await fetchJson('./feed.json?cursor='+encodeURIComponent(result.cursor));result.items.push(...more.items);result.cursor=more.cursor}
  feed=result;if(document.querySelector('meta[name=vhd-mode]').content==='static')refreshCalendar(feed);all=feed.items.filter(v=>!v.archived&&(v.mirror||v.link||v.id));
  stats();render();
 }catch(e){feedStatus.hidden=false;feedStatus.replaceChildren(element('span','Không tải được nhật ký. '),button('Thử lại',()=>loadFeed()))}
}
loadFeed().then(()=>{route();if(typeof videoReviews!=='undefined')videoReviews.returnToVideo()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&zoneDay()!==feed.today)loadFeed()});


function refreshCalendar(data){
 const d=zoneDay();
 if(d===data.today)return;
 const dates=new Set(data.items.map(i=>i.date)),on=k=>new Date(Date.parse(d+'T00:00:00Z')-k*86400000).toISOString().slice(0,10);
 data.today=d;data.streak=0;
 for(let k=dates.has(d)?0:1;dates.has(on(k));k++)data.streak++;
 data.dates=Array.from({length:7},(_,i)=>({date:on(6-i),lit:dates.has(on(6-i))}));
}
