// AU codes are case-sensitive. Never trim a four-character code.
const normal=s=>(s||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export function match(catalog,au){
  const models=catalog.icons.filter(i=>i.kind!=='vendor'&&i.type===au.type);
  const exact=models.find(i=>i.manufacturer&&i.manufacturer===au.manufacturer&&i.subtype===au.subtype);
  const model=exact||models.find(i=>!i.manufacturer&&normal(i.name)===normal(au.name));
  const vendors=catalog.icons.filter(i=>i.kind==='vendor'&&i.type===au.type);
  const vendor=vendors.find(i=>i.codes.includes(au.manufacturer))||
    vendors.find(i=>[i.name,...i.aliases].map(normal).includes(normal(au.vendor)))||
    vendors.find(i=>normal(au.name).startsWith(normal(i.name)+' '));
  const original=model?.kind==='original'?model:null;
  return {icon:au.custom||original?.path||au.local||model?.path||vendor?.path||null,
          missing:au.type==='aumu'&&!original&&!au.local&&!au.custom};
}
