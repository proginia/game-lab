// actions.js
function button(label,fn,disabled=false){let b=document.createElement('button');b.className='choiceCard';b.textContent=label;b.disabled=disabled;b.onclick=fn;$('choices').append(b)}
function opt(label,p,yes,no,disabled=false,eligible=null){button(label+' · '+luckChance(p,label)+'%',chance(p,yes,no,label,null,eligible),disabled)}
function action(label,fn,disabled=false){button(label,()=>finish(fn),disabled)}
function set(t,d){$('heading').textContent=t;$('desc').textContent=d}
function kinshipDistances(person){if(ancestorQueryCache&&personByFid(person.fid))return bloodAncestors(person);let distances=new Map(),queue=[[person.fid,0]];for(let i=0;i<queue.length;i++){let [id,d]=queue[i];if(!id||distances.has(id))continue;distances.set(id,d);let q=GameData.byId(s,id)|| (person.fid===id?person:null);if(q)queue.push([q.father,d+1],[q.mother,d+1])}return distances}
function kinshipAllowed(a,b){let mode=doctrineValue('kinship')||'혈족혼 금지';if(a.fid&&a.fid===b.fid)return false;if(mode==='제한 없음')return true;let x=kinshipDistances(a),y=kinshipDistances(b);for(let [id,d] of x){if(!y.has(id))continue;let e=y.get(id);if(mode==='혈족혼 금지')return false;if(d===0||e===0)return false;if(mode==='사촌혼 허용'&&Math.min(d,e)<2)return false;if(mode==='방계 혈족혼 허용'&&d===1&&e===1)return false}return true}

function actualMarriagePairs(){
 const pairs=new Map();
 function add(a,b,kind='배우자'){
  if(!a||!b||a===b)return;
  const key=familyPairKey(a,b);
  // Retain the saved pair-key semantics for legacy FIDs that contain the delimiter.
  const legacyKey=String(a).includes('|')||String(b).includes('|');
  const saved=legacyKey?(s.familyUnions||[]).find(u=>familyPairKey(u.a,u.b)===key):savedUnionBetween(a,b);
  if(saved?.active===false)return;
  pairs.set(key,{a,b,kind:saved?.kind||kind});
 }
 for(const u of s.familyUnions||[])if(u.active===true)add(u.a,u.b,u.kind);
 for(const p of s.partners||[])if(partnerIsAlive(p))add(s.p.fid,p.fid,p.concubine?'첩':'배우자');
 for(const a of s.ancestors||[])for(const id of a.formerPartnerIds||(a.spouse?.fid?[a.spouse.fid]:[]))add(a.fid,id);
 const people=lifeGroups();
 return [...pairs.values()].filter(u=>{
  const a=people.get(u.a)?.[0],b=people.get(u.b)?.[0];
  return a&&b&&a.alive!==false&&b.alive!==false&&(a!==s.p||s.p.hp>0)&&(b!==s.p||s.p.hp>0);
 });
}
function marriagePairsFor(n){
 if(!ancestorQueryCache)return actualMarriagePairs().filter(u=>u.a===n?.fid||u.b===n?.fid);
 if(!marriageQueryCache){
  marriageQueryCache=new Map();
  for(const u of actualMarriagePairs())for(const id of [u.a,u.b]){
   if(!marriageQueryCache.has(id))marriageQueryCache.set(id,[]);
   marriageQueryCache.get(id).push(u);
  }
 }
 return marriageQueryCache.get(n?.fid)||[];
}
function marriagePolicy(a,b,concubine=false){return ruleAllows('FAMILY-MARRIAGE',a,b,concubine)}
function canMarry(n,concubine=false){return ruleAllows('FAMILY-PROPOSAL',n,concubine)}
function divorceAllowed(a,b){return ruleAllows('FAMILY-DIVORCE',a,b)}
function formerSpouse(a,b){
 return (s.familyUnions||[]).find(u=>u.active===false&&u.endedReason==='divorce'&&u.kind==='배우자'&&familyPairKey(u.a,u.b)===familyPairKey(a.fid,b.fid));
}
function endMarriage(a,b){if(!divorceAllowed(a,b))return false;let key=familyPairKey(a.fid,b.fid);let u=(s.familyUnions||[]).find(u=>familyPairKey(u.a,u.b)===key);if(!u){u={id:GameData.relationId(a.fid,b.fid),a:a.fid,b:b.fid,kind:'배우자'};s.familyUnions??=[];s.familyUnions.push(u)}const departing=a===s.p?b:b===s.p?a:null;
 const members=departing?householdIds():null;
 const step=departing?GameData.records(s).filter(n=>members.has(n.fid)&&kinCategory(s.p,n)==='의붓자녀'):[];
 u.active=false;u.endedYear=s.year;u.endedReason='divorce';
 if(departing&&u.kind==='배우자'){
  setAffinity(departing,s.p,affinity(departing,s.p)-gameSettings.title.divorceAffinityLoss);
  for(const n of step)if(!kinCategory(s.p,n)){
   n.villageAbsent=true;GameData.changeCharacterState(s,n,'family');
   s.familyArchive.push(n);s.relatives=s.relatives.filter(q=>q.fid!==n.fid);s.kids=s.kids.filter(q=>q.fid!==n.fid);
  }
  departing.villageAbsent=true;GameData.changeCharacterState(s,departing,'family');
 }for(let q of s.ancestors||[])if(q.formerPartnerIds&&[a.fid,b.fid].includes(q.fid))q.formerPartnerIds=q.formerPartnerIds.filter(id=>id!==(q.fid===a.fid?b.fid:a.fid));return true}
