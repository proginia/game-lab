const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),{performance}=require('node:perf_hooks');
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),files=[...html.matchAll(/<script src="([^"?]+)(?:\?[^"]*)?"><\/script>/g)].map(m=>m[1]);
const noop=()=>{};const fake=new Proxy(function(){return fake},{get(t,p){if(p==='then')return undefined;if(p===Symbol.toPrimitive)return ()=>0;if(p===Symbol.iterator)return function*(){};if(p==='length')return 0;if(['clientWidth','width','innerWidth'].includes(p))return 480;if(['clientHeight','height','innerHeight'].includes(p))return 216;if(p==='measureText')return ()=>({width:20});if(p==='querySelectorAll')return ()=>[];if(p==='getBoundingClientRect')return ()=>({width:480,height:216,left:0,top:0});if(p==='children')return [];return fake},set(){return true},apply(){return fake}});
const local=new Map(),localStorage={getItem:k=>local.get(k)??null,setItem:(k,v)=>local.set(k,String(v)),removeItem:k=>local.delete(k)};
const ctx=vm.createContext({document:fake,window:fake,localStorage,location:fake,navigator:fake,setTimeout:noop,clearTimeout:noop,setInterval:noop,clearInterval:noop,requestAnimationFrame:noop,cancelAnimationFrame:noop,getComputedStyle:()=>fake,performance,fetch:async()=>({ok:false}),console,assert,now:()=>performance.now(),byteCount:s=>Buffer.byteLength(s),heap:()=>process.memoryUsage().heapUsed});
const execute=source=>vm.runInContext(source,ctx);
for(let name of files)vm.runInContext(fs.readFileSync(path.join(root,name),'utf8').replace(/startGame\(\);\s*$/,''),ctx,{filename:name});
class N{constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.style={};this.dataset={};this.className='';this._text='';this.classList={add:(...a)=>{this.className+=' '+a.join(' ')},remove:()=>{},contains:k=>this.className.split(' ').includes(k),toggle:()=>{}}}set textContent(t){this._text=String(t);this.children=[]}get textContent(){return this._text+this.children.map(n=>n.textContent??String(n)).join('')}append(...nodes){this.children.push(...nodes)}replaceChildren(...nodes){this._text='';this.children=nodes}setAttribute(){}addEventListener(){}remove(){}showModal(){this.open=true}close(){this.open=false}querySelectorAll(){return []}querySelector(){return null}getBoundingClientRect(){return {width:480,height:216,left:0,top:0}}getContext(){return fake}get scrollHeight(){return 100}get clientHeight(){return 100}get scrollWidth(){return 100}get clientWidth(){return 100}}

const metrics=[];
for(const year of [0,100,250,500]){
  ctx.raw=fs.readFileSync(path.join(root,'tests/benchmark-fixtures','year-'+year+'.json'),'utf8');
  ctx.year=year;
  metrics.push(execute(`(()=>{
    render=()=>{};
    s=GameData.decode(raw).state;
    const before=JSON.parse(raw), after=GameData.snapshot(s,BUILD,false);
    assert.equal(GameData.inspect(s).errors.length,0);
    assert.deepEqual(Object.keys(after.characters).sort(),Object.keys(before.characters).sort());
    const canonicalRefs=refs=>JSON.stringify(Object.fromEntries(Object.entries(refs).map(([k,v])=>[k,Array.isArray(v)?[...v].sort():v])));
    assert.equal(canonicalRefs(after.references),canonicalRefs(before.references));
    const result={year,beforeBytes:byteCount(raw),bytes:byteCount(JSON.stringify(after)),characters:GameData.records(s).length,family:homeFamily().length,residents:s.people.filter(residentWorker).length};
    const median=(fn,reset=()=>{})=>{
      const xs=[];
      for(let i=0;i<16;i++){reset();const t=performance.now();fn();if(i)xs.push(performance.now()-t)}
      return xs.sort((a,b)=>a-b)[7];
    };
    result.annual=median(()=>tick(),()=>{s=GameData.decode(raw).state;if(year===500)s.year=499});
    s=GameData.decode(raw).state;
    result.people=median(knownPeople);result.tree=median(familyGraph);result.heirs=median(heirCandidates);
    result.snapshot=median(()=>GameData.snapshot(s,BUILD,false));
    let parsed;result.decode=median(()=>GameData.decode(parsed),()=>{parsed=JSON.parse(raw)});
    return result;
  })()`));
}
execute(`(()=>{
  s=fresh();normalizeWorld();Math.random=()=>.5;
  const root=npc(), spouse=npc(), unrelated=npc(), child=npc(), protectedChild=npc();
  GameData.changeCharacterState(s,root,'resident');
  GameData.changeCharacterState(s,root,'job','guard');
  rememberFamilyUnion(root.fid,spouse.fid,'배우자',s.year);
  child.father=root.fid; protectedChild.father=root.fid; unrelated.father=spouse.fid;
  assert.ok(GameData.characterStatus(s,root).resident);
  assert.equal(GameData.characterStatus(s,root).job,'guard');
  assert.ok(GameData.changeCharacterState(s,root,'abduct','test'));
  assert.equal(GameData.characterStatus(s,root).job,null);
  assert.ok(GameData.changeCharacterState(s,root,'rescue'));
  assert.equal(GameData.characterStatus(s,root).job,'guard');
  assert.equal(independentFamily(root,new Set([protectedChild.fid])),3);
  assert.ok(root.independent&&spouse.independent&&child.independent);
  assert.ok(!unrelated.independent&&!protectedChild.independent);
  assert.equal(independentFamily(root,new Set([protectedChild.fid])),0);
  assert.equal(child.father,root.fid);
  assert.ok(s.familyUnions.some(u=>u.a===root.fid&&u.b===spouse.fid&&u.active));
  kill(root);
  assert.equal(GameData.characterStatus(s,root).alive,false);
  assert.equal(GameData.characterStatus(s,root).job,null);
  assert.equal(personByFid(root.fid),root);
})()`);
console.log(JSON.stringify(metrics,null,2));
