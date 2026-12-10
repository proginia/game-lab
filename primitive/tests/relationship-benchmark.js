const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),{performance}=require('node:perf_hooks');
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),files=[...html.matchAll(/<script src="([^"?]+)(?:\?[^"]*)?"><\/script>/g)].map(m=>m[1]);
const {gzipSync,gunzipSync}=require('node:zlib');
const noop=()=>{};const fake=new Proxy(function(){return fake},{get(t,p){if(p==='then')return undefined;if(p===Symbol.toPrimitive)return ()=>0;if(p===Symbol.iterator)return function*(){};if(p==='length')return 0;if(['clientWidth','width','innerWidth'].includes(p))return 480;if(['clientHeight','height','innerHeight'].includes(p))return 216;if(p==='measureText')return ()=>({width:20});if(p==='querySelectorAll')return ()=>[];if(p==='getBoundingClientRect')return ()=>({width:480,height:216,left:0,top:0});if(p==='children')return [];return fake},set(){return true},apply(){return fake}});
const local=new Map(),localStorage={getItem:k=>local.get(k)??null,setItem:(k,v)=>local.set(k,String(v)),removeItem:k=>local.delete(k)};
const ctx=vm.createContext({document:fake,window:fake,localStorage,location:fake,navigator:fake,setTimeout:noop,clearTimeout:noop,setInterval:noop,clearInterval:noop,requestAnimationFrame:noop,cancelAnimationFrame:noop,getComputedStyle:()=>fake,performance,fetch:async()=>({ok:false}),console,assert,now:()=>performance.now(),byteCount:s=>Buffer.byteLength(s),gzipSync,gunzipSync,heap:()=>process.memoryUsage().heapUsed});
const execute=source=>vm.runInContext(source,ctx);
for(let name of files)vm.runInContext(fs.readFileSync((process.argv[2]&&fs.existsSync(path.join(process.argv[2],name))?path.join(process.argv[2],name):path.join(root,name)),'utf8').replace(/startGame\(\);\s*$/,''),ctx,{filename:name});

let results=[];
for(const year of [0,100,250,500]){
 ctx.raw=fs.readFileSync(path.join(root,'tests/benchmark-fixtures','year-'+year+'.json'),'utf8');
 ctx.year=year;
 results.push(execute(`(()=>{
  render=()=>{};
  const decoded=JSON.parse(raw);
  function reset(){let seed=20261208;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);s=GameData.decode(raw).state;}
  reset();
  const original=GameData.records(s);
  const pairs={close:null,far:null,unrelated:null};
  find: for(const a of original)for(const b of original){
   if(a===b)continue;
   const r=bloodRelation(a,b);
   if(!pairs.close&&r==='자녀')pairs.close=[a.fid,b.fid];
   if(!pairs.far&&['사촌','방계 혈족','직계 후손'].includes(r))pairs.far=[a.fid,b.fid];
   if(!pairs.unrelated&&!r)pairs.unrelated=[a.fid,b.fid];
   if(Object.values(pairs).every(Boolean))break find;
  }
  const cases={
   annual:()=>tick(), normalize:()=>normalizeLife(),
   state:()=>GameData.records(s).map(n=>GameData.characterStatus?GameData.characterStatus(s,n):[residentWorker(n),homeAlive(n)]),
   workers:()=>['food','farm','guard','warehouse','workshop'].map(facilityWorkers),
   family:()=>homeFamily(), independence:()=>independentFamily(s.p,new Set([s.p.fid])),
   heirs:()=>heirCandidates(), people:()=>knownPeople(), tree:()=>familyGraph(),
   snapshot:()=>GameData.snapshot(s,BUILD,false), stringify:()=>JSON.stringify(decoded), restore:()=>GameData.decode(raw)
  };
  const root=original.find(n=>n!==s.p&&n.alive!==false&&!n.independent);
  if(root)cases.independence=()=>independentFamily(personByFid(root.fid),new Set([s.p.fid]));else delete cases.independence;
  for(const [key,pair] of Object.entries(pairs))if(pair)cases[key]=()=>{for(let i=0;i<100;i++)bloodRelation(...pair.map(personByFid))};
  const wire=JSON.stringify(GameData.snapshot(s,BUILD,false)),compressed=gzipSync(wire);
  Object.assign(cases,{
   history:()=>GameData.familyHistory?GameData.familyHistory(s).reverse():s.history.slice().reverse(),
   gzip:()=>gzipSync(wire),gunzip:()=>gunzipSync(compressed)
  });
  const timings={};
  for(const [name,fn] of Object.entries(cases)){
   const samples=[];
   for(let i=0;i<35;i++){
    if(i===0||['annual','normalize','independence','snapshot'].includes(name))reset();
    const start=performance.now();fn();if(i>=5)samples.push(performance.now()-start);
   }
   samples.sort((a,b)=>a-b);
   timings[name]={mean:samples.reduce((a,b)=>a+b,0)/samples.length,median:(samples[14]+samples[15])/2,max:samples[29]};
  }
  reset();
  const snapshot=JSON.parse(wire);
  return {year,pairs,bytes:byteCount(wire),gzipBytes:compressed.length,
   composition:{historyBytes:byteCount(JSON.stringify([snapshot.state.history,snapshot.state.historyActors||{},snapshot.historyIds])),personalHistoryBytes:byteCount(JSON.stringify(Object.values(snapshot.characters).flatMap(n=>n.history||[]))),deadBytes:byteCount(JSON.stringify(Object.values(snapshot.characters).filter(n=>n.alive===false)))},
   counts:{characters:Object.keys(snapshot.characters).length,
    dead:Object.values(snapshot.characters).filter(n=>n.alive===false).length,
    unions:snapshot.state.familyUnions?.length||0,history:snapshot.state.history.length,
    logs:snapshot.state.logs?.length||0,items:Object.keys(snapshot.items).length,
    ownerless:Object.values(snapshot.items).filter(item=>!item.owner).length},timings};
 })()`));
}
console.log(JSON.stringify({build:execute('BUILD'),node:process.version,cpu:require('node:os').cpus()[0].model,results},null,2));
