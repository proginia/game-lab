/* Canonical entities and versioned wire representation. No browser or renderer dependencies. */
const GameData=(()=>{
 'use strict';
 const SCHEMA=3, roles=['people','kids','relatives','partners','ancestors','familyArchive'], contexts=new WeakMap();
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 const copy=v=>JSON.parse(JSON.stringify(v));
 const validId=v=>typeof v==='string'&&v.length>0&&!['__proto__','constructor','prototype'].includes(v);
 const uid=()=>globalThis.crypto?.randomUUID?.()||('save-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));
 const stamp=()=>new Date().toISOString();
 function basic(s){if(!s||typeof s!=='object'||!s.p||!s.event||!Number.isFinite(s.year)||!Number.isInteger(s.gen)||s.gen<1||!['history','items','people','kids','buildings','ancestors'].every(k=>Array.isArray(s[k])))throw Error('지원하지 않는 게임 데이터 형식');return s}
 function legacyIds(s){s.p.fid??='p'+s.gen;for(let [i,n] of s.ancestors.entries())n.fid??='p'+(i+1);for(let n of s.people)n.fid??=n.id!=null?'n'+n.id:undefined;for(let [i,n] of s.kids.entries())n.fid??='k'+s.gen+'-'+i;for(let n of [...(s.relatives||[]),...(s.partners||[]),...(s.familyArchive||[]),...s.ancestors.map(a=>a.spouse),s.spouse].filter(Boolean))n.fid??=(n.npcId??n.id)!=null?'n'+(n.npcId??n.id):undefined}
 function attach(s,meta=null,prior=null){
  basic(s);if(contexts.has(s))return contexts.get(s);
  legacyIds(s);let legacyLuck=new Map();for(let n of [s.p,...s.people,...(s.partners||[]),...s.kids,...(s.relatives||[]),...s.ancestors,...(s.familyArchive||[]),s.spouse,...s.ancestors.map(a=>a.spouse)])if(n?.fid&&Number.isInteger(n.luck))legacyLuck.set(n.fid,n.luck);let ctx={entities:new Map(),groups:new Map(),active:new Set(),itemTable:new Map(),births:new Map(),fatherChildren:new Map(),adoptedChildren:new Map(),pendingDeaths:new Set(),roleLists:{},conflicts:prior?.conflicts||[],facilities:prior?.facilities||[],meta:meta||{saveId:uid(),revision:0,createdAt:stamp(),savedAt:null},nextLegacy:1,nextNpc:Math.max(1,s.nextNpcIdCounter||1),nextFacility:Math.max(1,s.nextFacilityId||1),nextEvent:Math.max(1,s.nextHistoryId||1),eventIds:prior?.eventIds||[],definitions:null};contexts.set(s,ctx);
  const owning=new Map();
  function conflict(type,id,field,a,b){let record={type,id,field,kept:a,other:b};try{ctx.conflicts.push(copy(record))}catch(_){ctx.conflicts.push({type,id,field,description:'순환 참조로 원본 백업 참조 필요'})}}
  function bindParent(n,key,index){
   let parent=n[key];
   function add(id){
    if(!id)return;
    if(!index.has(id))index.set(id,new Set());
    index.get(id).add(n.fid);
   }
   Object.defineProperty(n,key,{enumerable:true,configurable:true,get:()=>parent,set:value=>{
    if(value===parent)return;
    const previous=index.get(parent);
    if(previous){previous.delete(n.fid);if(!previous.size)index.delete(parent);}
    parent=value;add(parent);
   }});
   add(parent);
  }
  function addChar(n,role='runtime',migrate=false){
   if(!n||typeof n!=='object')return null;let id=n.fid;if(!validId(id)){id='legacy:'+ctx.nextLegacy++;while(ctx.entities.has(id))id='legacy:'+ctx.nextLegacy++;n.fid=id}
   const numeric=Number(n.id??n.npcId??(/^n(\d+)$/.exec(id)||[])[1]);if(Number.isFinite(numeric))ctx.nextNpc=Math.max(ctx.nextNpc,Math.floor(numeric)+1);
   let existing=ctx.entities.get(id);if(existing===n)return n;
   if(existing){
    for(let [k,v] of Object.entries(n)){if(k==='fid'||k==='spouse'||k==='items')continue;if(v===undefined)continue;if(existing[k]==null){existing[k]=v;continue}
     if(k==='history'){existing.history=[...new Set([...(existing.history||[]),...(Array.isArray(v)?v:[])])];continue}
     if(k==='traits'||k==='latentTraits'){existing[k]={...(v||{}),...(existing[k]||{})};continue}
     if(k==='birthCount'){existing[k]=Math.max(existing[k]||0,v||0);continue}
     if(k==='menopause'){existing[k]=!!(existing[k]||v);continue}
     if(k==='alive'&&existing!==ctx.player&&v===false){existing.alive=false;continue}
     if(k==='hp'&&existing!==ctx.player&&Number.isFinite(v)&&Number.isFinite(existing.hp)){if(migrate&&existing.hp!==v)conflict('character',id,k,Math.min(existing.hp,v),Math.max(existing.hp,v));existing.hp=Math.min(existing.hp,v);continue}
     if(k==='relation'&&role==='relatives'){existing[k]=v;continue}
     if(migrate&&JSON.stringify(existing[k])!==JSON.stringify(v))conflict('character',id,k,existing[k],v)
    }
    if(Array.isArray(n.items)&&n.items!==existing.items){existing.items??=[];for(let i of n.items){if(!existing.items.some(x=>x.id!=null&&x.id===i.id))existing.items.push(i);else if(migrate){let first=existing.items.find(x=>x.id===i.id);if(JSON.stringify(first)!==JSON.stringify(i))conflict('item-copy',i.id,'record',first,i)}}}
    if(n.spouse&&!existing.spouse)existing.spouse=n.spouse;
    return existing
   }
   n.birthYear??=Number.isFinite(n.born)?n.born:Number.isFinite(n.age)?s.year-n.age:undefined;ctx.entities.set(id,n);ctx.groups.set(id,[n]);let alive=n.alive;Object.defineProperty(n,'alive',{enumerable:true,configurable:true,get:()=>alive,set:v=>{alive=v;if(v===false){ctx.active.delete(id);if(n.resident||n.job!=='idle'||n.hp!==0)ctx.pendingDeaths.add(id)}else{ctx.active.add(id);ctx.pendingDeaths.delete(id)}}});if(alive!==false)ctx.active.add(id);else ctx.pendingDeaths.add(id);bindParent(n,'mother',ctx.births);bindParent(n,'father',ctx.fatherChildren);bindParent(n,'adoptiveParent',ctx.adoptedChildren);if(ctx.itemReady)installItems(n,'items',n.items||[]);
   return n
  }
  ctx.player=addChar(s.p,'player',true);
  for(let k of roles){const raw=s[k]||[];ctx.roleLists[k]=raw.map(n=>addChar(n,k,true))}
  // Historical spouse fields are references; their own records may not be in another list.
  for(let a of ctx.roleLists.ancestors)if(a.spouse)a.spouse=addChar(a.spouse,'ancestor-spouse',true);
  ctx.spouse=addChar(s.spouse,'spouse',true);
  if(!ctx.roleLists.partners.length&&ctx.spouse)ctx.roleLists.partners.push(ctx.spouse);
  if(prior?.extraCharacters)for(let n of prior.extraCharacters)addChar(n,'history',true);for(let [id,luck] of legacyLuck)if(ctx.entities.has(id))ctx.entities.get(id).luck=luck;
  function uniqueRole(a){let seen=new Set();return a.filter(n=>{if(!n||seen.has(n.fid))return false;seen.add(n.fid);return true})}
  function roleArray(a){a=uniqueRole(a);return new Proxy(a,{get(t,k,r){if(k==='push')return (...values)=>{for(let raw of values){let n=addChar(raw,'runtime');if(n&&!t.some(x=>x.fid===n.fid))t.push(n)}return t.length};return Reflect.get(t,k,r)},set(t,k,v){if(typeof k==='string'&&/^\d+$/.test(k)&&v&&typeof v==='object')v=addChar(v,'runtime');return Reflect.set(t,k,v)}})}
  for(let k of roles){ctx.roleLists[k]=roleArray(ctx.roleLists[k]);Object.defineProperty(s,k,{enumerable:true,configurable:true,get:()=>ctx.roleLists[k],set:v=>{ctx.roleLists[k]=roleArray((v||[]).map(n=>addChar(n,k)))}})}
  for(let k of ['p','spouse']){let key=k==='p'?'player':'spouse';Object.defineProperty(s,k,{enumerable:true,configurable:true,get:()=>ctx[key],set:v=>{ctx[key]=addChar(v,k)}})}
  ctx.addChar=addChar;
  // Stable, never-reused item IDs. Keep removed instances for history.
  let next=Math.max(1,Number(s.nextItem)||1);
  s.abandonedVillages??=[];const pools=[['inventory',s.items],['warehouse',s.warehouse??=[]],...s.abandonedVillages.map(v=>['village:'+v.id,v.items??=[]]),...[...ctx.entities].map(([id,n])=>['character:'+id,n.items??=[]])];
  for(let [,pool] of pools)for(let i of pool)if(Number.isFinite(Number(i.id)))next=Math.max(next,Number(i.id)+1);
  if(prior?.itemRecords)for(let i of prior.itemRecords){ctx.itemTable.set(String(i.id),i);next=Math.max(next,Number(i.id)+1||0)}
  function addItem(i){if(!i||typeof i!=='object')throw Error('잘못된 아이템');if(i.id==null)i.id=Math.max(next,Number(s.nextItem)||1);next=Math.max(next,Number(i.id)+1||0);s.nextItem=Math.max(Number(s.nextItem)||1,next);let key=String(i.id),old=ctx.itemTable.get(key);if(old&&old!==i){if(JSON.stringify(old)!==JSON.stringify(i))conflict('item',key,'record',old,i);return old}ctx.itemTable.set(key,i);return i}
  for(let [owner,pool] of pools){let keep=[];for(let i of pool){let item=addItem(i),id=String(item.id);if(owning.has(id)){conflict('ownership',id,'owner',owning.get(id),owner);continue}owning.set(id,owner);keep.push(item)}pool.splice(0,pool.length,...keep)}
  s.nextItem=Math.max(Number(s.nextItem)||1,next);ctx.addItem=addItem;
  function itemArray(a,owner){return new Proxy(a,{set(t,k,v){if(typeof k==='string'&&/^\d+$/.test(k)&&v&&typeof v==='object'){if(!ctx.itemTable.has(String(v.id))&&!v.originatorId){let id=owner===s?ctx.player?.fid:owner.fid;if(id)v.originatorId=id}v=addItem(v)}return Reflect.set(t,k,v)}})}
  function installItems(o,k,initial){let arr=itemArray(initial.map(addItem),o);Object.defineProperty(o,k,{enumerable:true,configurable:true,get:()=>arr,set:v=>{arr=itemArray((v||[]).map(addItem),o)}})}
  installItems(s,'items',s.items);installItems(s,'warehouse',s.warehouse);for(let v of s.abandonedVillages)installItems(v,'items',v.items);for(let n of ctx.entities.values())installItems(n,'items',n.items||[]);ctx.itemReady=true;
  for(let n of ctx.entities.values())if(n.alive===false&&n!==ctx.player)n.hp=0;
  for(let u of s.familyUnions||[])u.id??=relationId(u.a,u.b);
  s.nextNpcIdCounter=Math.max(ctx.nextNpc,1);s.nextFacilityId=ctx.nextFacility;s.nextHistoryId=ctx.nextEvent;
  return ctx
 }
 function context(s){return contexts.get(s)||attach(s)}
 function records(s){return [...context(s).entities.values()]}
 function groups(s){return context(s).groups}
 function active(s){let ctx=context(s);return [...ctx.active].map(id=>ctx.entities.get(id)).filter(Boolean)}
 function byId(s,id){return context(s).entities.get(id)||null}
 function nextNpcId(s){let c=context(s),id=Math.max(c.nextNpc,s.nextNpcIdCounter||1);c.nextNpc=id+1;s.nextNpcIdCounter=id+1;return id}
 function transfer(s,item,from,to){if(!item||!Array.isArray(from)||!Array.isArray(to))return false;let at=from.indexOf(item);if(at<0)at=from.findIndex(i=>i.id===item.id);if(at<0)return false;if(from===to)return true;if(to.some(i=>i.id===item.id))throw Error('아이템 중복 소유: '+item.id);from.splice(at,1);to.push(context(s).addItem(item));return true}
 function relationId(a,b){return 'union:'+JSON.stringify([a,b].sort())}
 function addFacility(s,kind){let c=context(s);s.buildings.push(kind);c.facilities.push({id:'facility:'+c.nextFacility++,kind,workers:[]});s.nextFacilityId=c.nextFacility}
 function clearFacilities(s){context(s).facilities=[];s.buildings=[]}
 function trimLogs(s){if(Array.isArray(s.logs)&&s.logs.length>gameSettings.history.logLimit)s.logs.splice(0,s.logs.length-gameSettings.history.logLimit)}
 function routineHistory(text){return /^(?:도움 받음|이주)$| 부족에서 등장$/.test(text)|| /^(?:친분 형성|도움 제공|식량 부족|생활 식량|작업 실패|작업 배치|작업 교대|시설 건설|휴식|청혼 거절)(?:\s|[·!.,]|$)/.test(text)||/^일반 .+ (?:획득|제작 성공)(?:\s|[!.,]|$)/.test(text)}
 function eventText(line){return line.replace(/^\[\d+년 \/ \d+대\] |^-?\d+년: /,'')}
 function personalHistory(s,n){const ids=context(s).eventIds,actors=s.historyActors||{};return [...(n.history||[]),...s.history.flatMap((line,i)=>actors[ids[i]]?.includes(n.fid)?[line]:[])]}
 function familyHistory(s){
  const c=context(s),family=new Set(),pending=[s.p,...s.ancestors];
  while(pending.length){
   const n=pending.pop();
   if(!n||family.has(n.fid))continue;
   family.add(n.fid);
   for(const id of [n.father,n.mother,n.adoptiveParent])if(id)pending.push(c.entities.get(id));
  }
  const actors=s.historyActors||{};
  return s.history.filter((line,i)=>{
   const participants=actors[c.eventIds[i]];
   return !participants||participants.some(id=>family.has(id));
  }).sort((a,b)=>(Number(a.match(/^\[(\d+)/)?.[1])||0)-(Number(b.match(/^\[(\d+)/)?.[1])||0));
 }
 function historyById(s,id){const index=context(s).eventIds.indexOf(id);return index<0?null:s.history[index]}
 function recordDeath(s,n){
  if(n.deathEventId)return;
  const year=n.deathYear??s.year,cause=n.deathCause,killer=n.killerName;
  const spouses=(s.familyUnions||[]).filter(u=>u.active!==false&&(u.a===n.fid||u.b===n.fid)).map(u=>u.a===n.fid?u.b:u.a).filter(id=>characterAlive(byId(s,id)));
  n.deathEventId=historyPush(s,'['+year+'년 / '+s.gen+'대] '+n.name+' 사망'+(cause&&cause!=='기록 없음'?' · '+cause:'')+(killer?' · 살해자: '+killer:''),[n.fid,n.killerFid,...spouses]);
 }
 function historyPush(s,line,actors=[]){let c=context(s);syncHistory(s);s.history.push(line);c.eventIds.push('history:'+c.nextEvent++);s.nextHistoryId=c.nextEvent;if(actors.length){s.historyActors??={};s.historyActors[c.eventIds.at(-1)]=[...new Set(actors.filter(Boolean))]}return c.eventIds.at(-1)}
 function historyRemove(s,i){let c=context(s);syncHistory(s);s.history.splice(i,1);const [id]=c.eventIds.splice(i,1);if(s.historyActors)delete s.historyActors[id]}
 function itemKind(i){return i.artifact?'artifact:'+i.artifact:i.gear?'gear:'+i.gear:i.skull?'skull:'+i.skull:i.hide?'hide:'+i.hide:'material:'+i.name}
 function characterAlive(n){return !!n&&n.alive!==false&&(n.hp==null||n.hp>0)}
 function canLiveInVillage(s,n){
  return characterAlive(n)&&eligibleVillageFlags(s,n);
 }
 function eligibleVillageFlags(s,n){return n.fid!==s.p.fid&&!n.independent&&!n.abducted&&!n.taken&&!n.captor&&n.captiveAt==null;
 }
 function isResident(s,n){return canLiveInVillage(s,n)&&!!n.resident}
 function changeCharacterState(s,n,transition,value){
  if(!n)return false;
  switch(transition){
   case 'death': n.alive=false; if(n!==s.p){n.hp=0;delete n.desiredGift} break;
   case 'independent':
    if(n===s.p||!characterAlive(n))return false;
    n.independent=true; break;
   case 'resident':
    if(!canLiveInVillage(s,n))return false;
    n.resident=true; delete n.villageAbsent;
    if(!n.job||n.job==='idle')n.job='food';
    return true;
   case 'settleCaptive':
    if(!canLiveInVillage(s,n))return false;
    n.resident=true; n.enslaved=!!value; n.job='food';
    delete n.villageAbsent;
    return true;
   case 'family': n.resident=false; n.job='idle'; return true;
   case 'depart': n.resident=false; n.job='idle'; return true;
   case 'abduct':
    if(!canLiveInVillage(s,n))return false;
    n.abductionWasResident=!!n.resident;
    n.abducted=true; n.abductionFaction=value; n.resident=false;
    // Keep the job preference for release; the current worker view excludes captives.
    return true;
   case 'rescue':
    if(!n.abducted)return false;
    n.abducted=false; n.abductionFaction=null;
    n.resident=canLiveInVillage(s,n)&&!!n.abductionWasResident;
    n.abductionWasResident=false;
    return true;
   case 'release':
    n.enslaved=false; n.captor=null; n.released=true;
    n.resident=!!value&&canLiveInVillage(s,n); n.job='food';
    return true;
   case 'returnChild':
    if(!characterAlive(n))return false;
    delete n.captiveAt; delete n.villageAbsent;
    n.independent=false; n.birthHouseholdCurrent='home';
    n.resident=false; n.job='idle';
    return true;
   case 'job':
    if(!isResident(s,n))return false;
    n.job=value; return true;
   default: return false;
  }
  n.resident=false; n.job='idle';
  return true;
 }
 function characterStatus(s,n){
  if(!n)return null;
  const alive=characterAlive(n);
  const villageEligible=alive&&eligibleVillageFlags(s,n);
  return {
   fid:n.fid, alive, villageEligible, resident:villageEligible&&!!n.resident,
   independent:!!n.independent, enslaved:!!n.enslaved, abducted:!!n.abducted,
   captive:n.fid===s.p.fid?!!s.playerCaptivity:!!(n.taken||n.captor||n.captiveAt!=null||
    s.event?.type==='captive'&&s.event.id!=null&&s.event.id===n.id),
   job:villageEligible&&n.resident?n.job:null
  };
 }
 function normalizeDeaths(s){
  const ctx=context(s);
  for(const id of ctx.pendingDeaths){
   const n=ctx.entities.get(id);
   if(n?.alive===false&&(n!==s.p||s.p.hp<=0||s.dead))changeCharacterState(s,n,'death');
  }
  ctx.pendingDeaths.clear();
  if((s.p.hp<=0||s.dead)&&(s.p.alive!==false||s.p.resident||s.p.job!=='idle'))changeCharacterState(s,s.p,'death');
 }
 function childrenOf(s,fid){
  const ctx=context(s);
  return new Set([...ctx.births.get(fid)||[],...ctx.fatherChildren.get(fid)||[],...ctx.adoptedChildren.get(fid)||[]]);
 }
 function syncFacilities(s){let c=context(s),old=c.facilities.slice(),next=[];for(let kind of s.buildings){let at=old.findIndex(f=>f.kind===kind),f=at<0?{id:'facility:'+c.nextFacility++,kind}:old.splice(at,1)[0];next.push({...f,workers:[...(f.workers||[])]})}const byJob=new Map();for(const n of s.people)if(isResident(s,n)){if(!byJob.has(n.job))byJob.set(n.job,[]);byJob.get(n.job).push(n)}const jobs=facilityJobByKind;for(let [kind,job] of Object.entries(jobs)){let facilities=next.filter(f=>f.kind===kind),workers=byJob.get(job)||[];let available=new Set(workers.map(n=>n.fid));for(let f of facilities){f.workers=f.workers.slice(0,gameSettings.facilities.workersPerBuilding).filter(id=>available.delete(id))}for(let f of facilities)while(f.workers.length<gameSettings.facilities.workersPerBuilding&&available.size){let id=available.values().next().value;f.workers.push(id);available.delete(id)}}c.facilities=next;s.nextFacilityId=c.nextFacility;return next}
 function syncHistory(s){let c=context(s);while(c.eventIds.length<s.history.length)c.eventIds.push('history:'+c.nextEvent++);if(c.eventIds.length>s.history.length)c.eventIds.length=s.history.length;s.nextHistoryId=c.nextEvent;return c.eventIds}
 function destroyItem(s,item,pool){
  const index=pool.indexOf(item);
  if(index<0)return false;
  pool.splice(index,1);
  context(s).itemTable.delete(String(item.id));
  clearItemReferences(s,item.id);
  return true;
 }
 function clearItemReferences(s,id){
  for(const [slot,value] of Object.entries(s.equipment||{}))if(String(value)===String(id))s.equipment[slot]=null;
  if(String(s.displaySkullId)===String(id))s.displaySkullId=null;
 }
 const deadTransient=['desiredGift','metCount','lastAutoBirthYear','lastMenopauseYear'];
 function compactDead(n){
  for(const key of deadTransient)delete n[key];
  if(n.resident===false)delete n.resident;
  if(n.job==='idle')delete n.job;
 }
 function retainLegacyDeaths(s){
  for(const n of context(s).entities.values()){
   if(n.alive!==false&&!(n===s.p&&n.hp<=0))continue;
   if(!n.killerName){
    const killers=new Set((n.history||[]).map(line=>line.match(/^\d+년: (.+)에게 살해됨$/)?.[1]).filter(Boolean));
    if(killers.size===1)n.killerName=killers.values().next().value;
   }
   if(n.deathCause&&n.deathCause!=='기록 없음')continue;
   if((n.history||[]).some(line=>/자연사 · 사망/.test(line)))n.deathCause='자연사';
   else if(n.killerName)n.deathCause='살해';
   else{
    const year=n.deathYear??s.graves?.find(g=>g.fid===n.fid)?.year;
    if(!Number.isFinite(year))continue;
    const periods=(s.controlledPeriods||[]).filter(p=>p.fid===n.fid&&(p.startYear==null||p.startYear<=year)&&(p.endYear==null||p.endYear>=year));
    const generation=periods.length===1?periods[0].generation:n===s.p?s.gen:null;
    if(generation==null)continue;
    const prefix='['+year+'년 / '+generation+'대] ';
    const causes=new Set((s.logs||[]).filter(line=>line.startsWith(prefix)).map(line=>{
     const text=line.slice(prefix.length);
     if(/^노화 · 체력 -/.test(text))return '노화';
     if(/^식량 부족 · 체력 -/.test(text))return '식량 부족';
     if(/원수와의 결투 패배/.test(text))return '결투 패배';
     return null;
    }).filter(Boolean));
    if(causes.size===1)n.deathCause=causes.values().next().value+' (기록 기반 추정)';
   }
  }
 }
 function mergeLegacyMarriageHistory(s){
  const c=context(s),indices=new Map(),names=new Map(),redundant=new Set();
  syncHistory(s);
  for(const n of c.entities.values())names.set(n.name,(names.get(n.name)||0)+1);
  for(let i=0;i<s.history.length;i++){
   const match=s.history[i].match(/^\[(\d+)년 \/ \d+대\] (.+)$/);
   if(!match)continue;
   const key=match[1]+':'+match[2];
   if(!indices.has(key))indices.set(key,[]);
   indices.get(key).push(i);
  }
  for(const union of s.familyUnions||[]){
   const a=c.entities.get(union.a),b=c.entities.get(union.b),year=union.formedYear;
   if(!a||!b||!Number.isInteger(year)||names.get(a.name)!==1||names.get(b.name)!==1)continue;
   const forms=(x,y)=>[x.name+' · '+y.name+'과 결혼했다.',x.name+' · '+y.name+'와 결혼했다.',x.name+' · '+y.name+' 중매 성공 · 혼인 성립'];
   const matches=[...forms(a,b),...forms(b,a)].flatMap(text=>indices.get(year+':'+text)||[]);
   if(union.kind==='납치혼 배우자'){
    for(const [captor,captive] of [[a,b],[b,a]]){
     const summaries=[captor.name+'과 납치혼',captor.name+'와 납치혼',captive.name+' · '+captor.name+'과 납치혼'];
     const details=[captor.name+' · '+captive.name+'과 혼인 관계 성립',captor.name+' · '+captive.name+'와 혼인 관계 성립'];
     const summary=summaries.flatMap(text=>indices.get(year+':'+text)||[]);
     const detail=details.flatMap(text=>indices.get(year+':'+text)||[]);
     if(summary.length===1&&detail.length===1&&Math.abs(summary[0]-detail[0])===1){
      const id=c.eventIds[summary[0]],removed=c.eventIds[detail[0]];
      if((s.historyActors?.[removed]||[]).some(fid=>fid!==a.fid&&fid!==b.fid))continue;
      s.historyActors??={};
      s.historyActors[id]=[...new Set([...(s.historyActors[id]||[]),a.fid,b.fid])];
      redundant.add(detail[0]);
     }
    }
   }
   if(matches.length!==1)continue;
   const id=c.eventIds[matches[0]];
   s.historyActors??={};
   s.historyActors[id]=[...new Set([...(s.historyActors[id]||[]),a.fid,b.fid])];
   for(const [person,partner] of [[a,b],[b,a]]){
    const matching=line=>['과 결혼','와 결혼','과 혼인','와 혼인'].some(ending=>line===year+'년: '+partner.name+ending);
    if(person.history?.filter(matching).length===1)person.history=person.history.filter(line=>!matching(line));
   }
  }
  for(const index of [...redundant].sort((a,b)=>b-a))historyRemove(s,index);
 }
 function compact(s){
  retainLegacyDeaths(s);
  for(const n of context(s).entities.values()){
   if(n.birthStatus)continue;
   if(n.captiveBirth)n.birthStatus='captive';
   else if(n.legitimate===true&&!n.adoptiveParent)n.birthStatus='legitimate';
  }
  mergeLegacyMarriageHistory(s);
  trimLogs(s);
  for(let i=s.history.length-1;i>=0;i--)if(routineHistory(eventText(s.history[i])))historyRemove(s,i);
  const c=context(s);
  for(const n of c.entities.values()){
   if(n.history?.some(line=>routineHistory(eventText(line))))n.history=n.history.filter(line=>!routineHistory(eventText(line)));
   if(n.alive===false&&n!==s.p)compactDead(n);
  }
 }
 function snapshot(s,gameVersion,advance=true){trimLogs(s);const c=context(s),itemOwners={},inventoryIds=[],warehouseIds=[],characterItems={},villageWarehouseIds={};let addPool=(owner,pool,out)=>{for(let raw of pool||[]){let item=c.addItem(raw),id=String(item.id);if(own(itemOwners,id))throw Error('아이템 중복 소유: '+id);itemOwners[id]=owner;out.push(id)}};
  addPool('inventory',s.items,inventoryIds);addPool('warehouse',s.warehouse,warehouseIds);for(let v of s.abandonedVillages||[]){let ids=[];addPool('village:'+v.id,v.items,ids);villageWarehouseIds[v.id]=ids}for(let [id,n] of c.entities){let ids=[];addPool('character:'+id,n.items,ids);if(ids.length)characterItems[id]=ids}
  let characters=Object.create(null);for(let [id,n] of c.entities){let {items,spouse,...plain}=n;if(n.alive===false&&n!==s.p)compactDead(plain);characters[id]={...plain,...(spouse?.fid?{spouseId:spouse.fid}:{})}}
  let items=Object.create(null);for(let [id,i] of c.itemTable){let owner=itemOwners[id];if(!owner){c.itemTable.delete(id);clearItemReferences(s,id);continue;}items[id]={...i,kindId:itemKind(i),owner,ownerId:owner?.startsWith('character:')?owner.slice(10):owner==='inventory'?s.p.fid:null}}
  let activeIds=active(s).filter(n=>n!==s.p||s.p.hp>0&&!s.dead).map(n=>n.fid),activeSet=new Set(activeIds);let references={playerId:s.p.fid,spouseId:s.spouse?.fid||null,activeCharacterIds:activeIds,historicalCharacterIds:[...c.entities.keys()].filter(id=>!activeSet.has(id)),residentIds:s.people.filter(n=>isResident(s,n)).map(n=>n.fid)};for(let k of roles)references[k+'Ids']=s[k].map(n=>n.fid);
  const omit=new Set(['p','spouse','items','warehouse','buildings','abandonedVillages',...roles]);let state={};for(let [k,v] of Object.entries(s))if(!omit.has(k))state[k]=v;
  state.abandonedVillages=(s.abandonedVillages||[]).map(({items,...v})=>v);const facilities=syncFacilities(s),historyIds=syncHistory(s);state.nextFacilityId=s.nextFacilityId;state.nextHistoryId=s.nextHistoryId;state.nextItem=s.nextItem;
  const now=stamp(),m={...c.meta,revision:c.meta.revision+(advance?1:0),savedAt:advance?now:c.meta.savedAt||now};if(advance)c.meta=m;
  return {schemaVersion:SCHEMA,gameVersion:String(gameVersion),...m,year:s.year,generation:s.gen,state,characters,references,items,inventoryIds,warehouseIds,characterItems,villageWarehouseIds,facilities,historyIds,conflicts:c.conflicts}
 }
 function decode(raw){let e=typeof raw==='string'?JSON.parse(raw):raw;if(e?.schema===1&&e.state)e=e.state;
  if(e?.schemaVersion==null){basic(e);attach(e);compact(e);return {state:e,migrated:true}}
  if(e.schemaVersion!==SCHEMA&&e.schemaVersion!==2)throw Error('지원하지 않는 저장 버전: '+e.schemaVersion);
  if(!e.state||!e.characters||!e.references||!e.items||!validId(e.saveId)||!Number.isInteger(e.revision)||e.revision<0||!Array.isArray(e.facilities)||!Array.isArray(e.inventoryIds)||!Array.isArray(e.warehouseIds)||!e.characterItems||!roles.every(k=>Array.isArray(e.references[k+'Ids']))||e.year!==e.state.year||e.generation!==e.state.gen||!Number.isFinite(Date.parse(e.createdAt))||!Number.isFinite(Date.parse(e.savedAt)))throw Error('저장 데이터 구조 오류');
  let c=e.characters,refs=e.references,table=e.items,rawItems=Object.create(null);for(let [id,i] of Object.entries(table)){if(String(i.id)!==id)throw Error('아이템 ID 불일치: '+id);let {kindId,owner,ownerId,...rest}=i;rawItems[id]=rest}
  let entities=Object.create(null);for(let [id,n] of Object.entries(c)){if(!validId(id)||n.fid!==id)throw Error('인물 ID 불일치: '+id);let {spouseId,...plain}=n;entities[id]=plain}
  const get=id=>{if(!own(entities,id))throw Error('존재하지 않는 인물: '+id);return entities[id]},item=id=>{if(!own(rawItems,String(id)))throw Error('존재하지 않는 아이템: '+id);return rawItems[String(id)]};
  for(let [id,n] of Object.entries(c)){if(n.spouseId)entities[id].spouse=get(n.spouseId);entities[id].items=(e.characterItems?.[id]||[]).map(item)}
  let usedItems=new Set();for(let [owner,ids] of [['inventory',e.inventoryIds||[]],['warehouse',e.warehouseIds||[]],...Object.entries(e.villageWarehouseIds||{}).map(([id,ids])=>['village:'+id,ids]),...Object.entries(e.characterItems||{}).map(([id,ids])=>['character:'+id,ids])])for(let id of ids){let key=String(id);if(!own(table,key)||usedItems.has(key)||table[key].owner!==owner)throw Error('아이템 소유권 불일치: '+key);usedItems.add(key)}
  for(let [id,i] of Object.entries(table))if(i.owner!=null&&!usedItems.has(id))throw Error('소유 아이템 참조 누락: '+id);
  let villages=(e.state.abandonedVillages||[]).map(v=>({...v,items:(e.villageWarehouseIds?.[v.id]||[]).map(item)}));if(Object.keys(e.villageWarehouseIds||{}).some(id=>!villages.some(v=>v.id===id)))throw Error('이전 마을 참조 누락');let s={...e.state,abandonedVillages:villages,p:get(refs.playerId),spouse:refs.spouseId?get(refs.spouseId):null,items:(e.inventoryIds||[]).map(item),warehouse:(e.warehouseIds||[]).map(item),buildings:e.facilities.map(f=>f.kind)};
  for(let k of roles)s[k]=(refs[k+'Ids']||[]).map(get);
  basic(s);attach(s,{saveId:e.saveId,revision:e.revision,createdAt:e.createdAt,savedAt:e.savedAt},{conflicts:e.conflicts||[],facilities:e.facilities,eventIds:e.historyIds,extraCharacters:Object.values(entities),itemRecords:Object.entries(rawItems).filter(([id])=>usedItems.has(id)).map(([,i])=>i)});for(const id of Object.keys(rawItems))if(!usedItems.has(id)){s.nextItem=Math.max(s.nextItem||1,Number(id)+1||1);clearItemReferences(s,id)}const migrated=e.schemaVersion!==SCHEMA||Number(e.gameVersion)<157;if(migrated)compact(s);return {state:s,migrated}
 }
 function inspect(s){let c=context(s),errors=[],seen=new Map(),artifacts=new Map(),add=(type,id,detail)=>errors.push({type,id,detail});for(let k of roles){let used=new Set();for(let n of s[k]){if(used.has(n.fid))add('duplicate-role',n.fid,k);used.add(n.fid);if(c.entities.get(n.fid)!==n)add('noncanonical-character',n.fid,k)}}if(!s.p||c.entities.get(s.p.fid)!==s.p)add('player',s.p?.fid,'현재 플레이어 참조');for(let [id,n] of c.entities){for(let key of ['father','mother','adoptiveParent','killerFid'])if(n[key]&&(!c.entities.has(n[key])||n[key]===id))add('character-reference',id,key+': '+n[key]);if(n.alive===false&&n.resident)add('dead-worker',id,n.job);if((n.alive!==false)!==c.active.has(id))add('active-character-mismatch',id,'활성 상태');if(n.resident&&n.job&&['guard','warehouse','farm','livestock','workshop'].includes(n.job)&&!s.buildings.includes(({guard:'경비초소',warehouse:'창고',farm:'밭',livestock:'가축우리',workshop:'작업장'})[n.job]))add('facility-reference',id,n.job)}
  let periods=new Set();for(let p of s.controlledPeriods||[]){if(!c.entities.has(p.fid))add('controlled-period-reference',p.fid,p.generation);if(periods.has(p.generation))add('duplicate-controlled-period',p.fid,p.generation);periods.add(p.generation)}
  for(let u of s.familyUnions||[])if(u.a===u.b||!c.entities.has(u.a)||!c.entities.has(u.b))add('marriage-reference',u.id||u.a,u.b);
  for(let [owner,pool] of [['inventory',s.items],['warehouse',s.warehouse],...(s.abandonedVillages||[]).map(v=>['village:'+v.id,v.items]),...[...c.entities].map(([id,n])=>[id,n.items])])for(let i of pool||[]){let id=String(i.id);if(seen.has(id))add('duplicate-item',id,seen.get(id)+' / '+owner);seen.set(id,owner);if(i.artifact){if(artifacts.has(i.artifact))add('duplicate-artifact',id,i.artifact);artifacts.set(i.artifact,id)}}
  for(let [slot,id] of Object.entries(s.equipment||{}))if(id!=null&&!s.items.some(i=>i.id===id&&i.gear))add('equipment-reference',id,slot);let numeric=new Map();for(let n of c.entities.values()){let id=n.id??n.npcId;if(id==null)continue;if(numeric.has(id)&&numeric.get(id)!==n.fid)add('duplicate-numeric-character-id',id,numeric.get(id)+' / '+n.fid);numeric.set(id,n.fid)}for(let id of s.enemies||[])if(!numeric.has(id))add('enemy-reference',id,'원수');for(let id of [...(s.event?.ids||[]),...(s.event?.id!=null?[s.event.id]:[]),...(s.playerCaptivity?.id!=null?[s.playerCaptivity.id]:[])])if(!numeric.has(id))add('event-reference',id,'이벤트/포로');if(s.pendingIncomingProposal?.targetFid&&!c.entities.has(s.pendingIncomingProposal.targetFid))add('proposal-reference',s.pendingIncomingProposal.targetFid,'청혼');let facilityIds=new Set(),workerIds=new Set();for(let f of c.facilities){if(facilityIds.has(f.id))add('duplicate-facility',f.id,f.kind);facilityIds.add(f.id);for(let id of f.workers||[]){if(!c.entities.has(id))add('facility-worker-reference',id,f.id);if(workerIds.has(id))add('duplicate-worker-assignment',id,f.id);workerIds.add(id)}}let dogs=new Set();for(let dog of s.dogs||[]){if(dog.id==null||dogs.has(dog.id))add('duplicate-animal-id',dog.id,'개');dogs.add(dog.id)}if(!validId(c.meta.saveId)||!Number.isInteger(c.meta.revision)||c.meta.revision<0)add('save-metadata',c.meta.saveId,'revision');
  let activeCount=active(s).filter(n=>n!==s.p||s.p.hp>0&&!s.dead).length;return {errors,conflicts:c.conflicts.slice(),characters:c.entities.size,active:activeCount,historical:c.entities.size-activeCount,items:c.itemTable.size}
 }
 function compare(a,b){if(!a||!b)return 'missing';if(a.saveId!==b.saveId)return 'different-save';if(a.revision===b.revision)return JSON.stringify(a)===JSON.stringify(b)?'identical':'conflict';return 'diverged'} // revision alone never authorizes replacement
 return {SCHEMA,attach,context,records,groups,active,byId,nextNpcId,isResident,characterAlive,canLiveInVillage,characterStatus,changeCharacterState,normalizeDeaths,childrenOf,transfer,snapshot,decode,inspect,compare,syncFacilities,relationId,addFacility,clearFacilities,historyPush,historyRemove,historyById,recordDeath,familyHistory,trimLogs,routineHistory,eventText,personalHistory,destroyItem,compact};
})();
