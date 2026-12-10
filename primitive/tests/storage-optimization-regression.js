/* Schema 3 migration, data retention and gzip regression. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),{performance}=require('node:perf_hooks');
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),files=[...html.matchAll(/<script src="([^"?]+)(?:\?[^"]*)?"><\/script>/g)].map(m=>m[1]);
const noop=()=>{};const fake=new Proxy(function(){return fake},{get(t,p){if(p==='then')return undefined;if(p===Symbol.toPrimitive)return ()=>0;if(p===Symbol.iterator)return function*(){};if(p==='length')return 0;if(['clientWidth','width','innerWidth'].includes(p))return 480;if(['clientHeight','height','innerHeight'].includes(p))return 216;if(p==='measureText')return ()=>({width:20});if(p==='querySelectorAll')return ()=>[];if(p==='getBoundingClientRect')return ()=>({width:480,height:216,left:0,top:0});if(p==='children')return [];return fake},set(){return true},apply(){return fake}});
const local=new Map(),localStorage={getItem:k=>local.get(k)??null,setItem:(k,v)=>local.set(k,String(v)),removeItem:k=>local.delete(k)};
const ctx=vm.createContext({document:fake,window:fake,localStorage,location:fake,navigator:fake,setTimeout:noop,clearTimeout:noop,setInterval:noop,clearInterval:noop,requestAnimationFrame:noop,cancelAnimationFrame:noop,getComputedStyle:()=>fake,performance,Blob,Response,TextDecoder,TextEncoder,CompressionStream,DecompressionStream,atob,btoa,fetch:async()=>({ok:false}),console,assert,now:()=>performance.now(),byteCount:s=>Buffer.byteLength(s),heap:()=>process.memoryUsage().heapUsed});
const execute=source=>vm.runInContext(source,ctx);
for(let name of files)vm.runInContext(fs.readFileSync(path.join(root,name),'utf8').replace(/startGame\(\);\s*$/,''),ctx,{filename:name});

ctx.fixture=fs.readFileSync(path.join(root,'tests/benchmark-fixtures/year-500.json'),'utf8');
(async()=>{
 await execute(`(async()=>{
  render=()=>{};
  const slot='ancestral-life-v1-schema2';
  localStorage.setItem(slot,fixture);
  s=(await GameStore.load()).state;
  assert.ok(s);
  assert.equal(localStorage.getItem(slot),fixture);
  assert.equal(localStorage.getItem(slot+'-stage7-source'),fixture);
  const original=JSON.parse(fixture);
  assert.equal(GameData.records(s).length,Object.keys(original.characters).length);
  assert.equal(JSON.stringify(s.familyUnions),JSON.stringify(original.state.familyUnions));
  const highest=s.nextItem;
  const material={id:s.nextItem++,name:'돌',rank:'일반',history:[]};
  s.items.push(material);
  assert.ok(GameData.destroyItem(s,material,s.items));
  assert.ok(!GameData.context(s).itemTable.has(String(material.id)));
  const transferred={id:s.nextItem++,name:'조개',rank:'일반',history:[]};
  s.items.push(transferred);
  assert.ok(GameData.transfer(s,transferred,s.items,s.warehouse));
  const oldLogs=s.logs.slice();
  const spouse=npc('meeting',s.p.sex==='남'?'여':'남');
  const before=s.history.length;
  log('검증 혼인 성립',[s.p.fid,spouse.fid]);
  for(let i=0;i<130;i++)log('일반 돌 획득');
  assert.equal(s.history.length,before+1);
  assert.equal(s.logs.length,100);
  assert.ok(oldLogs.every(line=>!s.logs.includes(line)));
  assert.equal(GameData.personalHistory(s,spouse).filter(t=>t.includes('검증 혼인')).length,1);
  assert.equal(GameData.familyHistory(s).filter(t=>t.includes('검증 혼인')).length,1);
  const year=s.year;
  const first=GameStore.save(s,BUILD);
  s.year++;
  const second=GameStore.save(s,BUILD);
  await Promise.all([first,second]);
  assert.ok(localStorage.getItem(slot).startsWith('gzip-v1:'));
  assert.equal((await GameStore.load()).state.year,year+1);
  assert.equal((await GameStore.restoreBackup()).year,year);
  const exported=await GameStore.exportBytes(s,BUILD);
  assert.equal(exported[0],31);
  const round=(await GameStore.importBytes(exported)).state;
  assert.ok(round.nextItem>highest);
  assert.ok(round.warehouse.some(item=>item.id===transferred.id));
  assert.ok(!GameData.context(round).itemTable.has(String(material.id)));
  assert.equal(GameData.familyHistory(round).filter(t=>t.includes('검증 혼인')).length,1);
  const stream=globalThis.CompressionStream;
  globalThis.CompressionStream=class {constructor(){throw Error('test codec failure')}};
  try {
   await GameStore.save(s,BUILD);
   assert.equal(JSON.parse(localStorage.getItem(slot)).schemaVersion,3);
  } finally {globalThis.CompressionStream=stream}
  s=fresh();normalizeWorld();s.p.age=18;
  const recipe=Object.keys(equipmentDefs).find(key=>equipmentDefs[key].direct&&materialMatches({name:'돌',rank:'일반'},equipmentDefs[key]));
  assert.ok(recipe);
  for(const success of [true,false]){
   cancelResultCards();
   const stone={id:s.nextItem++,name:'돌',rank:'일반',history:[]};
   s.items.push(stone);
   const random=Math.random;
   const draws=success?[0]:[.999,0];
   Math.random=()=>draws.shift()??.5;
   try{assert.ok(craftEquipment(recipe,stone.id,'self'))}finally{Math.random=random}
   assert.ok(!s.items.includes(stone));
   assert.ok(!GameData.context(s).itemTable.has(String(stone.id)));
  }


  s=fresh();normalizeWorld();
  const predecessor=s.p;
  const victim=npc('meeting');
  victim.metCount=7;victim.lastMenopauseYear=4;victim.lastAutoBirthYear=2;
  kill(victim,'전쟁 부상',predecessor);
  const deathId=victim.deathEventId;
  assert.ok(GameData.historyById(s,deathId).includes('전쟁 부상'));
  assert.ok(GameData.personalHistory(s,predecessor).some(line=>line.includes('전쟁 부상')));
  for(let i=0;i<110;i++)log('식량 부족 · 체력 -1');
  assert.equal(personDeathCause(victim),'전쟁 부상');
  assert.ok(!s.logs.some(line=>line.includes(victim.name+' · 사망')));
  const prize=item(true);
  const awardId=prize.historyEventIds[0];
  assert.ok(itemDetailLines(prize).some(line=>line===GameData.historyById(s,awardId)));
  GameData.destroyItem(s,prize,s.items);
  const wire=JSON.stringify(GameData.snapshot(s,BUILD,false));
  const saved=JSON.parse(wire).characters[victim.fid];
  assert.equal(saved.metCount,undefined);
  assert.equal(saved.lastAutoBirthYear,undefined);
  assert.equal(saved.lastMenopauseYear,undefined);
  assert.equal(saved.killerFid,predecessor.fid);
  const restored=GameData.decode(wire).state;
  assert.equal(GameData.byId(restored,victim.fid).deathEventId,deathId);
  assert.ok(GameData.historyById(restored,awardId).includes(prize.name));

  s=fresh();normalizeWorld();
  const spouse154=npc('meeting',s.p.sex==='남'?'여':'남');
  assert.ok(marry(spouse154));
  spouse154.history.push(s.year+'년: '+s.p.name+(s.p.name.endsWith('아')?'와':'과')+' 결혼','확정되지 않은 기록');
  const old154=GameData.snapshot(s,153,false);
  const converted154=GameData.decode(JSON.stringify(old154));
  assert.ok(converted154.migrated);
  assert.deepEqual([...GameData.byId(converted154.state,spouse154.fid).history],['확정되지 않은 기록']);
  const again154=GameData.decode(JSON.stringify(GameData.snapshot(converted154.state,BUILD,false)));
  assert.ok(!again154.migrated);
  assert.equal(again154.state.history.length,converted154.state.history.length);
 })()`);
 console.log('Schema 2 source protection, history references, item deletion and transfer, gzip, queued save and backup: PASS');
})().catch(error=>{console.error(error);process.exitCode=1});
