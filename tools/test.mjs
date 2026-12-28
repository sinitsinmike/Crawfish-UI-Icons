import assert from 'node:assert/strict';
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {match} from '../client/match.mjs';
import {reportSelected} from '../client/report.mjs';
import worker,{insert,valid} from '../reporting/worker.mjs';
import {summary} from './summary.mjs';
const catalog=JSON.parse(fs.readFileSync('icons.json'));
const au={name:'Test Synth',type:'aumu',manufacturer:'TEST',subtype:'tst1',vendor:'Yamaha'};
assert.equal(match(catalog,au).icon,'icons/AU/vendor-yamaha.png');
assert.equal(match(catalog,{...au,vendor:'KORG Inc'}).icon,'icons/AU/vendor-korg.png');
assert.equal(match(catalog,{...au,manufacturer:'RoCl'}).icon,'icons/AU/vendor-roland.png');
assert.equal(match(catalog,{...au,custom:'local'}).missing,false);
assert.equal(match(catalog,{...au,manufacturer:'Crwf',subtype:'CfPu'}).missing,false);
assert(!valid({...au,path:'/Users/foo'}));
let sent=0,payload;
const cache=new Map(),storage={getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v)};
const opts={catalog,au,endpoint:'https://test.invalid',storage,send:async(url,settings)=>{
 sent++;payload=JSON.parse(settings.body);return {status:204};
}};
assert.equal(await reportSelected(opts),false);
assert.equal(sent,0);
opts.consent=true;
assert.equal(await reportSelected(opts),true);
assert.equal(await reportSelected(opts),false);
assert.equal(sent,1);
assert.deepEqual(Object.keys(payload).sort(),['manufacturer','name','subtype','type']);
assert(!valid({...payload,name:'/Users/John/Desktop'}));
assert(!valid({...payload,username:'nobody'}));
assert(valid({...payload,manufacturer:'-NI-',subtype:'Ni$D'}));
const env={LIMIT:{limit:async()=>({success:true})},DB:{prepare:q=>({bind:(...args)=>({run:async()=>{
 assert.equal(q,insert);assert.deepEqual(args,['TEST','tst1','Test Synth','TEST','tst1']);
 return {meta:{changes:1}};
}})})}};
const post=x=>{const body=JSON.stringify(x);return worker.fetch(new Request('https://test.invalid/missing',{method:'POST',headers:{'content-type':'application/json','content-length':String(body.length)},body}),env)};
assert.equal((await post(payload)).status,204);
assert.equal((await post({...payload,email:'private'})).status,400);
env.LIMIT.limit=async()=>({success:false});
assert.equal((await post(payload)).status,429);
const sql=spawnSync('python3',['-c',`import sqlite3,sys
db=sqlite3.connect(':memory:')
db.executescript(open('reporting/schema.sql').read())
for i in range(3):db.execute(sys.argv[1],('TEST','tst1','Test Synth','TEST','tst1'))
assert db.execute('select count(*),sum(reports) from misses').fetchone()==(1,3)`,insert]);
assert.equal(sql.status,0,sql.stderr.toString());
const rows=[{name:au.name,manufacturer:au.manufacturer,subtype:au.subtype,reports:3}];
assert(summary(rows,catalog).includes('TEST'));
catalog.icons.push({...au,path:'future.png',kind:'original'});
assert(!summary(rows,catalog).includes('TEST'));
console.log('PASS: AU matching, consent, cooldown, privacy, rate limit, SQLite counters, resolution');
