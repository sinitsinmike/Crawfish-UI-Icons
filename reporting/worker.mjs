// The public collector has no GitHub credentials. Store counters only.
const code=s=>typeof s==='string'&&/^[ -~]{4}$/.test(s)&&!!s.trim();
export function valid(x){
 return x&&typeof x==='object'&&Object.keys(x).sort().join(',')==='manufacturer,name,subtype,type'
   &&x.type==='aumu'&&code(x.manufacturer)&&code(x.subtype)
   &&typeof x.name==='string'&&/^[\p{L}\p{N}][\p{L}\p{N} ._+()&!'-]{0,62}$/u.test(x.name)
   &&!x.name.includes('..')&&!/\.\p{L}{2,}/u.test(x.name);
}
export const insert=`INSERT INTO misses (manufacturer, subtype, name, reports)
SELECT ?, ?, ?, 1 WHERE (SELECT COUNT(*) FROM misses)<5000 OR EXISTS
 (SELECT 1 FROM misses WHERE manufacturer=? AND subtype=?)
ON CONFLICT(manufacturer, subtype) DO UPDATE SET reports=reports+1`;
export default {
 async fetch(req,env){
   const path=new URL(req.url).pathname;
   if(path==='/summary'&&req.method==='GET'){
     const {results}=await env.DB.prepare('SELECT manufacturer,subtype,name,reports FROM misses ORDER BY reports DESC,manufacturer,subtype LIMIT 5000').all();
     return Response.json(results,{headers:{'Cache-Control':'public,max-age=900'}});
   }
   if(path!=='/missing'||req.method!=='POST')return new Response(null,{status:404});
   if(!/^application\/json(?:;|$)/i.test(req.headers.get('content-type')||''))return new Response(null,{status:415});
   const len=Number(req.headers.get('content-length'));
   if(!Number.isInteger(len)||len<1||len>512)return new Response(null,{status:413});
   const {success}=await env.LIMIT.limit({key:req.headers.get('CF-Connecting-IP')||'unknown'});
   if(!success)return new Response(null,{status:429});
   let x;
   try{x=await req.json()}catch{return new Response(null,{status:400})}
   if(!valid(x))return new Response(null,{status:400});
   const r=await env.DB.prepare(insert).bind(x.manufacturer,x.subtype,x.name,x.manufacturer,x.subtype).run();
   return new Response(null,{status:r.meta.changes?204:503});
 }
};
