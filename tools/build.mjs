import fs from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const entries=JSON.parse(fs.readFileSync('sources.json','utf8')), known=new Map(), codes=new Set();
for(const e of entries){
  assert(/^[a-z0-9-]+$/.test(e.slug)&&!known.has(e.slug),e.slug);
  assert(['vendor','original','fallback'].includes(e.kind)&&e.source);
  known.set(e.slug,e);
  if(e.kind==='vendor')continue;
  if(e.manufacturer||e.subtype){
    const id=e.manufacturer+e.subtype;
    assert(/^[ -~]{4}$/.test(e.manufacturer)&&/^[ -~]{4}$/.test(e.subtype)&&!codes.has(id),id);
    codes.add(id);
  }
}
const icons=[];
for(const file of fs.readdirSync('icons/AU').sort()){
  if(!file.endsWith('.png'))continue;
  assert(/^[a-z0-9-]+\.png$/.test(file),file);
  const slug=file.slice(0,-4), path='icons/AU/'+file;
  assert(fs.lstatSync(path).isFile()&&fs.statSync(path).size<=1048576,path);
  const png=fs.readFileSync(path),size=png.readUInt32BE(16);
  assert(png.subarray(0,16).toString('hex')==='89504e470d0a1a0a0000000d49484452'&&[256,512,1024].includes(size)&&png.readUInt32BE(20)===size&&png.subarray(-8).toString('hex')==='49454e44ae426082',path);
  const e=known.get(slug)||{slug,name:slug.replaceAll('-',' '),kind:'fallback',source:'Name match only'};
  known.delete(slug);
  const {badge,group,hue,...meta}=e;
  icons.push({...meta,type:'aumu',path,size,sha256:createHash('sha256').update(png).digest('hex')});
}
assert.equal(known.size,0,'Missing files: '+[...known.keys()].join(','));
const catalog={schema:1,icons};
fs.writeFileSync('icons.json',JSON.stringify(catalog,null,2)+'\n');
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const blocks=[['original','Оригиналы Crawfish и разработчиков'],['vendor','Значки производителей'],['fallback','Временные значки моделей']].map(([kind,title])=>{
 const list=icons.filter(e=>e.kind===kind);
 return '<section><h2>'+title+' · '+list.length+'</h2><div>'+list.map(e=>'<a href="'+e.path+'"><img width="80" height="80" alt="" src="'+e.path+'">'+esc(e.name)+'</a>').join('')+'</div></section>';
});
fs.writeFileSync('index.html',`<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Crawfish · AU Icons</title>
<style>body{background:#121920;color:#edf4fc;font:16px -apple-system,sans-serif;max-width:1160px;margin:auto;padding:32px}h1{margin-top:8px}b,nav a{color:#69ddca}h2{font-size:19px;margin:32px 0 16px}nav{display:flex;flex-wrap:wrap;gap:18px}div{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px}div a{background:#1e2833;border-radius:12px;padding:14px 5px;color:#e8f0fa;text-align:center;text-decoration:none;font-size:14px}div a:hover{background:#304350}img{display:block;margin:auto auto 8px}input{width:100%;padding:12px;margin:22px 0 0;background:#243240;border:1px solid #485d70;border-radius:8px;font:inherit;color:white}</style>
<b>CRAWFISH STUDIO</b><h1>AU Icons · ${icons.length}</h1>
<nav><a href="AU-Developer.html">Предложить иконку</a><a href="https://github.com/sinitsinmike/Crawfish-UI-Icons/issues/1">Каких иконок не хватает</a><a href="icons.json">JSON</a></nav>
<input type="search" placeholder="Поиск по названию" aria-label="Поиск"><main>${blocks.join('')}</main>
<script>document.querySelector('input').oninput=e=>{for(const a of document.querySelectorAll('main a'))a.hidden=!a.textContent.toLowerCase().includes(e.target.value.toLowerCase());for(const s of document.querySelectorAll('section'))s.hidden=!s.querySelector('a:not([hidden])')}</script></html>`);
console.log(icons.length+' icons');