function knownMatchCandidate(n){if(!n)return false;if(n.resident||s.kids.some(k=>k.fid===n.fid)||s.relatives.some(k=>k.fid===n.fid)||s.ancestors.some(k=>k.fid===n.fid)||s.familyArchive.some(k=>k.fid===n.fid))return true;return (n.metCount||0)>=2||(n.history||[]).some(t=>/친분 형성|이주|도움 받음/.test(t))}
function canMatchChild(child,n){return ruleAllows('FAMILY-MATCH',child,n)}
function matchChild(child,n){if(resultBusy()||!canMatchChild(child,n))return false;let prob=proposalFinal(n,false,child);finish(()=>{if(Math.random()*100>=prob){log(child.name+' · '+n.name+' 중매 실패');return}rememberFamilyUnion(child.fid,n.fid,'배우자',s.year);setAffinity(child,n,100);setAffinity(n,child,100);n.items??=[];n.history??=[];child.history??=[];if(!s.kids.some(k=>k.fid===n.fid)&&!s.relatives.some(k=>k.fid===n.fid)&&!s.ancestors.some(k=>k.fid===n.fid))s.relatives.push(Object.assign(n,{relation:'자녀의 배우자',npcId:n.id,independent:false}));n.independent=false;for(let q of lifeGroups().get(n.fid)||[])q.independent=false;log(child.name+' · '+n.name+' 중매 성공 · 혼인 성립',[child.fid,n.fid])});return true}
function openMatchChild(child){let d=gearModal(child.name+' · 중매');let candidates=[...lifeGroups().values()].map(g=>g[0]).filter(n=>canMatchChild(child,n));let p=document.createElement('p');p.textContent=candidates.length?'혼인 교리에 따라 가능한 상대입니다.':'현재 조건을 충족하는 상대가 없습니다.';d.append(p);for(let n of candidates)gearButton(d,n.name+' · '+n.sex+' · '+lifeAge(n)+'세 · '+affinityText(n)+' · '+proposalFinal(n,false,child)+'%',()=>{closeModal();matchChild(child,n)})}
function familyMarriageButtons(n,root){let candidates=s.kids.filter(k=>canMatchChild(k,personByFid(n.fid)));if(candidates.length&&['home','property','foodArea','manage','job'].includes(s.event.type)){let b=document.createElement('button');b.textContent='자녀와 중매';b.onclick=()=>{let target=personByFid(n.fid),d=gearModal(target.name+' · 자녀 선택');for(let k of candidates)gearButton(d,k.name+' · '+k.sex+' · '+lifeAge(k)+'세 · '+residentStats(k)+' · '+affinityText(k)+' · '+proposalFinal(target,false,k)+'%',()=>{closeModal();matchChild(k,target)})};root.append(b)}let child=s.kids.find(k=>k.fid===n.fid&&k.alive!==false);if(child&&lifeAge(child)>=gameSettings.life.adultAge&&['home','property','foodArea','manage','job'].includes(s.event.type)){let b=document.createElement('button');b.textContent='중매';b.onclick=()=>openMatchChild(child);root.append(b)}if(!child||!['home','property','foodArea','manage','job'].includes(s.event.type))return;let people=lifeGroups();for(let u of marriagePairsFor(child)){let other=people.get(u.a===child.fid?u.b:u.a)?.[0];if(!other||other===s.p||!divorceAllowed(child,other))continue;let b=document.createElement('button');b.textContent=other.name+'와 이혼';b.onclick=()=>{if(!confirm(child.name+'와 '+other.name+'의 이혼을 처리하시겠습니까?')||!endMarriage(child,other))return;log(child.name+' · '+other.name+'와 이혼',[child.fid,other.fid]);if(!marriagePairsFor(other).length){for(let r of s.relatives.filter(q=>q.fid===other.fid&&q.relation==='자녀의 배우자'))s.familyArchive.push(Object.assign(r,{relation:'이전 자녀의 배우자'}));s.relatives=s.relatives.filter(q=>q.fid!==other.fid||q.relation!=='자녀의 배우자')}closeModal();if(activeInfo==='people')tick();render()};root.append(b)}}

