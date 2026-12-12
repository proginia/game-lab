// family.js

// Existing primitive distribution stays unchanged; later-era distributions require separate content balancing.
function weightedStat(){let roll=Math.random()*100,weights=gameSettings.stats.weights;for(let i=0;i<weights.length;i++){roll-=weights[i];if(roll<0)return i+1}return weights.length}
function existingBase(n){return n.base||Object.fromEntries(statKeys.map(k=>[k,Number.isFinite(n[k])?n[k]:5]))}
function potential(){return Object.fromEntries(statKeys.map(k=>[k,weightedStat()]))}
function inheritedPotential(sex,a,b){let primary=a.sex===sex?a:b,secondary=primary===a?b:a;return Object.fromEntries(statKeys.map(k=>{let x=Math.max(gameSettings.stats.minimum,Math.min(basicStatCap(),primary.base?.[k]??primary[k]??gameSettings.stats.fallback)),y=Math.max(gameSettings.stats.minimum,Math.min(basicStatCap(),secondary.base?.[k]??secondary[k]??gameSettings.stats.fallback));const c=gameSettings.stats.inherit;let down,up;if(x===y){down=x>=c.high?0:c.tieDrop;up=x===basicStatCap()?0:c.tieRise}else if(y<x){down=x===basicStatCap()?c.maxDrop:x===c.high?c.highDrop:Math.min(c.dropCap,c.dropBase+c.step*(x-y));up=x===basicStatCap()?0:c.lowerRise}else{down=x>=c.high?0:c.higherDrop;up=Math.min(c.riseCap,c.riseBase+c.step*(y-x)+(y>=c.high?c.highBoost:0))}if(x>=c.high&&y>=c.high)down=0;if(x===gameSettings.stats.minimum)down=0;if(x<basicStatCap()&&[a,b].some(n=>n.sex==='여'&&n.traits?.fertile))up=Math.min(100-down,up+c.fertileBoost);let roll=R(1,100);return [k,roll<=down?x-1:roll>100-up?x+1:x]}))}
function grow(p){p.base??=existingBase(p);for(const k of statKeys)if(!Number.isFinite(p.base[k]))p.base[k]=Number.isFinite(p[k])?p[k]:5;for(const k of statKeys)p[k]=Math.floor(p.base[k]*Math.max(0,Math.min(1,p.age/(gameSettings.life.growthAge??gameSettings.life.adultAge))))+(p===s.p?artifactBonus(k):0)}
function deathLocation(type=s.event.type){if(type==='raid'&&s.event.location==='exploration')return 'exploration';return ['gather','hunt','animal','meeting','trade','market','rescue','rival','chief','ruin','danger'].includes(type)?'exploration':'village'}
function applyDeathInventoryLoss(location){if(s.p.hp>0||s.deathInventoryResolvedFid===s.p.fid)return;s.deathInventoryResolvedFid=s.p.fid;if(location!=='exploration')return;let count=s.items.length,lostIds=new Set(s.items.map(i=>i.id));s.items=[];s.equipment??={};for(let slot of gearSlots)s.equipment[slot]=null;if(lostIds.has(s.displaySkullId))s.displaySkullId=null;log('탐험 중 사망 · 소지품 및 장비 '+count+'개 전부 소실')}
function restoreFatalRaidEquipment(snapshot,raider){if(s.p.hp>0||!raider||!snapshot?.length)return;for(let {slot,id} of snapshot){if(s.items.some(i=>i.id===id))continue;let index=(raider.items||[]).findIndex(i=>i.id===id);if(index<0)continue;let item=raider.items[index];GameData.transfer(s,item,raider.items,s.items);item.history??=[];item.history.push(s.year+'년: 마을 방어 중 사망 · 장비 회수 및 계승');s.equipment??={};s.equipment[slot]=id;log(item.name+' 회수 · 장비 계승')}}
let ancestorQueryCache=null,marriageQueryCache=null, savedUnionQuery=null, bloodQuery=null, formerPartnerQuery=null, killerHistoryQuery=null;
// These indexes live only for one synchronous relationship query or view build.
function withAncestorQuery(fn){
 if(ancestorQueryCache)return fn();
 ancestorQueryCache=new Map();bloodQuery=new Map();
 try{return fn()}finally{ancestorQueryCache=null;marriageQueryCache=null;savedUnionQuery=null;bloodQuery=null;formerPartnerQuery=null;killerHistoryQuery=null}
}
function bloodAncestors(n){
 const fid=n?.fid;
 if(!ancestorQueryCache||!fid)return computeBloodAncestors(n);
 if(!ancestorQueryCache.has(fid))ancestorQueryCache.set(fid,computeBloodAncestors(n));
 return ancestorQueryCache.get(fid);
}
function computeBloodAncestors(n){let result=new Map(),queue=[[n?.fid,0]];for(let i=0;i<queue.length;i++){let [id,d]=queue[i];if(!id||result.has(id))continue;result.set(id,d);let p=personByFid(id);if(p)queue.push([p.father,d+1],[p.mother,d+1])}return result}
function bloodRelation(a,b){
 if(!a?.fid||!b?.fid||!bloodQuery)return computeBloodRelation(a,b);
 let targets=bloodQuery.get(a.fid);
 if(!targets)bloodQuery.set(a.fid,targets=new Map());
 if(!targets.has(b.fid))targets.set(b.fid,computeBloodRelation(a,b));
 return targets.get(b.fid);
}
function computeBloodRelation(a,b){if(!a||!b||a.fid===b.fid)return null;let aa=bloodAncestors(a),bb=bloodAncestors(b);if(aa.has(b.fid))return '직계 조상';if(bb.has(a.fid))return bb.get(a.fid)===1?'자녀':bb.get(a.fid)===2?'손자녀':'직계 후손';if([a.father,a.mother].some(id=>id&&[b.father,b.mother].includes(id)))return a.father&&a.mother&&a.father===b.father&&a.mother===b.mother?'친형제자매':'이복형제자매';let x,y,best=Infinity;for(const [id,d] of aa){const other=bb.get(id);if(other!==undefined&&d+other<best){x=d;y=other;best=d+other}}if(best===Infinity)return null;return x===1&&y===2?'조카':x===2&&y===1?'삼촌·고모·이모·외삼촌':x===2&&y===2?'사촌':'방계 혈족'}
function previouslyControlled(fid){
 return !!fid&&((s.controlledPeriods||[]).some(period=>period.fid===fid)||s.ancestors.some(person=>person.fid===fid));
}
function eligibleHeirIdentity(n){
 return !!n?.fid&&n.fid!==s.p.fid&&!previouslyControlled(n.fid);
}
function heirCandidates(){return withAncestorQuery(findHeirCandidates)}
function findHeirCandidates(){if(s.playerCaptivity&&s.p.hp<=0)return captiveHeirCandidates();let home=new Set(homeFamily().map(n=>n.fid));return GameData.active(s).filter(n=>eligibleHeirIdentity(n)&&n.alive!==false&&(n.hp==null||n.hp>0)).map(n=>{let relation=bloodRelation(s.p,n)||kinCategory(s.p,n),direct=s.kids.some(k=>k.fid===n.fid);if(!relation&&n.adoptiveParent===s.p.fid)relation='입양 자녀';if(!relation||['직계 조상','의붓부모','입양 부모'].includes(relation))return null;let pending=n.independent?'독립 중':n.abducted||n.captiveAt!=null?'피랍 중':n.captor||n.taken?'현재 가구에 합류할 수 없음':(relation==='입양 자녀'||relation.startsWith('의붓'))&&!home.has(n.fid)?'동거 입양 자녀 아님':'';return {n,relation,direct,pending,cohabiting:home.has(n.fid)}}).filter(Boolean)}
function heirLabel(c){let n=c.n;return [n.name,n.sex,lifeAge(n)+'세',kinLabel(s.p,n)||c.relation,heirStats(n),c.route==='captor'?'기존 통치권 계승 불가':hasInheritableTitle()&&(!c.cohabiting||!legitimateChild(n)||!genderEligible(n,'titleInheritance'))?'통치권 계승 불가':c.route==='home'&&hasInheritableTitle()?'통치권 계승 가능':'',lifeLabels(n).join(' · '),marriagePairsFor(n).length?'기혼':'미혼',n.independent?'독립':'',c.pending].filter(Boolean).join(' · ')}
let heirSelecting=false;
async function requestHeir(fid){if(heirSelecting)return;let found=heirCandidates().find(c=>c.n.fid===fid);if(!ruleAllows('SUCCESSION-HEIR',found))return;heirSelecting=true;try{await GameStore.backupSuccession(s,BUILD);closeModal();chooseHeir(fid);render()}catch(e){showSceneNotice('계승 백업 실패: '+e.message)}finally{heirSelecting=false}}
function birthStatus(n){
 if(n.birthStatus)return n.birthStatus;
 if(n.captiveBirth)return 'captive';
 if(n.legitimate===true&&!n.adoptiveParent)return 'legitimate';
 return null;
}
function birthStatusLabel(n){
 const status=birthStatus(n);
 return status==='captive'?'사생아':status==='legitimate'?(n.sex==='여'?'적녀':'적자'):status==='concubine'?(n.sex==='여'?'서녀':'서자'):'';
}
function parentIds(n){return [n?.father,n?.mother,n?.adoptiveParent].filter(Boolean)}
function stepParents(n){
 const parents=new Set(parentIds(n)),ids=new Set();
 for(const u of savedUnionRows(parents)){
  if(u.kind!=='배우자'||u.active===false&&u.endedReason!=='death')continue;
  for(const [parent,step] of [[u.a,u.b],[u.b,u.a]])if(parents.has(parent)&&!parents.has(step)&&step!==n.fid)ids.add(step);
 }
 return ids;
}
function kinCategory(a,b){
 if(!a||!b||a.fid===b.fid)return null;
 const blood=bloodRelation(a,b);
 if(blood)return blood==='이복형제자매'&&a.mother&&a.mother===b.mother?'이부형제자매':blood;
 if(b.adoptiveParent===a.fid)return '입양 자녀';
 if(a.adoptiveParent===b.fid)return '입양 부모';
 if((a.adoptiveParent||b.adoptiveParent)&&parentIds(a).some(id=>parentIds(b).includes(id)))return '입양 형제자매';
 if(stepParents(b).has(a.fid))return '의붓자녀';
 const steps=stepParents(a);
 if(steps.has(b.fid))return '의붓부모';
 if(parentIds(b).some(id=>steps.has(id)))return '의붓형제자매';
 return null;
}
function kinLabel(a,b){
 if(!a||!b||a.fid===b.fid)return null;
 const rel=kinCategory(a,b),female=b.sex==='여';
 const father=personByFid(a.father),mother=personByFid(a.mother);
 if(b.fid===a.father)return '친부';
 if(b.fid===a.mother)return '친모';
 if(rel==='자녀')return female?'딸':'아들';
 if(rel==='입양 자녀')return female?'양딸':'양아들';
 if(rel==='입양 부모')return female?'양모':'양부';
 if(rel==='의붓자녀')return female?'의붓딸':'의붓아들';
 if(rel==='의붓부모')return female?'의붓어머니':'의붓아버지';
 if(rel?.endsWith('형제자매')){
  const older=lifeAge(b)>lifeAge(a),prefix=rel==='친형제자매'?'':rel.replace('형제자매','')+' ';
  return prefix+(older?(female?(a.sex==='여'?'언니':'누나'):(a.sex==='여'?'오빠':'형')):(female?'여동생':'남동생'));
 }
 if(rel==='직계 조상'){
  const depth=bloodAncestors(a).get(b.fid),side=bloodAncestors(father).has(b.fid)?'친':bloodAncestors(mother).has(b.fid)?'외':'';
  if(depth===2)return side+(female?'할머니':'할아버지');
  if(depth===3)return (side==='외'?'외':'')+'증조'+(female?'할머니':'할아버지');
  return depth+'대 위 '+(side==='외'?'외가 ':'친가 ')+(female?'여성 조상':'남성 조상');
 }
 if(rel==='손자녀'||rel==='직계 후손'){
  const depth=bloodAncestors(b).get(a.fid),throughMother=bloodAncestors(personByFid(b.mother)).has(a.fid);
  if(depth===2)return (throughMother?'외':'')+(female?'손녀':'손자');
  if(depth===3)return female?'증손녀':'증손자';
  return depth+'대 아래 '+(female?'여성 후손':'남성 후손');
 }
 function auntUncle(target){
  for(const [parent,side] of [[father,'친'],[mother,'외']]){
   const category=kinCategory(parent,target);
   if(!category?.endsWith('형제자매'))continue;
   const prefix=category==='친형제자매'?'':category.replace('형제자매',' ') ;
   const older=lifeAge(target)>lifeAge(parent);
   return {prefix,title:side==='외'?(target.sex==='여'?'이모':'외삼촌'):(target.sex==='여'?'고모':older?'큰아버지':'작은아버지')};
  }
 }
 const relative=auntUncle(b);
 if(relative)return relative.prefix+relative.title;
 for(const u of marriagePairsFor(b)){
  if(u.kind!=='배우자')continue;
  const partner=personByFid(u.a===b.fid?u.b:u.a);
  if(!partner||partner===a)continue;
  const aunt=auntUncle(partner);
  if(aunt)return aunt.prefix+({'이모':'이모부','외삼촌':'외숙모','고모':'고모부','큰아버지':'큰어머니','작은아버지':'작은어머니'})[aunt.title];
  if(bloodRelation(a,partner)==='자녀')return female?'며느리':'사위';
 }
 for(const u of marriagePairsFor(a)){
  if(u.kind!=='배우자')continue;
  const partner=personByFid(u.a===a.fid?u.b:u.a);
  if(!partner)continue;
  if(parentIds(partner).includes(b.fid))return a.sex==='여'?(female?'시어머니':'시아버지'):(female?'장모':'장인');
  const category=kinCategory(partner,b);if(category?.endsWith('형제자매'))return '배우자의 '+category;
 }
 if(rel==='방계 혈족'||rel==='삼촌·고모·이모·외삼촌'){
  const aa=bloodAncestors(a),bb=bloodAncestors(b);
  const closest=[...aa].filter(([id])=>bb.has(id)).sort((x,y)=>x[1]+bb.get(x[0])-y[1]-bb.get(y[0]))[0];
  if(closest){
   const [id,x]=closest,y=bb.get(id),side=bloodAncestors(mother).has(id)&&!bloodAncestors(father).has(id)?'외':'';
   if(x===3&&y===1)return side+(female?'종조모':'종조부');
   if(x===1&&y===3)return female?'조카손녀':'조카손자';
   return (side?'외가 ':'친가 ')+(x+y)+'촌';
  }
 }
 return rel;
}
function lineageStatus(root,n){
 const score={legitimate:0,concubine:1,captive:2},best=new Map();
 const pending=[[n,score[birthStatus(n)]||0]];
 while(pending.length){
  const [person,rank]=pending.pop();
  if(!person||best.has(person.fid)&&best.get(person.fid)<=rank)continue;
  best.set(person.fid,rank);
  if(person.fid===root.fid)continue;
  for(const id of [person.father,person.mother]){
   if(!id)continue;
   const p=personByFid(id);
   pending.push([p,id===root.fid?rank:Math.max(rank,score[birthStatus(p)]||0)]);
  }
 }
 return ['legitimate','concubine','captive'][best.get(root.fid)??(score[birthStatus(n)]||0)];
}
function chiefInheritanceCategory(previous,heir){
 if(!previous||!heir||previous.fid===heir.fid)return 'inLaw';
 if(heir.adoptiveParent===previous.fid&&!bloodRelation(previous,heir))return 'adopted';
 const blood=bloodRelation(previous,heir);
 if(blood==='자녀'||blood==='손자녀'){const root=personByFid(s.titleLineageFid)||previous;const status=lineageStatus(bloodAncestors(heir).has(root.fid)?root:previous,heir);return status==='legitimate'?'descendant':status}
 const relation=kinCategory(previous,heir);
 if(relation==='의붓자녀')return ({legitimate:'stepLegitimate',concubine:'stepConcubine',captive:'stepCaptive'})[birthStatus(heir)]||'inLaw';
 if(relation==='의붓형제자매')return 'stepSibling';
 const sharesAdoption=[previous.adoptiveParent,heir.adoptiveParent].some(id=>id&&
  [previous.father,previous.mother,previous.adoptiveParent].includes(id)&&
  [heir.father,heir.mother,heir.adoptiveParent].includes(id));
 if(blood==='친형제자매')return 'sibling';
 if(sharesAdoption)return 'halfSibling';
 if(blood==='이복형제자매')return 'halfSibling';
 if(blood==='조카')return 'nephew';
 if(['사촌','삼촌·고모·이모·외삼촌','방계 혈족'].includes(blood))return 'collateral';
 return 'inLaw';
}
function chiefInheritanceBreakdown(previous,heir){
 const category=chiefInheritanceCategory(previous,heir);
 const collateral=['sibling','halfSibling','nephew','collateral'].includes(category)&&bloodRelation(previous,heir);
 const common=collateral?[...bloodAncestors(previous)].filter(([id])=>bloodAncestors(heir).has(id)).sort((a,b)=>a[1]+bloodAncestors(heir).get(a[0])-b[1]-bloodAncestors(heir).get(b[0]))[0]?.[0]:null;
 const adult=isAdultAge(lifeAge(heir)),base=gameSettings.title.chiefInheritance[category][Number(adult)];
 const lineage=common?lineageStatus(personByFid(common)||previous,heir):null;
 const factor=lineage?gameSettings.title.lineageFactor[lineage]:1;
 return {category,adult,base,lineage,factor,chance:base*factor};
}
function chiefInheritanceChance(previous,heir){return chiefInheritanceBreakdown(previous,heir).chance}

