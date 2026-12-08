const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),{performance}=require('node:perf_hooks');
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),files=[...html.matchAll(/<script src="([^"?]+)(?:\?[^"]*)?"><\/script>/g)].map(m=>m[1]);
const noop=()=>{};const fake=new Proxy(function(){return fake},{get(t,p){if(p==='then')return undefined;if(p===Symbol.toPrimitive)return ()=>0;if(p===Symbol.iterator)return function*(){};if(p==='length')return 0;if(['clientWidth','width','innerWidth'].includes(p))return 480;if(['clientHeight','height','innerHeight'].includes(p))return 216;if(p==='measureText')return ()=>({width:20});if(p==='querySelectorAll')return ()=>[];if(p==='getBoundingClientRect')return ()=>({width:480,height:216,left:0,top:0});if(p==='children')return [];return fake},set(){return true},apply(){return fake}});
const local=new Map(),localStorage={getItem:k=>local.get(k)??null,setItem:(k,v)=>local.set(k,String(v)),removeItem:k=>local.delete(k)};
const ctx=vm.createContext({document:fake,window:fake,localStorage,location:fake,navigator:fake,setTimeout:noop,clearTimeout:noop,setInterval:noop,clearInterval:noop,requestAnimationFrame:noop,cancelAnimationFrame:noop,getComputedStyle:()=>fake,performance,fetch:async()=>({ok:false}),console,assert,now:()=>performance.now(),byteCount:s=>Buffer.byteLength(s),heap:()=>process.memoryUsage().heapUsed});
const execute=source=>vm.runInContext(source,ctx);
for(let name of files)vm.runInContext(fs.readFileSync(path.join(root,name),'utf8').replace(/startGame\(\);\s*$/,''),ctx,{filename:name});

const metrics=execute(`(()=>{
 render=()=>{};
 s=fresh();normalizeWorld();
 const n=npc();n.sex=s.p.sex==='여'?'남':'여';n.age=24;
 const stateImage=()=>JSON.stringify({...GameData.snapshot(s,BUILD,false),savedAt:null});
 const untouched=stateImage();
 const random=Math.random;let draws=0;
 Math.random=()=>{draws++;return .4};
 assert.equal(ruleBlock('missing'), 'unknown-action');
 assert.equal(ruleBlock('FAMILY-PROPOSAL',n),null);
 const probability=proposalFinal(n);
 assert.equal(proposalFinal(n),probability);
 assert.equal(draws,0);
 assert.equal(stateImage(),untouched);
 n.abducted=true;assert.equal(canMarry(n),false);assert.equal(marry(n),false);n.abducted=false;
 s.enemies.push(n.id);
 assert.equal(ruleBlock('FAMILY-PROPOSAL',n),'restricted-target');
 assert.equal(ruleBlock('FAMILY-PROPOSAL',n,true,true),'concubine-doctrine');
 s.event={type:'captive',id:n.id};
 assert.equal(ruleBlock('SOCIAL-CAPTIVE',n,'execute'),null);
 assert.equal(ruleBlock('FAMILY-PROPOSAL',n,true,true),null);
 const c={id:n.id,since:s.year-1,married:false};s.playerCaptivity=c;s.event={type:'enslavedPlayer',id:n.id};
 assert.equal(ruleBlock('FAMILY-CAPTIVE-BOND',n,c),null);
 assert.equal(ruleBlock('FAMILY-PROPOSAL',n),'proposal-unavailable');
 s.playerCaptivity=null;s.event={type:'home'};s.enemies.pop();
 assert.ok(marry(n));assert.equal(marry(n),false);
 assert.equal(s.familyUnions.filter(u=>u.active&&[u.a,u.b].includes(n.fid)).length,1);
 s.customs.divorce='금지';assert.equal(ruleBlock('FAMILY-DIVORCE',s.p,n),'divorce-doctrine');
 delete s.customs.divorce;assert.equal(ruleBlock('FAMILY-DIVORCE',s.p,n),null);
 assert.ok(divorcePartner(n));assert.equal(divorcePartner(n),false);
 const worker=npc();worker.resident=true;worker.job='food';s.chief=true;draws=0;
 assert.ok(canSwapJob(worker,'items'));worker.independent=true;
 assert.equal(ruleBlock('WORK-ASSIGN',worker,'items'),'worker-ineligible');worker.independent=false;
 assert.equal(ruleBlock('SUCCESSION-HEIR',{pending:true}),'heir-pending');
 assert.equal(draws,0);
 Math.random=random;
 const stats={};
 for(const [name,fn] of Object.entries({proposal:()=>canMarry(n),captive:()=>ruleAllows('SOCIAL-CAPTIVE',n,'settle'),family:()=>canBirthPair(s.p,n),heir:()=>ruleAllows('SUCCESSION-HEIR',{pending:false}),work:()=>canSwapJob(worker,'food')})){
  const values=[];
  for(let i=0;i<35;i++){const start=performance.now();for(let j=0;j<100;j++)fn();if(i>=5)values.push((performance.now()-start)/100)}
  values.sort((a,b)=>a-b);stats[name]={median:(values[14]+values[15])/2,mean:values.reduce((a,b)=>a+b,0)/30,max:values[29]};
 }
 return stats;
})()`);
console.log(JSON.stringify(metrics,null,2));
