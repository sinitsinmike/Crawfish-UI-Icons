import {match} from './match.mjs';
import {valid} from '../reporting/worker.mjs';
// Call only for an explicitly selected AU, once local lookup has finished.
const pending=new Set();
export async function reportSelected({consent=false,endpoint,catalog,au,storage,send=fetch,now=Date.now()}){
 if(consent!==true||!endpoint||!catalog||!match(catalog,au).missing)return false;
 const {type,manufacturer,subtype,name}=au, payload={type,manufacturer,subtype,name};
 if(!valid(payload))return false;
 const key='au-missing:'+JSON.stringify([type,manufacturer,subtype]);
 if(pending.has(key))return false;
 try{
   const url=new URL('/missing',endpoint);
   if(url.protocol!=='https:'||url.username||url.password)return false;
   const last=storage.getItem(key);
   if(last&&now-Number(last)<30*86400000)return false;
   pending.add(key);
   const res=await send(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),
    credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:AbortSignal.timeout(5000)});
   if(res.status!==204)return false;
   storage.setItem(key,String(now));return true;
 }catch{return false}finally{pending.delete(key)}
}