function inheritChiefTitle(wasChief,wasHighChief,previous=s.ancestors.at(-1)){
 if(!wasChief)return;
 const inheritedRank=wasHighChief?'대족장':'족장';
 if(!genderEligible(s.p,'titleInheritance')){loseChief(inheritedRank);s.event={type:'home'};return}
 const chance=chiefInheritanceChance(previous,s.p);
 if(chance<=0){loseChief(inheritedRank);return}
 if(Math.random()*100<chance){
  s.chief=true;s.titleLineageFid??=previous.fid;s.highChief=!!wasHighChief;log(s.highChief?'대족장직 계승':'족장직 계승');
 }else{s.event={type:'dispute',inheritedRank}}
}
function formerLeaderPartner(n){
 if(!ancestorQueryCache)return scanFormerLeaderPartner(n);
 if(!formerPartnerQuery){
  formerPartnerQuery=new Set();
  for(const a of s.ancestors||[]){
   const partners=[a.spouse?.fid,...(a.formerPartnerIds||[])];
   for(const u of savedUnionRows([a.fid]))partners.push(u.a===a.fid?u.b:u.a);
   for(const fid of partners)if(fid&&fid!==a.fid)formerPartnerQuery.add(fid);
  }
 }
 return formerPartnerQuery.has(n.fid);
}
function scanFormerLeaderPartner(n){return (s.ancestors||[]).some(a=>a.fid!==s.p.fid&&(a.spouse?.fid===n.fid||a.formerPartnerIds?.includes(n.fid)||(s.familyUnions||[]).some(u=>(u.a===a.fid&&u.b===n.fid)||(u.b===a.fid&&u.a===n.fid))))}
function villageMembers(){return new Set([...homeFamily(),...s.people.filter(residentWorker)].map(n=>n.fid).concat(s.p.hp>0&&!s.dead?[s.p.fid]:[]))}
function currentCharacterRoles(person){
 const state=GameData.characterStatus(s,person);
 if(!state)return null;
 const marriages=actualMarriagePairs().filter(u=>u.a===person.fid||u.b===person.fid);
 return { ...state, bloodRelation:bloodRelation(s.p,person),
  adoptiveParent:person.adoptiveParent??null,
  householdFamily:homeFamily().some(n=>n.fid===person.fid),
  marriages, familyHistory:relationshipEntriesFor(person),
  enemy:!!enemy(person), traits:{...person.traits},
  title:person.fid===s.p.fid?currentControlledRank():person.title??null };
}
function familyRelationHere(n,members){if(n.fid===s.p.fid)return '본인';let marital=marriageRelationship(s.p,n);if(marital&&marital!=='이전 배우자')return marital;if(n.fid===s.p.father)return '부친';if(n.fid===s.p.mother)return '모친';if(n.adoptiveParent===s.p.fid||s.p.adoptiveParent===n.fid)return '입양 가족';let blood=kinCategory(s.p,n);if(blood)return blood;if(formerLeaderPartner(n))return '';for(let u of marriagePairsFor(n)){if(u.kind==='납치혼 배우자')continue;let other=personByFid(u.a===n.fid?u.b:u.a);if(other&&members.has(other.fid)&&[ '자녀','손자녀','직계 후손','친형제자매','이복형제자매','조카','사촌','방계 혈족'].includes(bloodRelation(s.p,other)))return '친족 배우자'}return ''}
function reclassifyVillageMembership(members=villageMembers(),afterSuccession=false){let roles=new Set([...s.kids,...s.partners].map(n=>n.fid)),relatives=new Map(s.relatives.map(n=>[n.fid,n]));for(let n of GameData.records(s)){if(n.fid===s.p.fid){GameData.changeCharacterState(s,n,'family');delete n.villageAbsent;relatives.delete(n.fid);continue}if(!members.has(n.fid)||!homeAlive(n)){if(afterSuccession&&roles.has(n.fid)&&homeAlive(n)&&!n.resident)n.villageAbsent=true;continue}delete n.villageAbsent;let relation=familyRelationHere(n,members);if(relation){GameData.changeCharacterState(s,n,'family');if(!roles.has(n.fid)){n.relation=relation;relatives.set(n.fid,n)}else relatives.delete(n.fid)}else{if(relatives.has(n.fid))s.familyArchive.push(n);relatives.delete(n.fid);GameData.changeCharacterState(s,n,'resident');if(n.id==null)n.id=n.npcId??GameData.nextNpcId(s);if(!s.people.some(q=>q.fid===n.fid))s.people.push(n)}}s.relatives=[...relatives.values()];enforceFacilityCapacity();GameData.syncFacilities(s)}
function reclassifyCollateralSiblings(k,previous,members,links){let protectedIds=new Set([k.fid,previous.fid,...links.map(u=>u.a===k.fid?u.b:u.a)]);for(let n of GameData.active(s)){if(!members.has(n.fid)||protectedIds.has(n.fid)||!homeAlive(n)||lifeAge(n)<gameSettings.life.adultAge)continue;if(!['친형제자매','이복형제자매'].includes(bloodRelation(k,n)))continue;if(R(1,100)<=gameSettings.relation.familyDeparturePercent)independentFamily(n,protectedIds)}}
function collateralHeir(k,cohabiting=true){if(!eligibleHeirIdentity(k))return false;let villageBefore=villageMembers();let wasChief=s.chief&&cohabiting,wasHighChief=s.highChief&&cohabiting,previous=s.p,previousFid=previous.fid,lastRank=currentControlledRank(),links=marriagePairsFor(k),oldFamily=[...homeFamily(),...(previous.hp>0?[previous]:[])];reclassifyCollateralSiblings(k,previous,villageBefore,links);for(let n of oldFamily)s.familyArchive.push(n);rememberControlledPeriod(previous,lastRank);s.ancestors.push(Object.assign(previous,{alive:previous.hp>0,chief:s.chief,highChief:s.highChief,king:!!s.king,emperor:!!s.emperor,generation:s.gen,finalRank:lastRank,formerPartnerIds:s.partners.filter(partnerIsAlive).map(n=>n.fid),spouse:s.spouse}));let age=lifeAge(k);s.gen++;for(let i of [...(k.items||[])])GameData.transfer(s,i,k.items,s.items);s.p=Object.assign(k,{age,hp:gameSettings.creation.playerHp,alive:true,independent:false,resident:false,job:'idle',successionResolved:true,base:existingBase(k)});s.people=s.people.filter(n=>n.fid!==k.fid);s.partners=links.map(u=>{let n=personByFid(u.a===k.fid?u.b:u.a);return n?Object.assign(n,{concubine:u.kind==='첩'}):null}).filter(Boolean);s.spouse=s.partners.find(n=>!n.concubine)||null;s.kids=GameData.active(s).filter(n=>n.fid!==k.fid&&[n.father,n.mother,n.adoptiveParent].includes(k.fid));let reserved=new Set([k.fid,...s.kids.map(n=>n.fid),...s.partners.map(n=>n.fid)]);s.relatives=oldFamily.filter(n=>n.alive!==false&&!reserved.has(n.fid)&&bloodRelation(k,n)).map(n=>Object.assign(n,{relation:bloodRelation(k,n)}));s.familyArchive=s.familyArchive.filter(n=>n.fid!==k.fid);s.pendingIncomingProposal=null;s.chief=false;s.highChief=false;s.king=false;s.emperor=false;s.fame=Math.floor(s.fame*.7);s.items.forEach(i=>{i.history??=[];i.history.push(s.year+'년: '+s.p.name+'에게 상속')});grow(s.p);log(josa(s.p.name,'이/가')+' 혈통을 계승했다.');reclassifyVillageMembership(villageBefore,true);successionResidentDeparture(previousFid);s.event={type:'home'};inheritChiefTitle(wasChief,wasHighChief)}
function succession(location=deathLocation()){if(s.p.hp<=0){markPlayerFatal('기록 없음');GameData.changeCharacterState(s,s.p,'death');GameData.recordDeath(s,s.p)}if(!s.playerCaptivity)applyDeathInventoryLoss(location);for(let k of s.kids.filter(k=>k.alive===false))s.familyArchive.push(k);s.kids=s.kids.filter(k=>k.alive!==false);if(heirCandidates().some(c=>!c.pending)){s.event={type:"heir"};return}endLine()}
function endLine(){if(s.p.hp<=0)markPlayerFatal('기록 없음');s.dead=true;log(s.p.name+"의 죽음. 후계자가 없어 혈통이 끊겼다.")}
function legitimateChild(k){return doctrineValue('bastardry')==='구분 없음'||k.legitimate!==false}
function legitimizeChild(k){if(doctrineValue('bastardry')!=='정통화 가능'||!s.kids.includes(k)||k.legitimate!==false)return false;k.legitimate=true;log(k.name+' 정식 자녀로 인정');return true}
function hasInheritableTitle(){return !!(s.chief||s.highChief||s.king||s.emperor)}
function successionResidentDeparture(previousFid=s.p.fid){
 const family=new Set(homeFamily().map(n=>n.fid));
 const settings=gameSettings.relation;
 for(const n of s.people){
  if(!residentWorker(n)||n.enslaved||family.has(n.fid))continue;
  if(R(1,settings.departureRollMax)<=settings.departureBase-affinity(n,previousFid)){
   GameData.changeCharacterState(s,n,'depart'); record(n,'세대 계승 후 독립');
  }
 }
}
function currentControlledRank(){return s.emperor?'황제':s.king?'왕':s.highChief?'대족장':s.chief?'족장':'부족민'}
function rememberControlledPeriod(n,rank){s.controlledPeriods??=s.ancestors.map((a,i)=>({fid:a.fid,generation:a.generation??i+1,rank:a.finalRank||(a.emperor?'황제':a.king?'왕':a.highChief?'대족장':a.chief?'족장':'부족민')}));if(!s.controlledPeriods.some(p=>p.generation===s.gen))s.controlledPeriods.push({fid:n.fid,generation:s.gen,rank});if(n.hp>0){n.born=s.year-n.age;n.job='idle';n.resident=false}}
function controlledAncestorMeta(n){if(!n?.fid)return null;if(n.fid===s.p.fid)return {generation:s.gen,rank:currentControlledRank()};let period=s.controlledPeriods?.filter(p=>p.fid===n.fid).at(-1);if(period)return period;let index=(s.ancestors||[]).findIndex(a=>a.fid===n.fid);if(index<0)return null;let a=s.ancestors[index];return {generation:a.generation??index+1,rank:a.finalRank||(a.emperor?'황제':a.king?'왕':a.highChief?'대족장':a.chief?'족장':'부족민')}}
function chooseHeir(fid){let selected=heirCandidates().find(c=>c.n.fid===fid);if(!ruleAllows('SUCCESSION-HEIR',selected))return false;let villageBefore=villageMembers();let captiveHome=s.playerCaptivity&&s.p.hp<=0&&selected.route==='home';if(s.playerCaptivity&&s.p.hp<=0){if(selected.route==='captor')return specialCaptiveHeir(selected.n);prepareExistingHomeHeir(selected.n)}s.fatherLineage=null;if(!selected.direct){collateralHeir(selected.n,selected.cohabiting);return true}let index=s.kids.findIndex(k=>k.fid===fid);if(index<0)return false;let previousFid=s.p.fid,lastRank=currentControlledRank(),wasKing=s.king,wasEmperor=s.emperor,wasHighChief=s.highChief,wasChief=s.chief,hadTitle=hasInheritableTitle(),k=s.kids[index],heirLinks=marriagePairsFor(k),heirPeople=lifeGroups();s.kids.splice(index,1);if(hadTitle&&(!selected.cohabiting)){wasHighChief=false;wasChief=false;s.king=false;log(k.name+' 통치권 계승 자격 없음')}if(s.spouse&&s.spouse.alive!==false)s.relatives.push(Object.assign(s.spouse,{relation:s.spouse.fid===k.mother?'모친':'선대 배우자',alive:true,npcId:s.spouse.id}));if(s.p.hp>0)s.relatives.push(Object.assign(s.p,{relation:'선대',alive:true}));for(const child of s.kids.filter(c=>c.alive!==false)){let age=lifeAge(child),alreadyIndependent=!!child.independent,independent=alreadyIndependent||villageBefore.has(child.fid)&&age>=gameSettings.life.adultAge&&R(1,100)<=gameSettings.relation.familyDeparturePercent;s.relatives.push(Object.assign(child,{age,relation:'형제자매',alive:true,independent}));if(independent&&!alreadyIndependent)independentFamily(child,new Set([k.fid,...heirLinks.map(u=>u.a===k.fid?u.b:u.a),s.p.fid]))}rememberControlledPeriod(s.p,lastRank);s.ancestors.push(Object.assign(s.p,{alive:s.p.hp>0,chief:s.chief,highChief:s.highChief,king:!!wasKing,emperor:!!wasEmperor,generation:s.gen,finalRank:lastRank,formerPartnerIds:s.partners.filter(partnerIsAlive).map(n=>n.fid),spouse:s.spouse}));for(let q of s.partners){s.familyArchive.push(q);if(q.id!==s.spouse?.id)s.relatives.push(Object.assign(q,{relation:q.fid===k.mother?'모친':'선대 배우자',npcId:q.id}))}for(let q of s.kids)s.familyArchive.push(Object.assign(q,{age:s.year-q.born}));s.gen++;for(let i of [...(k.items||[])])GameData.transfer(s,i,k.items,s.items);s.p=Object.assign(k,{age:lifeAge(k),hp:gameSettings.creation.playerHp,alive:true,independent:false,resident:false,successionResolved:true,base:existingBase(k)});s.people=s.people.filter(n=>n.fid!==k.fid);s.relatives=s.relatives.filter(n=>n.fid!==k.fid);s.familyArchive=s.familyArchive.filter(n=>n.fid!==k.fid);s.p.job='idle';grow(s.p);s.partners=heirLinks.map(u=>{let id=u.a===k.fid?u.b:u.a,n=heirPeople.get(id)?.[0];return n?Object.assign(n,{concubine:u.kind==='첩',age:lifeAge(n)}):null}).filter(Boolean);s.spouse=s.partners.find(n=>!n.concubine)||null;s.kids=[...lifeGroups().values()].map(g=>g[0]).filter(n=>n.fid!==s.p.fid&&n.alive!==false&&[n.father,n.mother,n.adoptiveParent].includes(s.p.fid));let ids=new Set(s.kids.map(n=>n.fid));s.relatives=s.relatives.filter(n=>!ids.has(n.fid));s.kids.forEach(n=>{n.born??=s.year-lifeAge(n)});s.pendingIncomingProposal=null;s.chief=false;s.highChief=false;s.fame=Math.floor(s.fame*0.7);s.items.forEach(i=>{i.history??=[];i.history.push(s.year+'년: '+s.p.name+'에게 상속')});log(josa(s.p.name,'이/가')+' 혈통을 계승했다.');reclassifyVillageMembership(villageBefore,true);successionResidentDeparture(previousFid);s.event={type:'home'};if(captiveHome&&hadTitle){let eligible=selected.cohabiting&&legitimateChild(k)&&genderEligible(k,'titleInheritance');s.king=false;s.emperor=false;if(eligible&&(wasChief||wasKing||wasEmperor))s.event={type:'titleSuccession',wasChief,wasHighChief,wasKing,wasEmperor};else failTitleInheritance(wasEmperor?'황제':wasKing?'왕':wasHighChief?'대족장':'족장')}else inheritChiefTitle(wasChief,wasHighChief);return true}



