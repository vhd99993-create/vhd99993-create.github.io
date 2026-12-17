// Build the public study journal separately from its source repository.
import {mkdir,copyFile,readdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {join,dirname} from 'node:path';
import assert from 'node:assert/strict';
const dir=dirname(fileURLToPath(import.meta.url)),out=join(dir,'_site');
const source='https://vhd-daily.nam6-3497.chatgpt.site';
const isDate=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s);
const items=[],seen=new Set();
let cursor='',today,streak,dates;
do{
 const url=new URL('/api/feed',source);
 if(cursor)url.searchParams.set('cursor',cursor);
 const r=await fetch(url,{credentials:'omit',redirect:'error',headers:{Accept:'application/json'},signal:AbortSignal.timeout(25000)});
 assert(r.ok&&r.headers.get('content-type')?.includes('application/json'),'Public journal unavailable');
 const data=await r.json();
 assert(isDate(data.today)&&Array.isArray(data.items)&&Number.isInteger(data.streak)&&Array.isArray(data.dates),'Invalid feed');
 if(!today){
  today=data.today;streak=data.streak;
  dates=data.dates.map(({date,lit})=>{assert(isDate(date));return {date,lit:lit===true}});
 }
 assert.equal(today,data.today);
 for(const item of data.items){
  if(!isDate(item.date))continue;
  if(item.archived){items.push({archived:true,date:item.date});continue}
  if(item.link)continue;
  const view={date:item.date,title:String(item.title||'Học cùng Đăng').slice(0,140)};
  if(typeof item.mirror==='string'&&/^[0-9a-f]{64}$/.test(item.mirror)){
   view.mirror=item.mirror;
   if(Number.isInteger(item.poster)&&item.poster>=0&&item.poster<=15)view.poster=item.poster;
  }else if(typeof item.id==='string'&&/^\d{13}_[a-f0-9-]{36}$/.test(item.id))view.id=item.id;
  else continue;
  if(item.music===false)view.music=false;
  const key=view.id||view.mirror;if(!seen.has(key)){seen.add(key);items.push(view)}
 }
 const next=data.cursor;
 if(next!==null&&next!==undefined)assert(/^\d{1,8}$/.test(next)&&Number(next)>Number(cursor));
 cursor=next;
}while(cursor);
await mkdir(out,{recursive:true});
for(const f of await readdir(join(dir,'web'),{withFileTypes:true})){
 assert(f.isFile()&&/^[a-z0-9-]+\.(?:html|js|css|svg|woff2|mjs|txt|webp|json)$|^pdf\.worker\.mjs$/.test(f.name));
 await copyFile(join(dir,'web',f.name),join(out,f.name));
}
await writeFile(join(out,'feed.json'),JSON.stringify({today,streak,dates,items,cursor:null}));
console.log('Built a public journal with',seen.size,'playable entries.');