function royalMarriage(n){if(!s.king||!marry(n))return false;if(activeInfo==='people')tick();render();return true}
function divorcePartner(n){if(!s.partners.includes(n)||!partnerIsAlive(n)||!endMarriage(s.p,n))return false;s.partners=s.partners.filter(p=>p!==n);s.spouse=s.partners.find(p=>!p.concubine)||null;log(n.name+(n.concubine?' · 첩 관계 해소':' · 이혼'),[s.p.fid,n.fid],undefined,true);if(activeInfo==='people')tick();render();return true}
function registerExistingPerson(n){let existing=s.people.find(q=>q.fid===n.fid);if(existing)return existing;let r=s.kids.find(q=>q.fid===n.fid)||s.relatives.find(q=>q.fid===n.fid)||s.ancestors.find(q=>q.fid===n.fid);if(!r)return n;let id=r.id??r.npcId??nextNpcId();let q=Object.assign(r,{id,age:lifeAge(r),alive:r.alive!==false,affection:r.affection??0,items:r.items||[],history:r.history||[]});for(let k of statKeys)q[k]=r[k]??r.base?.[k]??5;s.people.push(q);for(let v of s.relatives)if(v.fid===q.fid)v.npcId=id;return q}
function marry(n,concubine=false){if(!canMarry(n,concubine))return false;const remarriage=!concubine&&formerSpouse(s.p,n);n=registerExistingPerson(n);delete n.villageAbsent;n.concubine=concubine;if(concubine)familyOnlyPartner(n);n.items??=[];n.history??=[];s.partners.push(n);rememberFamilyUnion(s.p.fid,n.fid,n.concubine?'첩':'배우자',s.year);if(!concubine){setAffinity(n,s.p,100);setAffinity(s.p,n,100)}s.spouse=s.partners.find(p=>!p.concubine)||null;while(n.items.some(i=>!i.artifact&&i.rank!=='유물'))transferRare(n);if(remarriage)for(const child of GameData.records(s))if(child.villageAbsent&&child.alive!==false&&parentIds(child).includes(n.fid)&&kinCategory(s.p,child)==='의붓자녀'){
 delete child.villageAbsent;
 if(!s.relatives.some(q=>q.fid===child.fid))s.relatives.push(child);
 }
 const sentence=josa(s.p.name,'과/와')+' '+josa(n.name,'이/가')+(remarriage?' 재혼했다.':' 결혼했다.');
 log(sentence,[s.p.fid,n.fid],undefined,true);return true}
function failTitleInheritance(rank){
 if(rank==='황제')s.emperor=false;
 if(rank==='황제'||rank==='왕')s.king=false;
 s.chief=false;s.highChief=false;s.titleLineageFid=null;
 const range=gameSettings.titleLoss.resourcePercent;
 const food=Math.floor(s.food*R(...range)/100),wealth=Math.floor(s.wealth*R(...range)/100);
 s.food-=food;s.wealth-=wealth;
 if(rank==='족장'||rank==='대족장'){const rival=npc();rival.chief=true}
 log(rank+'직 세습 실패 · 현재 '+currentControlledRank()+' · 식량 -'+food+' · 재산 -'+wealth,[],undefined,true);
}
function loseChief(rank=s.event.inheritedRank||(s.highChief?'대족장':'족장')){failTitleInheritance(rank)}
function rareIndex(){return s.items.findIndex(i=>i.rank!=='일반'&&i.rank!=='유물')}



