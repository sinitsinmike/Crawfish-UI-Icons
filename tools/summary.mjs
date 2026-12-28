import fs from 'node:fs';
import {valid} from '../reporting/worker.mjs';
import {match} from '../client/match.mjs';
import {pathToFileURL} from 'node:url';
const marker='<!-- crawfish-au-missing-v1 -->';
export function summary(data,catalog){
 if(!Array.isArray(data)||data.length>5000)throw Error('Invalid summary');
 const rows=[];
 for(const raw of data){
  const {reports,...au}=raw;au.type='aumu';
  if(!valid(au)||!Number.isSafeInteger(reports)||reports<1)continue;
  if(match(catalog,au).missing)rows.push({...au,reports});
 }
 const safe=s=>Array.from(s,c=>/[A-Za-z0-9]/.test(c)?c:'&#'+c.codePointAt(0)+';').join('');
 const header=marker+'\nАвтоматическая сводка добровольных отчётов. Счётчик показывает число сообщений, не пользователей. Временная плитка и значок бренда не закрывают заявку.\n\n[Предложить PNG](https://github.com/sinitsinmike/Crawfish-UI-Icons/issues/new?template=au-icon.yml) · Всего моделей: '+rows.length+' · Показаны первые 100 по количеству отчётов.\n\n| AU | Производитель | Модель | Отчёты |\n|---|---|---|---:|\n';
 return header+rows.sort((a,b)=>b.reports-a.reports).slice(0,100).map(x=>'| '+safe(x.name)+' | '+safe(x.manufacturer)+' | '+safe(x.subtype)+' | '+x.reports+' |').join('\n');
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const base=new URL(process.env.COLLECTOR);
 if(base.protocol!=='https:')throw Error('HTTPS required');
 const res=await fetch(new URL('/summary',base),{redirect:'error',signal:AbortSignal.timeout(10000)});
 if(!res.ok)throw Error('No summary');
 const body=summary(await res.json(),JSON.parse(fs.readFileSync('icons.json')));
 const url='https://api.github.com/repos/sinitsinmike/Crawfish-UI-Icons/issues/1';
 const headers={Authorization:'Bearer '+process.env.GH_TOKEN,'Content-Type':'application/json'};
 const prev=await (await fetch(url,{headers})).json();
 if(!prev.body?.startsWith(marker)||prev.pull_request)throw Error('Issue marker missing');
 if(prev.body!==body){
  const patch=await fetch(url,{headers,method:'PATCH',body:JSON.stringify({body})});
  if(!patch.ok)throw Error('Issue update failed: '+patch.status);
 }
}
