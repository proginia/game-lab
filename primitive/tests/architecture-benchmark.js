/* Node-only benchmark. Writes synthetic fixtures to an explicit output directory. */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const os = require('node:os');
const { gzipSync, gunzipSync } = require('node:zlib');
const { performance } = require('node:perf_hooks');
const root = path.resolve(__dirname, '..');
const out = process.argv[2];
if (!out) throw Error('Usage: node primitive/tests/architecture-benchmark.js OUTPUT_DIR');
fs.mkdirSync(out, { recursive: true });
const files = [...fs.readFileSync(path.join(root, 'index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
const bytes = value => Buffer.byteLength(typeof value === 'string' ? value : JSON.stringify(value));
function runtime(seed) {
  let state = seed >>> 0;
  const random = () => {
    state ^= state << 13; state ^= state >>> 17; state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
  const noop = () => {};
  const mock = new Proxy(noop, { get: (_,k) => k===Symbol.toPrimitive?()=>0:k==='querySelectorAll'?()=>[]:mock, apply: () => mock });
  const slots = new Map();
  const ctx = vm.createContext({
    document: mock, window: mock, location: mock, navigator: mock,
    localStorage: { getItem: k => slots.get(k) ?? null, setItem: (k,v) => slots.set(k,v), removeItem: k => slots.delete(k) },
    performance, random, resetRandom:()=>{state=seed>>>0}, setTimeout, clearTimeout, setInterval: noop, requestAnimationFrame: noop
  });
  const run = source => vm.runInContext(source, ctx);
  for (const f of files) vm.runInContext(fs.readFileSync(path.join(root,f),'utf8').replace(/startGame\(\);\s*$/,''), ctx, { filename:f });
  run(`
    Math.random=random;
    render=()=>{normalizeWorld();showPendingProposal();cancelResultCards()};
    s=fresh();render();
    function stepBenchmark(){
      const e=s.event.type;
      if(e==='heir'){
        const c=heirCandidates().filter(c=>!c.pending).sort((a,b)=>Number(b.direct)-Number(a.direct)||Number(b.n.age>=18)-Number(a.n.age>=18)||a.n.age-b.n.age)[0];
        if(!c)throw Error('No selectable heir');
        return chooseHeir(c.n.fid);
      }
      if(e==='incomingProposal')return answerIncomingProposal(true);
      if(e==='enslavedPlayer')return captiveTurn(true);
      if(e==='titleSuccession')return resolveInheritedTitle(false);
      if(e==='war')return resolveWar();
      if(e==='raid')return finish(()=>{s.wealth=Math.max(0,s.wealth-5);log('재산을 빼앗겼다.')});
      if(e==='home'||e==='property'||e==='foodArea'){
        if(s.p.age<12)return nearbyExplore();
        if(s.p.age>=40&&heirCandidates().some(c=>!c.pending&&c.direct&&c.n.age>=18))return succession();
        if(s.food<10||s.p.hp<65)return finish(()=>{s.food+=4;s.p.hp=Math.min(100,s.p.hp+restGain(s.p));log('집에서 휴식했다.')});
        if(s.spouse&&canBirthPair(s.p,s.spouse)&&s.kids.filter(k=>k.alive!==false).length<2)
          return finish(()=>s.kids.push(...makeLifeChildren(s.p,s.spouse,!s.spouse.concubine)));
        return exploreArrival();
      }
      if(['meeting','trade','rescue','rival'].includes(e)&&canMarry(person()))return encounterProposal(person());
      if(e==='gather')return finish(()=>{s.food+=R(3,8);log('식량을 채집했다.');if(R(1,100)<=5*luckFactor()){let seed=regionSeed();if(!s.seeds.includes(seed)){s.seeds.push(seed);log(seed+' 씨앗 발견')}}});
      return finish(()=>log('사건을 지나쳤다.'));
    }
  `);
  return { run, ctx, slots };
}

function samples(fn, setup=()=>{}, n=15) {
  const values=[];
  for(let i=0;i<=n;i++){
    setup();const t=performance.now();fn();const ms=performance.now()-t;
    if(i)values.push(ms);else var cold=ms;
  }
  const sorted=values.slice().sort((a,b)=>a-b);
  return {n,cold,mean:values.reduce((a,b)=>a+b,0)/n,median:sorted[n>>1],max:sorted.at(-1),values};
}
function classify(snap) {
  const groups={character:[],relation:[],membership:[],item:[],history:[],economy:[],world:[],other:[]};
  const relation=/^(father|mother|adoptiveParent|spouseId|familyUnions|relationshipAffinity|enemies|fatherLineage)$/;
  const history=/history|logs|death|killer|ancestors|controlledPeriods|captivityHistory/i;
  function put(k,v,fallback){
    if(v===undefined)return;
    const group=relation.test(k)?'relation':history.test(k)?'history':fallback;
    groups[group].push(bytes(JSON.stringify(k)+':'+JSON.stringify(v)));
  }
  for(const [k,v] of Object.entries(snap)){
    if(k==='characters')for(const n of Object.values(v))for(const [f,val] of Object.entries(n))put(f,val,'character');
    else if(k==='state')for(const [f,val] of Object.entries(v))put(f,val,/food|wealth|livestock|dogs|seeds/i.test(f)?'economy':/era|culture|custom|faith|warFactions|dynasty|biome/i.test(f)?'world':'other');
    else if(k==='references')for(const [f,val] of Object.entries(v))put(f,val,'membership');
    else put(k,v,/items|inventoryIds|warehouseIds/i.test(k)?'item':k==='facilities'?'economy':'other');
  }
  return Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,v.reduce((a,b)=>a+b,0)]));
}

async function main(){
  const attempts=[], checkpoints=[];
  for(let seed=1;seed<=50;seed++){
    const {run,ctx,slots}=runtime(seed), states=new Map();
    await run('GameStore.load()');
    let actions=0, annual500;
    while(actions++<3500){
      const [year,dead,gen,event]=run('[s.year,s.dead,s.gen,s.event.type]');
      if(year===499)annual500=run('GameStore.exportSave(s,BUILD)');
      if([0,100,250,500].includes(year)&&!states.has(year)){
        await run('GameStore.save(s,BUILD)');
        const raw=run('GameStore.exportSave(s,BUILD)');
        states.set(year,{raw,slots:Object.fromEntries([...slots].map(([k,v])=>[k,bytes(v)]))});
      }
      if(dead||year===500||year>500){
        attempts.push({seed,year,gen,event,dead,cause:run('s.p.deathCause??null')});
        break;
      }
      if(event==='heir')await run('GameStore.backupSuccession(s,BUILD)');
      await run('GameStore.save(s,BUILD)');
      run('stepBenchmark();render()');
    }
    if(attempts.at(-1)?.seed!==seed)attempts.push({seed,year:run('s.year'),reason:'action cap'});
    if(states.size!==4)continue;
    for(const [year,{raw,slots:slotBytes}] of states){
      const file=path.join(out,'year-'+year+'.json');
      fs.writeFileSync(file,raw);
      const snap=JSON.parse(raw), people=Object.values(snap.characters), live=people.filter(n=>n.alive!==false);
      const dead=people.filter(n=>n.alive===false), items=Object.values(snap.items), orphan=items.filter(i=>!i.owner);
      const breakdown=classify(snap), gzip=gzipSync(raw);
      ctx.raw=raw;ctx.parsed=snap;
      const setup=()=>run('s=GameData.decode(raw).state');
      setup();
      run(`(()=>{globalThis.pairs={close:null,far:null,unrelated:null};
        const records=GameData.records(s);
        findPairs: for(const a of records)for(const b of records){
          if(a===b)continue;
          const r=bloodRelation(a,b);
          if(!pairs.close&&[a.father,a.mother].includes(b.fid))pairs.close=[a.fid,b.fid];
          if(!pairs.far&&['사촌','방계 혈족','직계 후손'].includes(r))pairs.far=[a.fid,b.fid];
          if(!pairs.unrelated&&!r)pairs.unrelated=[a.fid,b.fid];
          if(Object.values(pairs).every(Boolean))break findPairs;
        }})()`);
      const pairs=run('pairs');
      const timed=(code,reset=false)=>{const compiled=new vm.Script(code);return samples(()=>compiled.runInContext(ctx),reset?setup:undefined)};
      ctx.annualRaw=year===500?annual500:raw;
      const annual=samples(()=>run('tick()'),()=>{ctx.resetRandom();run('s=GameData.decode(annualRaw).state')});
      setup();
      const avg=a=>a.length?a.reduce((v,n)=>v+bytes(n),0)/a.length:null;
      checkpoints.push({year,seed,gameYear:snap.year,gen:snap.generation,people:people.length,live:live.length,dead:dead.length,
        village:run('villageMembers().size'),outside:run('(()=>{const m=villageMembers();return GameData.active(s).filter(n=>n.alive!==false&&!m.has(n.fid)).length})()'),
        bloodRefs:people.reduce((v,n)=>v+[n.father,n.mother,n.adoptiveParent].filter(Boolean).length,0),
        unions:snap.state.familyUnions?.length??0,affinity:run('Object.values(s.relationshipAffinity||{}).reduce((n,v)=>n+(v&&typeof v==="object"?Object.keys(v).length:1),0)'),
        enemies:snap.state.enemies?.length??0,items:items.length,owned:items.length-orphan.length,orphan:orphan.length,orphanBytes:orphan.reduce((v,n)=>v+bytes(n),0),
        history:snap.historyIds.length,bytes:bytes(raw),gzip:gzip.length,slotBytes,breakdown,overhead:bytes(raw)-Object.values(breakdown).reduce((a,b)=>a+b,0),
        avgPerson:avg(people),avgLive:avg(live),avgDead:avg(dead),deadBytes:dead.reduce((v,n)=>v+bytes(n),0),pairs,
        timings:{annual,heirs:timed('heirCandidates()'),tree:timed('familyGraph()'),people:timed('knownPeople()'),
          snapshot:timed('GameData.snapshot(s,BUILD,false)'),stringify:samples(()=>JSON.stringify(snap)),parse:samples(()=>JSON.parse(raw)),
          decode:samples(()=>run('GameData.decode(parsed)'),()=>{ctx.parsed=JSON.parse(raw)}), gzip:samples(()=>gzipSync(raw)),gunzip:samples(()=>gunzipSync(gzip)),
          ...Object.fromEntries(Object.entries(pairs).map(([key,pair])=>[key,pair?timed('for(let i=0;i<100;i++)bloodRelation(...pairs.'+key+'.map(id=>personByFid(id)))'):null]))}});
    }
    break;
  }
  const result={build:145,environment:{node:process.version,os:os.platform()+' '+os.release(),arch:os.arch(),cpu:os.cpus()[0]?.model},attempts,checkpoints};
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(result,null,2)+'\n');
  console.log(JSON.stringify({attempts,checkpoints:checkpoints.map(x=>({year:x.year,gen:x.gen,bytes:x.bytes}))}));
}
main().catch(e=>{console.error(e);process.exitCode=1});
