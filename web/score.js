'use strict';
// Nắng bên cửa sổ — syncopated keys, bass and brushed drums in D major, 104 bpm.
const attachScore=(()=>{
 const chords=[
  [38,57,61,64,66],[37,57,59,64,68],[35,54,57,62,66],[33,52,57,61,64],
  [31,50,54,59,62],[30,50,57,61,66],[28,52,55,59,62],[33,52,55,59,64],
  [38,54,57,61,64],[37,52,57,59,64],[35,54,57,62,66],[30,52,57,61,66],
  [31,50,54,59,62],[28,52,55,59,66],[33,52,57,59,64],[38,50,57,61,66]
 ];
 const tune=[
  [69,0,0,66,64,0,0,0],[0,0,64,0,68,0,69,0],[71,0,0,69,66,0,0,0],[64,0,0,0,0,0,0,0],
  [62,0,66,0,69,0,0,71],[69,0,0,0,66,0,0,0],[64,0,0,62,59,0,0,0],[0,0,61,0,64,0,0,0],
  [66,0,0,69,73,0,0,0],[71,0,0,69,64,0,0,0],[62,0,66,0,69,0,71,0],[73,0,0,0,69,0,0,0],
  [71,0,69,0,66,0,0,0],[64,0,0,62,59,0,0,0],[61,0,64,0,69,0,0,0],[66,0,0,64,62,0,0,0]
 ];
 // Each score has a 16-bar verse and hook. Dots are rests, digits are scale degrees.
 const deck=[
  {name:'Nắng bên cửa sổ',bpm:104},
  {name:'Bình minh trên mây',style:'trance',bpm:138,key:60,
   harmony:'6415641541564255',kick:'x.x.x.x.',snare:'..x...x.',bass:'.1.1.1.1',keys:'x...x...',
   wave:[1,.28,.24,.14,.04],tail:2.32,
   line:'3..68.9. 8..64... 5.3.5.8. 9...7.5. 6..39.8. 6.4.8..6 5..38..9 7...5... 4.6.8..9 8..539.. 7.5.9..7 6...3.6. 8.6.4..6 9.6.4.2. 5..72..5 7....9..'},
  {name:'Mật mã 0 giờ',style:'electro',bpm:128,key:57,
   harmony:'6634662543624155',kick:'x.x.x.xx',snare:'..x...x.',bass:'1.2.15.2',keys:'...x...x',
   wave:[1,.48,.12,.075],tail:.62,
   line:'6.63..8. .936..6. 7.75..3. 4..648.. 3.36..8. .86.9.6. 4.24..6. 5..75..2 6.86.84. 5..73.57 6.83..9. 6..42.6. 8.64.68. 5..38.53 7.59.75. 2..572..'},
  {name:'Pixel chạy đua',style:'arcade',bpm:150,key:62,
   harmony:'1425146515342645',kick:'x..xx...',snare:'..x...x.',bass:'1.2.1.5.',keys:'..x...x.',
   wave:[1,.04,.28,.018,.11],tail:.51,
   line:'135.8.53 468.6.4. 246.9.64 575.2... 358.9.85 468.6.48 693.6.83 575.2.57 835.835. 975.752. 357.5.73 486.4.64 246.42.6 386.93.6 864.68.4 579.75..'},
  {name:'Gió qua ban công',style:'afro',bpm:119,key:64,
   harmony:'6251625143562451',kick:'x..x..x.',snare:'...x..x.',bass:'1..5..2.',keys:'.x..x..x',
   wave:[1,.25,.037,.24],tail:1.02,
   line:'3..6..8. .4.26.4. 5..7..2. .3.58... 6..9..8. .6.42.6. 7..5..9. .8.53..1 4..8..6. .5.37.5. 2..5..7. .6.83.6. 4..2..6. .8.64.8. 7..95..2 3..1....'},
  {name:'Đường đua cực quang',style:'liquid',bpm:174,key:59,
   harmony:'4615461526312451',kick:'x....x..',snare:'..x...x.',bass:'1...52..',keys:'x..x..x.',
   wave:[1,.17,.075,.036],tail:2.75,
   line:'8...4..6 9..86... 5...3.8. 7..52... 6...4..8 9..63... 5.8.3..5 7....9.. 6..4.2.. 3..6.8.. 7..5.3.. 5...8..9 6..42.6. 4..68..9 7.5..2.. 1.......'},
  {name:'Hẹn lúc tan trường',style:'bounce',bpm:124,key:63,
   harmony:'1564152445362451',kick:'x.x.x.x.',snare:'..x...x.',bass:'..21.1.5',keys:'.x.x.x.x',
   wave:[1,.36,.14],tail:.98,
   line:'5.3..1.3 2.5..7.. 3.6..8.9 8..64.6. 5.8..5.3 2.7..5.. 4.6..2.4 6..48.6. 8..64..8 9..75.2. 3..57..5 6..38.9. 6.4..2.6 4.8..6.. 5.79..75 8...3...'},
  {name:'Chuyến tàu đêm',style:'tech',bpm:130,key:58,
   harmony:'6264626414536245',kick:'x.x.x.x.',snare:'..x...x.',bass:'.11..12.',keys:'...x..x.',
   wave:[1,.07,.16,.18,.08],tail:.68,
   line:'6..6.36. 2..4..6. 6..8.63. 4..6..4. 6..6.39. 2..4..9. 8..6.36. 4..1..6. 3..5.85. 4..6..8. 7..9.75. 3..5..7. 6..3.68. 9..4..2. 8..6.48. 7..5..2.'},
  {name:'Chạm đích',style:'festival',bpm:136,key:61,
   harmony:'1645162545164251',kick:'x.x.x.x.',snare:'..x...x.',bass:'1..21.5.',keys:'x..x.x..',
   wave:[1,.32,.21,.12],tail:1.7,
   line:'8.53.5.. 6.39.8.. 6.41.4.6 7..52.57 8.53.5.. 6.38.9.. 6.42.4.6 7..59.75 8.86..48 9.97..57 8.85..35 6.63..68 8..64.8. 6..42.6. 7..59.7. 8...5...'},
  {name:'Thành phố neon',style:'house',bpm:126,key:60,
   harmony:'6415641545164565',kick:'x.x.x.x.',snare:'..x...x.',bass:'.1.1.1.2',keys:'.x...x.x',
   wave:[1,.38,.18,.09],tail:1.14,
   line:'6.8.9.85 6..54.3. 3.58..95 7.5.2... 6.8.9.83 4.6.8.9. 8..53..2 5.7.9... 8.86.5.6 9..75.79 8.5.3..5 6..89.86 4.68..96 5.79..57 6.39.8.6 7..5.2..'},
  {name:'Sóng mùa hè',style:'tropical',bpm:116,key:62,
   harmony:'1546154645164251',kick:'x...x..x',snare:'..x...x.',bass:'1..51.2.',keys:'..x..x..',
   wave:[1,.08,.29,.04],tail:.83,
   line:'3..55.8. 7.5..2.. 4.6..86. 3..2.1.. 3.5..8.9 7..52..3 4.6.8..6 5.3.6... 8.6..4.6 7..59..7 8..35.89 6.3..2.. 4.6.8.96 4..26..4 5.7..2.3 1...5...'},
  {name:'Đường chân trời',style:'retro',bpm:114,key:57,
   harmony:'6345634515461455',kick:'x...x...',snare:'..x...x.',bass:'12121212',keys:'x...x...',
   wave:[1,.27,.17,.08,.04],tail:2.3,
   line:'6...38.. 7..53... 4..61.8. 7...5... 6..386.. 7..59... 8...6.4. 2..57... 3.5.8..9 7..5..72 4.6.8..6 3...2... 5..38.95 6..48.64 5.7.9..7 2...5...'},
  {name:'Bứt tốc',style:'breaks',bpm:168,key:63,
   harmony:'6465646515464525',kick:'x....x..',snare:'..x...x.',bass:'1....1..',keys:'x..x....',
   wave:[1,.12,.32,.05],tail:1.85,
   line:'6.3..6.8 4...6.4. 3.6..8.9 7...5... 6.8..9.8 6...48.. 3.6..8.3 5...2..7 8..53.58 9.7..5.. 6..84.86 3.2..3.. 4..68.96 7..59.75 6...42.. 5..79...'},
  {name:'Mèo đi disco',style:'disco',bpm:122,key:59,
   harmony:'2415241525342511',kick:'x.x.x.x.',snare:'..x...x.',bass:'1.251.2.',keys:'.x.x..x.',
   wave:[1,.43,.08,.18],tail:.77,
   line:'2.46.4.2 .684..4. 3.53..85 .572.5.. 2.64.2.4 .864..6. 5.83.5.8 7..52.57 6.42.6.4 5.79..7. 3.57.3.5 6..84.68 9.64.6.9 7..52.57 8.53.5.3 1..3.5..'},
  {name:'Vệt sao băng',style:'future',bpm:144,key:61,
   harmony:'4165416523654156',kick:'x..x..x.',snare:'....x...',bass:'1..2..1.',keys:'x..x..x.',
   wave:[1,.15,.09,.02],tail:2.6,
   line:'4...6.8. 5..3..5. 6...9.83 2..57... 8.6..4.. 5.3..1.. 6.3..89. 7...5... 9..64.26 7..53.57 8..63.68 9..75.2. 4.6..8.. 3.5..8.. 7..59.75 6.......'},
  {name:'Phố sau mưa',style:'garage',bpm:132,key:58,
   harmony:'6253625345164255',kick:'x..x.x..',snare:'..x...x.',bass:'1..2.5..',keys:'.x..x..x',
   wave:[1,.09,.2,.08],tail:1.05,
   line:'6..3.8.6 4.2..64. 5..72..5 3.5..7.. 6..8.9.8 6.4..24. 7.5..9.7 3..57... 8..64.68 7..52.57 8..53..5 6..38.96 4..68..4 2.4..64. 5..79.75 2...5...'}
 ];
 const scale=[0,2,4,5,7,9,11];
 const pitch=(song,d)=>song.key+scale[(d-1)%7]+12*Math.floor((d-1)/7);
 for(const song of deck)if(song.line)song.line=song.line.split(' ');
 let queue=[],last=-1;
 const storageKey='vhd-mix-17';
 try{
  const saved=JSON.parse(sessionStorage.getItem(storageKey));
  if(saved&&deck[saved.last]&&Array.isArray(saved.queue)&&saved.queue.length<deck.length&&
    saved.queue.every(i=>Number.isInteger(i)&&deck[i]&&i!==saved.last)&&new Set(saved.queue).size===saved.queue.length){
   queue=saved.queue;last=saved.last;
  }
 }catch{}
 function draw(){
  if(!queue.length){
   queue=deck.map((_,i)=>i);
   for(let i=queue.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [queue[i],queue[j]]=[queue[j],queue[i]];
   }
   if(queue[0]===last)[queue[0],queue[1]]=[queue[1],queue[0]];
  }
  last=queue.shift();
  try{sessionStorage.setItem(storageKey,JSON.stringify({last,queue}))}catch{}
  return deck[last];
 }
 let ctx,active=null,noise;
 // Meter the original without redirecting the player's native sound.
 function followAudio(video,gain){
  let stream,source,timer;
  const quiet=.32,normal=1;
  gain.value=.72;
  function release(){
   clearInterval(timer);source?.disconnect();
   stream?.getTracks().forEach(t=>t.stop());
  }
  try{
   const capture=video.captureStream||video.mozCaptureStream;
   if(!capture)return release;
   stream=capture.call(video);
   stream.getVideoTracks().forEach(t=>t.stop());
   const track=stream.getAudioTracks()[0];
   if(!track){gain.value=normal;return release}
   source=ctx.createMediaStreamSource(new MediaStream([track]));
   const meter=ctx.createAnalyser();meter.fftSize=2048;source.connect(meter);
   const samples=new Float32Array(meter.fftSize);
   let hold=0,low;
   timer=setInterval(()=>{
    const now=ctx.currentTime;
    meter.getFloatTimeDomainData(samples);
    let energy=0;
    for(const s of samples)energy+=s*s;
    if(energy/samples.length>.00008)hold=now+.52;
    const duck=now<hold;
    if(duck===low)return;
    low=duck;gain.setTargetAtTime(duck?quiet:normal,now,duck?.026:.32);
   },35);
  }catch{release();gain.value=.72}
  return release;
 }
 const mix={trance:.81,electro:.96,arcade:.94,afro:1.09,liquid:.69,bounce:1,tech:1.12,
  festival:.83,house:.95,tropical:1.08,retro:.96,breaks:.87,disco:.93,future:.84,garage:1.06};
 function phrase(video,song){
  const out=ctx.createGain(),level=ctx.createGain(),step=30/song.bpm;
  const trim=mix[song.style]??1.19;
  level.gain.value=video.volume*trim;out.connect(level).connect(ctx.destination);
  const release=followAudio(video,out.gain);
  if(!noise){
   noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.24),ctx.sampleRate);
   const data=noise.getChannelData(0);
   for(let j=0;j<data.length;j++)data[j]=Math.random()*2-1;
  }
  let i=Math.floor(video.currentTime/step),next=ctx.currentTime+.02,stopped=false;
  function envelope(source,peak,attack,decay,when,filter){
   const gain=ctx.createGain();
   gain.gain.setValueAtTime(0,when);
   gain.gain.linearRampToValueAtTime(peak,when+attack);
   gain.gain.exponentialRampToValueAtTime(.00001,when+decay);
   if(filter)source.connect(filter).connect(gain);else source.connect(gain);
   gain.connect(out);source.start(when);source.stop(when+decay+.01);
  }
  function note(midi,peak,decay,when){
   if(!midi)return;
   for(const [ratio,weight] of [[1,1],[2,.22],[3,.055]]){
    const tone=ctx.createOscillator();
    tone.frequency.value=440*2**((midi-69)/12)*ratio;
    envelope(tone,peak*weight,.012,decay/Math.sqrt(ratio),when);
   }
  }
  function kick(when){
   const k=ctx.createOscillator();
   k.frequency.setValueAtTime(139,when);
   k.frequency.exponentialRampToValueAtTime(49,when+.105);
   envelope(k,.14,.004,.46,when);
  }
  function brush(when,snare,accent){
   const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
   src.buffer=noise;filter.type=snare?'bandpass':'highpass';
   filter.frequency.value=snare?1850:6800;
   envelope(src,snare?.084:accent?.04:.018,.003,snare?.23:accent?.14:.075,when,filter);
   if(snare)note(55,.039,.22,when);
  }
  function synth(midi,wave,peak,duration,time,attack=.008){
   const fundamental=440*2**((midi-69)/12);
   wave.forEach((weight,index)=>{
    const tone=ctx.createOscillator();
    tone.frequency.value=fundamental*(index+1);
    envelope(tone,peak*weight,attack,duration/Math.sqrt(index+1),time);
   });
  }
  function electronic(bar,n,time,cycle){
   const {style,harmony,kick:drum,snare,bass,keys,line,wave,tail}=song;
   const degree=Number(harmony[bar]),root=pitch(song,degree);
   const low=root-(root>=69?36:24);
   const hook=bar>=8,fill=bar%4===3;
   const swing=({garage:.047,disco:.023,tropical:.018,bounce:.031,afro:.024})[style]||0;
   const t=time+(n%2?swing:0);
   const breakdown=cycle===2&&bar<4;
   const bassHit=bass[n]!=='.';
   if(!breakdown){
    if(drum[n]==='x'||(style==='breaks'&&fill&&n===3)||(style==='liquid'&&bar%2&&n===3))kick(t);
    if(snare[n]==='x'){
     brush(t+.006,true);
     if(hook)brush(t+.024,true);
    }
    if(n%2||hook||style==='breaks')brush(t,false,!!(n%2));
    if(fill&&n===7)brush(t+step*.46,false,false);
    if(bassHit){
     const m=low+(bass[n]==='2'?12:bass[n]==='5'?7:0);
     const length=style==='breaks'||style==='liquid'?2.8:style==='retro'||style==='tech'?.93:1.55;
     synth(m,[1,.32,.12],style==='retro'?.091:.123,length,t+(drum[n]==='x'?.043:.003),.009);
    }
   }
   if(keys[n]==='x'||(breakdown&&!n)){
    const pad=style==='future'||style==='retro'||style==='liquid'||style==='trance';
    const stab=style==='disco'||style==='garage'||style==='bounce'||style==='electro';
    for(let k=0;k<3;k++){
     const chordNote=pitch(song,degree+2*k)-(root>=66?12:0);
     synth(chordNote,pad?[1,.26,.16,.055]:[1,.32,.085],pad?.044:.039,
      pad?2.45:stab?.59:1.17,t+.006*k+(pad?.03:0),pad?.085:.009);
    }
   }
   if(style==='retro'&&n%2===1)note(pitch(song,degree+[0,2,4,2][(n-1)/2]),.044,.87,t);
   if(style==='tropical'&&(n===1||n===5))note(pitch(song,degree+4),.045,.65,t+.04);
   if(style==='breaks'&&n===7&&hook)note(pitch(song,degree+2),.044,.97,t);
   if(style==='trance'||style==='arcade'){
    const arp=[0,2,4,2,0,4,2,4];
    note(pitch(song,degree+arp[n]),.03,.51,t+step*.5);
   }
   if(style==='afro'&&n%3===1)note(pitch(song,degree+2)-12,.068,.28,t+.05);
   if(style==='liquid'&&n%2===1)brush(t+step*.52,false,false);
   if(style==='tech'&&n%2===1)note(pitch(song,degree)-12,.043,.43,t+step*.52);
   const m=Number(line[bar][n]);
   if(m){
    const lead=pitch(song,m);
    synth(lead,wave,.108,tail,t,style==='future'?.045:.009);
    if(style==='festival'&&hook)synth(lead+12,[1,.14],.036,1.4,t+.014);
    if(hook||cycle===1)synth(lead-12,[1,.21],.037,tail*.77,t+.006);
    if(style!=='disco'&&style!=='breaks')synth(lead,[1,.12],.024,tail*.64,t+step*1.5);
   }else if((cycle===1||cycle===3)&&n%2===1){
    note(pitch(song,degree+(n%4===1?2:4)),.044,.91,t);
   }
  }
  function schedule(){
   if(stopped)return;
   next=Math.max(next,ctx.currentTime);
   while(next<ctx.currentTime+.45){
    const bar=Math.floor(i/8)%16,n=i%8,c=chords[bar];
    if(song.style){
     electronic(bar,n,next,Math.floor(i/128)%4);
     i++;next+=step;continue;
    }
    const when=next+(n%2?.017:0),lift=Math.floor(i/128)%2;
    if(n===0||n===4||(n===3&&bar%2===1))kick(when);
    if(n===2||n===6)brush(when+.008,true);
    brush(when,false,n%2===1);
    if(n===0||n===4||n===7)note(c[0]+(n===7?12:0),n===7?.051:.104,n===7?.65:1.85,when);
    if(n===1||n===5||(n===7&&bar%4===3)){
     for(let k=1;k<4;k++)note(c[k],.039,n===5?1.5:.95,when+.008*k);
    }
    const lead=tune[bar][n];
    if(lead)note(lead,.102,2.1,when);
    else if(n===3||n===6||lift&&n===7)note(c[lift?4:3]+(lift?12:0),.044,1.15,when);
    i++;next+=step;
   }
  }
  schedule();const interval=setInterval(schedule,140);
  return {video,volume:()=>level.gain.setTargetAtTime(video.volume*trim,ctx.currentTime,.012),stop(){
   stopped=true;clearInterval(interval);release();
   level.gain.setTargetAtTime(0,ctx.currentTime,.008);
   setTimeout(()=>level.disconnect(),65);
  }};
 }
 function stop(){
  if(!active)return;
  const last=active;active=null;last.stop();
 }
 window.addEventListener('pagehide',stop);
 document.addEventListener('play',e=>{if(active&&e.target!==active.video)stop()},true);
 let selected=null;
 return (video,play,info)=>{
  let armed=false,playing=false,retry,song;
  const halt=()=>{if(active?.video===video)stop()};
  function blocked(){
   if(!playing||video.paused||video.muted||!video.volume||!video.isConnected)return;
   if(!retry){
    retry=document.createElement('button');retry.type='button';retry.className='button secondary audio-retry';
    retry.textContent='Bật âm thanh';retry.onclick=unlock;info.prepend(retry);
   }
   retry.hidden=false;
  }
  function sync(){
   if(retry)retry.hidden=true;
   if(!armed||!playing||video.paused||video.ended||video.muted||!video.volume||
      !video.isConnected||document.hidden){halt();return}
   if(ctx?.state!=='running'){halt();blocked();return}
   if(active?.video===video){active.volume();return}
   if(selected!==video){selected=video;song=draw()}
   stop();active=phrase(video,song);
  }
  function unlock(){
   armed=true;
   try{
    if(!ctx||ctx.state==='closed')ctx=new (window.AudioContext||window.webkitAudioContext)();
    if(ctx.state!=='running')ctx.resume().then(sync,blocked);else sync();
   }catch{blocked()}
  }
  play.addEventListener('click',unlock,{capture:true});
  video.addEventListener('play',unlock);
  video.addEventListener('playing',()=>{playing=true;sync()});
  function forget(){
   if(selected===video)selected=null;
  }
  for(const event of ['pause','waiting','seeking','ended','emptied','error']){
   video.addEventListener(event,()=>{
    playing=false;halt();if(retry)retry.hidden=true;
    if(event==='ended'||event==='error'||event==='emptied')forget();
   });
  }
  video.addEventListener('volumechange',sync);
  document.addEventListener('visibilitychange',sync);
  video.stopMusic=()=>{playing=false;halt();forget();document.removeEventListener('visibilitychange',sync)};
 };
})();
