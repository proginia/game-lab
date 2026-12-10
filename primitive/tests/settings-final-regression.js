const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),{performance}=require('node:perf_hooks');
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),files=[...html.matchAll(/<script src="([^"?]+)(?:\?[^"]*)?"><\/script>/g)].map(m=>m[1]);
const noop=()=>{};const fake=new Proxy(function(){return fake},{get(t,p){if(p==='then')return undefined;if(p===Symbol.toPrimitive)return ()=>0;if(p===Symbol.iterator)return function*(){};if(p==='length')return 0;if(['clientWidth','width','innerWidth'].includes(p))return 480;if(['clientHeight','height','innerHeight'].includes(p))return 216;if(p==='measureText')return ()=>({width:20});if(p==='querySelectorAll')return ()=>[];if(p==='getBoundingClientRect')return ()=>({width:480,height:216,left:0,top:0});if(p==='children')return [];return fake},set(){return true},apply(){return fake}});
const local=new Map(),localStorage={getItem:k=>local.get(k)??null,setItem:(k,v)=>local.set(k,String(v)),removeItem:k=>local.delete(k)};
const ctx=vm.createContext({document:fake,window:fake,localStorage,location:fake,navigator:fake,setTimeout:noop,clearTimeout:noop,setInterval:noop,clearInterval:noop,requestAnimationFrame:noop,cancelAnimationFrame:noop,getComputedStyle:()=>fake,performance,fetch:async()=>({ok:false}),console,assert,now:()=>performance.now(),byteCount:s=>Buffer.byteLength(s),heap:()=>process.memoryUsage().heapUsed});
const execute=source=>vm.runInContext(source,ctx);
for(let name of files)vm.runInContext(fs.readFileSync(path.join(root,name),'utf8').replace(/startGame\(\);\s*$/,''),ctx,{filename:name});

execute(`(()=>{
 render=()=>{};s=fresh();normalizeWorld();
 assert.equal(validateGameSettings(),true);
 const broken=key=>JSON.parse(JSON.stringify(gameSettings))[key];
 function invalid(group,edit){
  const copy=broken(group);edit(copy);assert.throws(()=>validateGameSettings({...gameSettings,[group]:copy}),/Invalid/);
 }
 invalid('creation',c=>{c.npcHp='30'});
 invalid('nearby',c=>{c.food=[3,1]});
 invalid('gifts',c=>{c.preferences[0][0]=0});
 invalid('explorationEvents',c=>{c.regular=['unknown']});
 invalid('rewards',c=>{c.skullRate=1.1});
 const original=gameSettings.creation.npcHp;
 gameSettings.creation.npcHp=37;
 const n=npc('meeting','여');assert.equal(n.hp,37);
 n.hp=35;recoverNpcHealth();assert.equal(npcHealth(n),37);
 gameSettings.creation.npcHp=original;
 s.era='원시시대';s.customs.gender='여성 우위';
 n.beauty=2;assert.equal(abductionChance(n),44);
 setGameSettingOverride('era',s.era,'military.abductionBase',20);
 assert.equal(abductionChance(n),34);
 setGameSettingOverride('doctrine','gender','military.abductionBase',10,'여성 우위');
 assert.equal(abductionChance(n),24);
 assert.equal(resolveGameSetting('military','abductionBase',s.era,s.customs,0),0);
 assert.throws(()=>setGameSettingOverride('era','없는 시대','military.abductionBase',20),/reference/);
 assert.throws(()=>setGameSettingOverride('era',s.era,'military.abductionBase',101),/value/);
 setGameSettingOverride('doctrine','gender','military.abductionBase',null,'여성 우위');
 setGameSettingOverride('era',s.era,'military.abductionBase',null);
 assert.equal(abductionChance(n),44);
 const random=Math.random;let draws=0;Math.random=()=>{draws++;return 0};
 assert.equal(materialRank(1),'무지개');assert.equal(draws,0);
 const before=draws;item(true);assert.equal(draws-before,2);
 Math.random=random;
 const snap=JSON.stringify(GameData.snapshot(s,BUILD,false));
 assert.ok(!snap.includes('gameSettingOverrides')&&!snap.includes('femaleByEvent'));
})()`);
console.log('shared value, override, validation and RNG regressions passed');
