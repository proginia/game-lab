// world.js
function majorEvent(t){return /피랍|입양|탈환|부족 이탈|귀환|부족 관습 제정|혈통|출생|사망|살해|결혼|혼인|계승|족장|건설|전쟁|침공|침입|포로|생포|탈출 성공|강탈|몰수|연행|유물|무지개|황금|합류|이주|편입|석방|해방|독립|원수|씨앗 발견|포획 성공/.test(t)&&!/생활 식량|작업 실패|노화 ·|식량 부족/.test(t)}
function initLogs(){if(!Array.isArray(s.logs))s.logs=s.history.slice();GameData.trimLogs(s)}

function primaryActionNotice(t){return /침입자에게 공격당했다|전쟁 (승리|패배)|결투 (승리|패배)|침입자를 물리쳤다|침입자와의 전투에서 패배|사냥 (성공|실패)|포획 (성공|실패)|제작 (성공|실패)|이주 거절|청혼|구혼|결혼 성공|결혼했다|결혼을 거절|이주 성공|복수 성공|처치|무사히 도망|탈출 (성공|실패)|교역 성공|족장 선출/.test(t)}
function queueActionNotice(t){if(/작업 실패|생활 식량|식량 부족|노화 ·|탈출 확률| 물품 수집| 식량 \d+ 확보/.test(t))return;if(!primaryActionNotice(t)&&!/성공|실패|거절|승리|패배|획득|발견|사망|살해|강탈|약탈|몰수|도난|소실|빼앗|상실|생포|포로로 잡|원수로 등록|연행|결혼|혼인|편입|합류|이주$|독립|계승|출생|부상|해방|석방|채집|휴식|친해졌다|대화 실패|도움을 주었다|선물 증정|건설|먹었다|회춘|폐경|무사히|방어 전투 · 체력|대리 전투 · 체력|지원 전투 · 체력|용서|피랍|귀환|재혼/.test(t))return;resultMessages.push(t);scheduleResults()}
function log(t,actors=[],historyText=t,personalEvent=false,logOnly=false){let eventId;initLogs();let line='['+s.year+'년 / '+s.gen+'대] '+t;s.logs.push(line);const c=GameData.context(s);c.logSequence=(c.logSequence||0)+1;GameData.trimLogs(s);if(!logOnly&&!GameData.routineHistory(t)&&(personalEvent||majorEvent(t)||chronicleEvent(t,s.p)))eventId=GameData.historyPush(s,historyText===t?line:'['+s.year+'년 / '+s.gen+'대] '+historyText,actors.length?actors:[s.p.fid]);s.notice=t;queueActionNotice(t);return eventId}
function save(){if(qaSession){$('save').textContent='QA 테스트 · 저장 차단 · 에디터에서 종료';return}if(!gameReady)return;let seq=++saveSequence;$('save').textContent='자동 저장 중…';GameStore.save(s,BUILD).then(()=>{if(seq===saveSequence)$('save').textContent='자동 저장 완료 · '+GameStore.status().mode}).catch(e=>{if(seq===saveSequence)$('save').textContent='저장 실패: '+e.message})}
function syncFamilyGraves(){s.graves??=[];let known=new Map(),deadSnapshots=new Map(),family=new Set(),ancestors=new Set((s.ancestors||[]).map(n=>n.fid));for(let n of [...(s.familyArchive||[]),...(s.ancestors||[]),...(s.ancestors||[]).map(n=>n.spouse).filter(Boolean),...(s.relatives||[]),...(s.partners||[]),...(s.people||[]),...(s.kids||[]),{...s.p,alive:s.p.hp>0&&!s.dead}])if(n?.fid)known.set(n.fid,{...known.get(n.fid),...n});for(let n of [...(s.familyArchive||[]),...(s.relatives||[]),...(s.ancestors||[])])if(n?.fid&&n.alive===false)deadSnapshots.set(n.fid,n);function add(n){if(n?.fid)family.add(n.fid)}for(let n of s.familyArchive||[])add(n);for(let n of s.relatives||[])add(n);for(let n of s.partners||[])add(n);for(let n of s.kids||[])add(n);for(let n of s.ancestors||[]){add(n);add(n.spouse)}for(let u of s.familyUnions||[]){family.add(u.a);family.add(u.b)}add(s.p);if(s.p.hp<=0||s.dead)ancestors.add(s.p.fid);let recorded=new Map(s.graves.map(g=>[g.fid,g])),pending=[];for(let fid of family){let old=recorded.get(fid);if(old){if(ancestors.has(fid))old.ancestor=true;continue}let n=known.get(fid),dead=deadSnapshots.get(fid)||n;if(!dead||dead.alive!==false)continue;let age=Number.isFinite(dead.age)?dead.age:Number.isFinite(dead.born)?s.year-dead.born:n?.age??18;let deathYear=s.year;for(let line of [...(dead.history||[]),...(n?.history||[])]){let m=line.match(/^(\d+)년: .*?(?:사망|살해됨)/);if(m)deathYear=Math.min(deathYear,Number(m[1]))}pending.push({fid,name:n?.name||dead.name,age,ancestor:ancestors.has(fid),year:deathYear})}pending.sort((a,b)=>a.year-b.year);s.graves.push(...pending)}
function logItemAcquisition(item,text,detail=text,actors=[s.p.fid]){
 const id=log(text,actors,detail,item.rank!=='일반'||!!item.skull);
 if(id)(item.historyEventIds??=[]).push(id);
 return id;
}
function normalizeWorld(){GameData.attach(s);if(!s.skullRewardsMigrated){for(const i of GameData.context(s).itemTable.values())if(i.skull&&(s.displaySkullId===i.id||(s.skullRenown||[]).includes(i.skull)))i.displayRewarded=true;s.skullRewardsMigrated=true;}normalizeEra();normalizeFaith();initLogs();s.highChief=!!s.highChief&&!!s.chief;if(s.event.type==='raid'&&s.lastRaidYear==null)s.lastRaidYear=s.year;if(s.lastRaidCheckYear==null&&(s.lastRaidYear===s.year||(s.highChief&&s.event.annualProcessed===true&&s.event.explorationYear===s.year)))s.lastRaidCheckYear=s.year;if(s.event.type==='enslavedPlayer'&&!s.playerCaptivity)s.playerCaptivity={id:s.event.id,since:s.year};enforceFacilityCapacity();s.seeds??=[];s.seeds=[...new Set(s.seeds.map(seed=>seed==='씨앗'?'밀':seed))];s.livestock??={닭:0,돼지:0,소:0};for(const n of s.people||[])if(n.resident&&(!n.job||n.job==='idle'))n.job='food';s.relatives??=[];s.warehouse??=[];s.partners??=s.spouse?[s.spouse]:[];s.enemies??=[];s.familyArchive??=[];s.p.fid??="p"+s.gen;s.p.sex??='남';for(let [i,a] of s.ancestors.entries()){a.fid??='p'+(i+1);a.sex??='남';a.alive??=a.hp>0}if(s.gen>1&&!s.p.adoptiveParent&&!s.p.successionResolved&&!s.p.father&&!s.p.mother){let previous=s.ancestors.at(-1);if(previous&&previous.fid!==s.p.fid){if(previous.sex==='여'){s.p.mother=previous.fid;if(previous.spouse?.sex==='남')s.p.father=previous.spouse.fid}else{s.p.father=previous.fid;if(previous.spouse?.sex==='여')s.p.mother=previous.spouse.fid}}}for(let n of s.people){n.cunning??=weightedStat();n.speech??=weightedStat();n.affection??=0;n.fid??="n"+n.id}for(let n of s.partners){n.fid??="n"+n.id;n.alive??=true;n.concubine??=false}for(let [i,k] of s.kids.entries()){k.fid??="k"+s.gen+"-"+i;if(!k.adoptiveParent&&!k.father&&!k.mother){if(s.p.sex==='여'){k.mother=s.p.fid;if(s.spouse?.sex==='남')k.father=s.spouse.fid}else{k.father=s.p.fid;if(s.spouse?.sex==='여')k.mother=s.spouse.fid}}k.alive??=true}normalizePartners();if(s.event.type==="raid"&&!person())s.event.id=npc("raid").id;for(let i=1;i<s.history.length;i++){let m=s.history[i].match(/^\[([^\]]+)\] 행동 결과 · (.+)$/);if(m&&s.history[i-1].startsWith('['+m[1]+'] ')){s.history[i-1]+=' · '+m[2];GameData.historyRemove(s,i--)}}s.nextItem??=1;for(const i of s.items)i.id??=s.nextItem++;for(const n of s.people){n.items??=[];for(const i of n.items)i.id??=s.nextItem++}if(s.event.rare&&person()?.alive!==false&&person()&&!person().items.length&&!person().rareRolled){giveRare(person());person().rareRolled=true;}normalizeLuck();normalizeLife();normalizeNpcHealth();normalizeAffinity();for(let n of lifeGroups().values())if(n[0].alive!==false&&n[0].fid!==s.p.fid&&(!n[0].desiredGift||!giftMaterials().includes(n[0].desiredGift.name)))desiredGift(n[0]);distinguishNames();syncCaptivityHistory();resolveDeadCaptor();normalizeEquipment();reclassifyVillageMembership();syncFamilyGraves();}
function giveRare(n){let i={id:s.nextItem++,name:pick(materialKinds),rank:pick(["황금","무지개"]),history:[s.year+"년: "+josa(n.name,"이/가")+" 획득"]};n.items.push(i);return i}
function transferRare(n){let i=n.items.find(i=>!i.artifact&&i.rank!=='유물');if(i&&GameData.transfer(s,i,n.items,s.items)){i.history??=[];if(!logItemAcquisition(i,i.rank+" "+i.name+" 획득",s.p.name+"의 가구로 "+i.rank+" "+i.name+" 이전",[s.p.fid,n.fid]))i.history.push(s.year+"년: "+s.p.name+"의 가구로 이전");queueItemAward(i)}s.event.rare=n.items.some(i=>!i.artifact&&i.rank!=='유물')}

function distinguishNames(){s.nameRegistry??={};let groups=lifeRecords().filter(n=>n&&n.fid);let reg=s.nameRegistry,maximum={},counts={};for(let x of Object.values(reg)){counts[x.base]=(counts[x.base]||0)+1;maximum[x.base]=Math.max(maximum[x.base]||0,x.num||0)}for(let n of groups){if(!reg[n.fid]){let base=n.name.replace(/ \(\d+\)$/,'');let num=(maximum[base]||0)+1;maximum[base]=num;counts[base]=(counts[base]||0)+1;reg[n.fid]={base,num}}}for(let n of groups){let x=reg[n.fid];n.name=x.base+(counts[x.base]>1?' ('+x.num+')':'')}}

function normalizeLuck(){let groups=[s.p,...s.people,...s.partners,...s.kids,...s.relatives,...s.ancestors,...s.familyArchive,s.spouse,...s.ancestors.map(a=>a.spouse)].filter(Boolean),byId=new Map();for(let n of groups)if(n.fid&&Number.isInteger(n.luck))byId.set(n.fid,n.luck);for(let n of groups){if(n.fid&&byId.has(n.fid))n.luck=byId.get(n.fid);else{n.luck??=R(...gameSettings.creation.luck);if(n.fid)byId.set(n.fid,n.luck)}}}


function hasArtifact(key){return s.items.some(i=>i.artifact===key)}
function artifactBonus(stat){return artifacts.filter(a=>a.stat===stat&&hasArtifact(a.key)).reduce((v,a)=>v+a.bonus,0)}
function effectiveLuck(){const [min,max]=gameSettings.creation.luck;return clamp((s.p.luck??gameSettings.luck.neutral)+artifactBonus('luck'),min,max)}
function luckFactor(){
 const n=effectiveLuck(),{neutral,lowFactor,neutralFactor}=gameSettings.luck,[min,max]=gameSettings.creation.luck;
 return n<=neutral?lowFactor+(n-min)/Math.max(1,neutral-min)*(neutralFactor-lowFactor):neutralFactor+(n-neutral)/Math.max(1,max-neutral);
}
function luckDeviation(value){const neutral=gameSettings.luck.neutral;return (value-neutral)/Math.max(1,neutral-gameSettings.creation.luck[0])}
function luckChance(p,label){const c=gameSettings.luck;let max=/결투|싸운다|맞서 싸운다|힘으로 도전|대화|설득/.test(label)?c.combatPoints:/사냥|구혼|청혼|결혼|이주|지지 확보|헌납|부탁/.test(label)?c.socialPoints:/채집/.test(label)?c.gatherPoints:c.otherPoints;return clamp(Math.round(p+(effectiveLuck()-c.neutral)/Math.max(1,c.neutral-gameSettings.creation.luck[0])*max+equipmentChanceBonus(label)))}
function discoverArtifact(){if(s.p.age>=gameSettings.life.adultAge||s.event.type!=='home')return false;s.artifactFound??=[];let known=new Set([...s.artifactFound,...s.items,...s.warehouse,...(s.abandonedVillages||[]).flatMap(v=>v.items||[]),...GameData.records(s).flatMap(n=>n.items||[])].map(i=>typeof i==='string'?i:i.artifact));let pool=artifacts.filter(a=>!known.has(a.key));if(!pool.length||Math.random()>=gameSettings.exploration.artifactRate*luckFactor())return false;let a=pick(pool);s.artifactFound.push(a.key);s.items.push({id:s.nextItem++,name:a.name,rank:'유물',artifact:a.key,history:[],originYear:s.year});logItemAcquisition(s.items.at(-1),'고유 유물 '+a.name+' 발견!',s.p.name+' · 고유 유물 '+a.name+' 발견!');queueItemAward(s.items.at(-1));return true}
function nearbyExplore(){if(s.p.age>=gameSettings.life.adultAge||s.event.type!=='home')return;finish(()=>{if(!discoverArtifact()){if(R(1,100)<=Math.round(gameSettings.nearby.foodPercent+luckDeviation(effectiveLuck())*gameSettings.nearby.luckBonus)){s.food+=R(...gameSettings.nearby.food);log('집 주변에서 먹을거리를 발견했다.')}else log('집 주변을 탐색했다.')}})}





function facilityBuildReason(b){let count=buildingCount(b);if(!count)return '';if(b==='창고'||b==='작업장')return '이미 건설됨';if(b!=='밭'&&b!=='가축우리')return '';let job=b==='밭'?'farm':'livestock';if(b==='밭'&&!s.seeds?.length)return '씨앗 필요';if(b==='가축우리'&&!Object.values(s.livestock||{}).some(v=>v>0))return '가축 필요';if(facilityWorkers(job).length<count)return '기존 시설에 배치 가능';if(!s.people.some(n=>residentWorker(n)&&(s.chief||s.king||n.enslaved)&&(!n.job||['idle','food','items'].includes(n.job))))return '추가 배치할 주민 필요';return ''}
function buildingCount(b){return s.buildings.filter(x=>x===b).length}
function animalSpace(a){return buildingCount('가축우리')*animals[a].capacity-(s.livestock[a]||0)}
function jobs(){return [['food','식량 확보'],['items','재료 수집'],...(buildingCount('창고')?[['warehouse','창고']]:[]),...(buildingCount('밭')&&s.seeds.length?[['farm','밭']]:[]),...(buildingCount('가축우리')&&Object.values(s.livestock).some(v=>v>0)?[['livestock','가축우리']]:[]),...(buildingCount('작업장')?[['workshop','작업장']]:[]),...(buildingCount('경비초소')?[['guard','경비초소']]:[])]}
function residentWorker(n){return GameData.isResident(s,n)}
function facilityWorkers(job){return s.people.filter(n=>residentWorker(n)&&n.job===job&&(job!=='guard'||genderEligible(n,'military')))}
function npcHealth(n){if(n===s.p)return n.hp;return Math.max(0,Math.min(gameSettings.creation.npcHp,Number.isFinite(n.hp)?n.hp:gameSettings.creation.npcHp))}
function syncNpcHealth(n){for(let q of lifeGroups().get(n.fid)||[])if(q!==s.p)q.hp=n.hp}
function normalizeNpcHealth(){s.dogs??=[];for(let n of GameData.active(s))if(n!==s.p)n.hp=npcHealth(n)}
function hurtNpc(n,amount,label,killer=null){n.hp=Math.max(0,npcHealth(n)-amount);syncNpcHealth(n);if(amount){record(n,label+' · 체력 -'+amount)}if(n.hp<=0&&n.alive!==false){kill(n,label,killer);log(n.name+' 사망')}}
function annualFoodConsumption(){return householdIds().size*gameSettings.economy.personFood+livingDogs().length*gameSettings.economy.dogFood}
function meanWorkRange([min,max]){return (min+max)/2}
function annualEconomyEstimate(){let food=0,wealth=0,livestock=Object.entries(s.livestock||{}).reduce((v,[a,c])=>v+c*(animals[a]?.rate||0),0),remainingLivestock=1;for(let n of s.people.filter(residentWorker)){let c=gameSettings.economy,success=n.enslaved?1-c.slaveFailurePercent/100:1,options=!n.enslaved&&!s.chief?jobs().filter(([j])=>canAssign(n,j)).map(([j])=>j):[jobs().some(([j])=>j===n.job)?n.job:'food'];for(let job of options){let weight=success/Math.max(1,options.length);food+=weight*(job==='food'?meanWorkRange(c.workFood):job==='farm'?meanWorkRange(c.workFood)*c.farmMultiplier:job==='livestock'?remainingLivestock*livestock:0);wealth+=weight*(job==='items'?c.materialWealthPercent/100*meanWorkRange(c.materialWealth):0)}if(options.includes('livestock'))remainingLivestock*=1-1/Math.max(1,options.length)}let consumption=annualFoodConsumption();return {food,wealth,consumption,net:food-consumption,randomJobs:!s.chief}}
function livingDogs(){return (s.dogs||[]).filter(d=>d.alive!==false&&d.hp>0)}
function recoverNpcHealth(){for(let n of GameData.active(s)){if(n===s.p||n.alive===false)continue;n.hp=Math.min(gameSettings.creation.npcHp,npcHealth(n)+gameSettings.aging.npcHeal)}for(let d of livingDogs()){d.age++;if(d.age>=d.lifespan){d.alive=false;d.hp=0;log('개 '+d.id+' 자연사')}else d.hp=Math.min(gameSettings.dogs.hp,d.hp+gameSettings.dogs.heal)}}
function uniquePeople(list){return [...new Map(list.filter(n=>n&&n.fid).map(n=>[n.fid,n])).values()]}
function homeAlive(n){return GameData.canLiveInVillage(s,n)}
function homeFamily(){
 const candidates=uniquePeople([...s.relatives,...s.kids,...s.partners].map(n=>personByFid(n.fid)||n))
  .filter(n=>homeAlive(n)&&(!n.villageAbsent||n.resident));
 const members=new Set(candidates.map(n=>n.fid));
 return candidates.filter(n=>familyRelationHere(n,members));
}
function guardFight(attacker,win,defense=raidDefense()){const c=gameSettings.raidAction;let village=deathLocation()==='village',guards=defense.guards.filter(homeAlive),power=clamp(Number(attacker.power)||1,1,basicStatCap()),damage=win?R(...gameSettings.military.raidWinDamage):gameSettings.military.raidLossBase+gameSettings.military.raidLossPerPower*(power-1)+R(...gameSettings.military.raidLossExtra);for(let g of guards){if(damage<=0)break;let absorbed=Math.min(damage,npcHealth(g));damage-=absorbed;hurtNpc(g,absorbed,'방어 전투',attacker);if(!g.alive&&!enemy(attacker))s.enemies.push(attacker.id)}let actor=defense.actor,helper=defense.helper;if(damage>0&&(!actor||!actor.abducted)){if(!actor||actor===s.p)damagePlayer(damage,'습격 전투 부상',attacker);else{let loss=Math.max(0,Math.round(damage*(1-npcGearEffect(actor,'armor')/100)));hurtNpc(actor,loss,'습격 전투 부상',attacker);log(actor.name+' 대리 전투 · 체력 -'+loss);if(actor.alive===false&&!enemy(attacker))s.enemies.push(attacker.id)}}if(helper&&!helper.abducted){let loss=Math.round(R(...(win?c.supportWinDamage:c.supportLossDamage))*(1-npcGearEffect(helper,'armor')/100));hurtNpc(helper,loss,'습격 지원 부상',attacker);log(helper.name+' 지원 전투 · 체력 -'+loss)}attacker.hp=Math.max(1,npcHealth(attacker)-((actor&&!actor.abducted?combatPower(actor):0)+defense.reinforcements.reduce((a,n)=>a+(n.abducted?0:combatPower(n)),0))*(win?c.winCounter:c.lossCounter));syncNpcHealth(attacker);if(village){for(let d of livingDogs()){let loss=R(...(win?c.dogWinDamage:c.dogLossDamage));d.hp=Math.max(0,d.hp-loss);if(loss)log('개 '+d.id+' 부상 · 체력 -'+loss);if(!d.hp){d.alive=false;log('개 '+d.id+' 사망')}}}}

function jobCapacity(job){let b=facilityKindByJob[job];return b?buildingCount(b)*gameSettings.facilities.workersPerBuilding:Infinity}
function canAssign(n,job){return (job!=='guard'||genderEligible(n,'military'))&&facilityWorkers(job).filter(p=>p!==n).length<jobCapacity(job)}
function canSwapJob(n,job){return ruleAllows('WORK-ASSIGN',n,job)}
function assignFacilityJob(n,job,replaceId=null){if(!canSwapJob(n,job))return false;if(n.job===job)return true;let old=n.job||'food',workers=facilityWorkers(job),other=workers.find(p=>p.id===replaceId&&p!==n&&(s.chief||s.king||p.enslaved));if(!other&&!canAssign(n,job))other=workers.find(p=>p!==n&&(s.chief||s.king||p.enslaved));if(!other&&!canAssign(n,job))return false;if(!GameData.changeCharacterState(s,n,'job',job))return false;if(other){GameData.changeCharacterState(s,other,'job',old);record(other,'작업 교대 · '+(jobs().find(([j])=>j===old)?.[1]||old))}record(n,'작업 배치 · '+(jobs().find(([j])=>j===job)?.[1]||job));return true}
function facilitySuitability(n,job){
 const reliability=n.enslaved?1-gameSettings.economy.slaveFailurePercent/100:1;
 if(job==='workshop')return ['일반','황금','무지개'].reduce((sum,rank)=>sum+craftingChance(n,rank),0);
 if(job==='guard')return npcHealth(n)/Math.max(.01,1-npcGearEffect(n,'armor')/100);
 return reliability;
}
function facilityCandidates(job){
 return s.people.filter(residentWorker).map(n=>({n,eligible:canSwapJob(n,job)&&n.job!==job,score:facilitySuitability(n,job)}))
  .sort((a,b)=>Number(b.eligible)-Number(a.eligible)||b.score-a.score||
   (job==='guard'?combatPower(b.n)+npcGearEffect(b.n,'combat')-combatPower(a.n)-npcGearEffect(a.n,'combat'):0)||
   (job==='workshop'?Number(!!facilityKindByJob[a.n.job])-Number(!!facilityKindByJob[b.n.job])||npcHealth(b.n)-npcHealth(a.n):0));
}
function facilityRecommendations(job,rows=facilityCandidates(job),replaceId=null){
 const candidates=rows.filter(row=>row.eligible);
 if(!candidates.length)return new Set();
 const best=candidates[0].score;
 const workers=facilityWorkers(job);
 const replacing=replaceId!=null||workers.length>=jobCapacity(job);
 if(replacing){
  const replaceable=workers.filter(n=>(replaceId==null||n.id===replaceId)&&(s.chief||s.king||n.enslaved));
  if(!replaceable.length)return new Set();
  const baseline=Math.min(...replaceable.map(n=>facilitySuitability(n,job)));
  if(best<=baseline)return new Set();
 }else if(!['guard','workshop'].includes(job)&&candidates.every(row=>row.score===best)){
  return new Set();
 }
 return new Set(candidates.filter(row=>row.score===best).map(row=>row.n.fid));
}
function openFacilityAssign(b,job,replaceId=null){let d=gearModal(b+' · 주민 배치'),workers=facilityWorkers(job),rows=facilityCandidates(job),recommended=facilityRecommendations(job,rows,replaceId);let description=document.createElement('p');description.className='choiceEffect';description.textContent=facilityEffect(b);d.append(description);let info=document.createElement('p');info.textContent='현재 배치 '+workers.length+'/'+jobCapacity(job)+' · '+(workers.map(n=>n.name).join(', ')||'없음');d.append(info);if(workers.length>1){let label=document.createElement('p');label.textContent='교대할 기존 주민 선택 (미선택 시 빈자리 우선)';d.append(label);for(let w of workers)gearButton(d,(replaceId===w.id?'✓ ':'')+w.name,()=>openFacilityAssign(b,job,w.id))}for(let {n} of rows){let btn=gearButton(d,residentIdentity(n)+' · '+residentJobLabel(n),()=>{if(assignFacilityJob(n,job,replaceId)){render();openFacilityAssign(b,job)}},!canSwapJob(n,job)||n.job===job);residentCard(btn,n,(recommended.has(n.fid)?'★ 추천 · ':'')+residentIdentity(n)+' · '+residentJobLabel(n));btn.style.cssText='width:100%;margin:5px 0'}if(!jobs().some(([j])=>j===job)){let t=document.createElement('p');t.textContent='시설 가동 조건을 먼저 충족해야 합니다.';d.append(t)}}
let sceneFocus=null;
function focusScene(x,y,kind=null){sceneFocus={x,y,type:s.event.type,kind};draw()}
function clearSceneFocus(){sceneFocus=null}
function enforceFacilityCapacity(){let counts={};for(let n of s.people||[]){if(!residentWorker(n))continue;if(n.job==='guard'&&!genderEligible(n,'military'))GameData.changeCharacterState(s,n,'job','food');let j=n.job;counts[j]=(counts[j]||0)+1;if(counts[j]>jobCapacity(j))n.job='food'}}

function residentTitle(){return s.king?'백성':s.chief?'부족원':'이웃'}
function canDeclareHighChief(){return ruleAllows('TITLE-HIGH-CHIEF')}
function warDefenders(){let family=homeFamily(),ids=new Set(family.map(n=>n.fid));let regular=uniquePeople([...s.people.filter(n=>residentWorker(n)&&!ids.has(n.fid)&&lifeAge(n)>=gameSettings.life.adultAge),...family.filter(n=>isAdultAge(lifeAge(n)))]).filter(n=>homeAlive(n)&&genderEligible(n,'military'));let helper=s.event.type==='war'?battleSupport():null;return uniquePeople([...regular,...(helper?[helper]:[])])}
function warEnemies(){return uniquePeople((s.event.ids||[]).map(id=>s.people.find(n=>n.id===id)).filter(n=>n&&n.alive))}
function warPower(n){return Number(n.power??n.base?.power??0)||0}
function warSummary(){let fighters=warDefenders(),enemies=warEnemies(),damageOnly=homeFamily().filter(n=>s.kids.some(k=>k.fid===n.fid)&&lifeAge(n)<gameSettings.life.adultAge),playerFights=genderEligible(s.p,'military'),a=(playerFights?s.p.power:0)+fighters.reduce((v,n)=>v+warPower(n),0),b=enemies.reduce((v,n)=>v+warPower(n),0),bonus=playerFights?equipmentEffect('combat'):0;return {fighters,enemies,damageOnly,a,b,bonus,playerFights,chance:clamp(Math.round(100*a/Math.max(1,a+b)+bonus),gameSettings.warChance.min,gameSettings.warChance.max)}}
function warChance(){return warSummary().chance}
function scheduleWar(){if(s.scheduledWar)return false;let nation=s.king&&s.hostileNations.length?pick(s.hostileNations):null,faction=nation?'nation:'+nation:'tribe:'+(s.nextWarFaction??=1);if(!nation)s.nextWarFaction++;s.scheduledWar={announcedYear:s.year,dueYear:s.year+R(...gameSettings.war.warningYears),type:'invasion',nation,faction,status:'warning'};return true}
function launchScheduledWar(){let pending=s.scheduledWar;if(!pending||s.event.type==='captive'||s.year<pending.dueYear||s.dead||s.p.hp<=0||s.playerCaptivity)return false;s.scheduledWar=null;s.lastRaidCheckYear=s.year;startWar(null,pending);return true}
function startWar(rescueFaction=null,scheduled=null){let c=gameSettings.war,count=R(c.sizeMin,Math.max(c.sizeMin,Math.min(c.sizeMax,warDefenders().length+c.extraEnemies))),ids=[],nation=scheduled?scheduled.nation:rescueFaction?.nation??(s.king&&s.hostileNations.length?pick(s.hostileNations):null),faction=scheduled?.faction||rescueFaction?.id||(nation?'nation:'+nation:'tribe:'+(s.nextWarFaction??=1));if(!nation&&!rescueFaction&&!scheduled?.faction)s.nextWarFaction++;s.warFactions??={};s.warFactions[faction]??={id:faction,nation,label:cultures.find(c=>c.id===nation)?.name||'적 부족 '+faction.split(':').at(-1)};for(let i=0;i<count;i++){let n=npc('raid');n.raider=true;n.culture=nation;ids.push(n.id)}s.lastRaidYear=s.year;s.event={type:'war',ids,nation,faction,rescue:!!rescueFaction};log(s.warFactions[faction].label+' '+count+'명 '+(rescueFaction?'탈환 전쟁':'침공'))}
function abductionChance(n){
 const {abductionBase,abductionPerBeauty}=gameSettings.military;
 return clamp(abductionBase+abductionPerBeauty*(n.beauty??n.base?.beauty??0),0,100);
}
function attemptFamilyAbduction(n,faction,label,captor=null){
 if(R(1,100)>abductionChance(n)||!GameData.changeCharacterState(s,n,'abduct',faction))return false;
 n.abductionSince=s.year;
 if(captor)n.abductionCaptorFid=captor.fid;
 n.abductionRaider=faction.startsWith('raider:');
 log(josa(n.name,'이/가')+' '+label+(n.abductionRaider?'(습격자)':'(적 부족)')+'에게 피랍됐다.',[s.p.fid,n.fid,captor?.fid].filter(Boolean),undefined,true);
 return true;
}
function abductFamily(event){
 const faction=event.faction||('tribe:legacy:'+s.year);
 s.warFactions??={};
 const group=s.warFactions[faction]??={id:faction,nation:event.nation,label:cultures.find(c=>c.id===event.nation)?.name||'적 부족 '+s.year};
 const partners=new Set(s.partners.map(n=>n.fid));
 for(const n of homeFamily())if(ruleAllows('WAR-ABDUCTION',n,partners))attemptFamilyAbduction(n,faction,group.label,warEnemies().find(q=>q.sex==='남'&&GameData.characterAlive(q)));
}
function abductRaidPartners(attacker){
 if(s.event.type!=='raid'||s.event.location==='exploration'||s.p.sex!=='남'||attacker?.sex!=='남'||!attacker.fid)return;
 const faction='raider:'+attacker.fid,partners=new Set(s.partners.map(n=>n.fid));
 for(const n of homeFamily()){
  if(!partners.has(n.fid)||!ruleAllows('WAR-ABDUCTION',n,partners))continue;
  if(attemptFamilyAbduction(n,faction,attacker.name,attacker)){
   s.warFactions??={};
   s.warFactions[faction]??={id:faction,label:attacker.name,raiderFid:attacker.fid};
  }
 }
}
function submitRaidTribute(attacker){
 if(s.event.type!=='raid'||s.event.revenge||!attacker||s.event.id!==attacker.id||s.dead||resultBusy()||anim?.kind==='attack')return false;
 finish(()=>payRaidTribute(attacker));
 return true;
}
function payRaidTribute(attacker){
 if(s.event.type!=='raid'||!attacker||s.event.id!==attacker.id)return false;
 const resource=s.wealth>0?'wealth':'food',label=resource==='wealth'?'재산':'식량';
 const loss=Math.floor(Math.max(0,s[resource])*R(...gameSettings.raidAction.tributePercent)/100);
 s[resource]=Math.max(0,s[resource]-loss);
 log(label+'을 빼앗겼다. · '+label+' -'+loss);
 abductRaidPartners(attacker);
 return true;
}
function abductedFamily(){return uniquePeople([...lifeGroups().values()].map(g=>g[0])).filter(n=>n.alive!==false&&n.abducted)}
function advanceAbductedFamilies(){
 const released=new Set();
 for(const mother of abductedFamily()){
  const faction=mother.abductionFaction;
  const id=mother.abductionCaptorFid||s.warFactions?.[faction]?.raiderFid;
  const captor=personByFid(id);
  if(captor&&!GameData.characterAlive(captor)){
   if(!released.has(faction)&&s.warFactions?.[faction]?.raiderFid===id){released.add(faction);rescueFamily(faction)}
   continue;
  }
  if(mother.abductedBirth||mother===s.p||mother.sex!=='여'||!captor||captor.sex!=='남'||lifeAge(mother)<gameSettings.life.adultAge||lifeAge(captor)<gameSettings.life.adultAge||mother.lastCaptiveYear===s.year)continue;
  mother.lastCaptiveYear=s.year;
  mother.abductionSince??=s.year;
  if(!mother.abductionBond&&R(1,100)<=gameSettings.captive.bondPercent){
   mother.abductionBond=true;
   rememberFamilyUnion(mother.fid,captor.fid,'납치혼 배우자',s.year);
   log(josa(mother.name,'과/와')+' '+captor.name+'가 피랍 생활 중 혼인했다.',[mother.fid,captor.fid,s.p.fid],undefined,true);
  }
  if(mother.abductionBond&&ruleAllows('FAMILY-BIRTH',mother,captor,true)&&s.year-(mother.lastCaptiveBirth??mother.abductionSince)>=gameSettings.captiveTurn.birthInterval&&R(1,100)<=gameSettings.captive.birthPercent){
   mother.lastCaptiveBirth=s.year;
   for(const n of makeLifeChildren(mother,captor,false,'',true)){
    n.abducted=true;n.abductionFaction=faction;n.abductionCaptorFid=id;n.abductedBirth=true;
    s.familyArchive.push(n);
   }
  }
 }
}
function rescueFamily(faction,revengeTarget=null){
 const group=s.warFactions?.[faction];
 if(revengeTarget&&group?.raiderFid&&group.raiderFid!==revengeTarget.fid)return;
 for(const n of abductedFamily().filter(n=>n.abductionFaction===faction&&(!revengeTarget||n.abductedBirth||n.sex==='여'&&(householdIds().has(n.fid)||!!bloodRelation(s.p,n)||['배우자','첩','납치혼 배우자'].includes(marriageRelationship(s.p,n)))))){
  GameData.changeCharacterState(s,n,'rescue');
  for(const u of s.familyUnions||[])if(n.abductionBond&&u.kind==='납치혼 배우자'&&[u.a,u.b].includes(n.fid)&&[u.a,u.b].includes(n.abductionCaptorFid||group?.raiderFid)){u.active=false;u.endedReason='release';u.endedYear=s.year}
  for(const key of ['abductionBond','abductionSince','abductionRaider','abductionCaptorFid','lastCaptiveYear','lastCaptiveBirth'])delete n[key];
  if(n.abductedBirth){
   delete n.abductedBirth;delete n.villageAbsent;
   if(!s.relatives.some(q=>q.fid===n.fid))s.relatives.push(n);
  }
  log(josa(n.name,'이/가')+' 피랍 생활에서 벗어나 귀환했다.',[s.p.fid,n.fid],undefined,true);
 }
}
function captureRaider(target){
 if(!GameData.characterAlive(target))return false;
 s.event={type:'captive',id:target.id};
 log(target.name+' 생포',[s.p.fid,target.fid]);
 return true;
}
function resolveRaidVictory(target,actor){
 const event=s.event;
 if(event.type!=='raid'||event.id!==target.id||event.revenge&&target.revengeComplete)return false;
 guardFight(target,true);
 s.fame+=gameSettings.raidAction.winFame;
 log('침입자를 물리쳤다. · 전투 승리');
 if(event.revenge)return completeRevenge(target);
 if(event.location!=='exploration')recoverEnemyItems(target);
 if(isReturningCaptor(target)){
  kill(target,'습격 전투 부상',raidActor()||actor);
  log(target.name+' 사살 · 재습격 종료');
 }else if(R(1,100)<=gameSettings.raidAction.capturePercent)captureRaider(target);
 return true;
}
function enslavedRaidCapture(person,raider){
 if(!person.enslaved||!residentWorker(person)||!raider?.fid||raider.id==null)return false;
 const facility=GameData.syncFacilities(s).find(f=>f.workers.includes(person.fid));
 person.raidCaptivity={raiderFid:raider.fid,job:person.job,facilityId:facility?.id};
 GameData.changeCharacterState(s,person,'depart');
 person.captor=raider.id;
 GameData.syncFacilities(s);
 log(josa(person.name,'이/가')+' '+raider.name+'에게 강탈당했다.',[s.p.fid,person.fid,raider.fid],undefined,true);
 return true;
}
function rescueRaidSlaves(raider){
 for(const person of s.people){
  if(!GameData.characterAlive(person)||!person.enslaved||person.resident||person.abducted||person.captiveAt!=null||person.taken||person.captor==null||person.captor!==raider.id)continue;
  const prior=person.raidCaptivity;
  if(prior&&prior.raiderFid!==raider.fid)continue;
  // The old raid-loss path stored only captor and the displaced slave's residency.
  const captor=person.captor;
  delete person.captor;
  if(!GameData.changeCharacterState(s,person,'resident')){person.captor=captor;continue}
  person.job='food';
  if(prior?.job&&jobs().some(([job])=>job===prior.job)&&canAssign(person,prior.job)){
   const facility=GameData.syncFacilities(s).find(f=>f.id===prior.facilityId&&facilityJobByKind[f.kind]===prior.job);
   if(!facilityKindByJob[prior.job]||facility&&facility.workers.length<gameSettings.facilities.workersPerBuilding){
    GameData.changeCharacterState(s,person,'job',prior.job);
    if(facility)facility.workers.push(person.fid);
   }
  }
  delete person.raidCaptivity;
  log(josa(person.name,'이/가')+' 복수전 승리로 마을에 귀환했다.',[s.p.fid,person.fid,raider.fid],undefined,true);
 }
 GameData.syncFacilities(s);
}
function completeRevenge(target){
 if(!target||target.alive===false||target.revengeComplete)return false;
 const factions=new Set(['raider:'+target.fid,...Object.values(s.warFactions||{}).filter(group=>group.raiderFid===target.fid).map(group=>group.id)]);
 for(const faction of factions)rescueFamily(faction,target);
 rescueRaidSlaves(target);
 target.revengeComplete=true;
 recoverEnemyItems(target,s.fatherLineage?.fid===target.fid);
 log(target.name+' 복수 성공',[s.p.fid,target.fid],undefined,true);
 return captureRaider(target);
}
function rescueMenu(){let panel=homePanel('탈환 전쟁','귀환시킬 가족의 적대 세력을 선택하세요.');if(!panel)return;for(let id of new Set(abductedFamily().map(n=>n.abductionFaction))){let f=s.warFactions?.[id];if(!f)continue;let names=abductedFamily().filter(n=>n.abductionFaction===id).map(n=>n.name).join(', ');homeSubButton(panel,f.label+' · '+names,()=>{startWar(f);render()})}homeBack(panel)}
function resolveWar(){const c=gameSettings.war;if(resultBusy()||s.event.type!=='war'||s.dead)return;let army=warDefenders(),playerFights=genderEligible(s.p,'military'),attackParticipants=[...(playerFights?[s.p]:[]),...army,...homeFamily().filter(n=>s.kids.some(k=>k.fid===n.fid)&&!isAdultAge(lifeAge(n))&&genderEligible(n,'military'))];let before=snapshotStats(),oldHp=s.p.hp,oldWealth=s.wealth,defenders=uniquePeople([...army,...homeFamily().filter(n=>n.sex==='남'&&isAdultAge(lifeAge(n))&&!genderEligible(n,'military')),...homeFamily().filter(n=>s.kids.some(k=>k.fid===n.fid)&&lifeAge(n)<gameSettings.life.adultAge)]),attackers=warEnemies(),win=R(1,100)<=warChance(),event={...s.event};for(let n of defenders){let damage=R(...(win?c.winDamage:c.lossDamage));hurtNpc(n,damage,'전쟁 부상',damage>=npcHealth(n)&&attackers.length?pick(attackers):null);if(n.alive===false)for(let a of attackers)if(!enemy(a))s.enemies.push(a.id)}for(let n of attackers){let damage=R(...(win?c.enemyWinDamage:c.enemyLossDamage));hurtNpc(n,damage,'전쟁 부상',damage>=npcHealth(n)&&attackParticipants.length?pick(attackParticipants):null)}damagePlayer(R(...(win?c.playerWinDamage:c.playerLossDamage)),'전쟁 부상',attackers.length?pick(attackers):null);if(win){if(event.rescue)rescueFamily(event.faction);s.warWins++;s.fame+=c.winFame;log('전쟁 승리 · 명성 +'+c.winFame+' · 체력 -'+Math.max(0,oldHp-s.p.hp))}else{if(!event.rescue)abductFamily(event);s.wealth=Math.max(0,s.wealth-c.lossWealth);log('전쟁 패배 · 체력 -'+Math.max(0,oldHp-s.p.hp)+' · 재산 -'+(oldWealth-s.wealth))}queueResultStats(before,snapshotStats());s.event={type:'home'};if(s.p.hp<=0)succession();render();if(canFoundDynasty())openDynasty()}

const beastByBiome={'초원':'멧돼지','밀림':'호랑이','사막':'사자','해안':'악어','설원':'늑대'};
function currentBeast(){return s.event.beast||(s.biome==='설원'?'늑대':beastByBiome[s.biome]||'곰')}
function skullItems(){return [...s.items,...s.warehouse].filter(i=>i.skull)}
function awardSkull(kind,force=false){s.skullsFound??=[];if(s.skullsFound.includes(kind)||(!force&&Math.random()>=gameSettings.rewards.skullRate))return false;s.skullsFound.push(kind);s.items.push({id:s.nextItem++,name:kind+' 머리뼈',rank:'일반',skull:kind,history:[],originYear:s.year});logItemAcquisition(s.items.at(-1),kind+' 머리뼈 획득',s.p.name+' · '+kind+' 머리뼈 획득');queueItemAward(s.items.at(-1));return true}
function displayedSkull(){return skullItems().find(i=>i.id===s.displaySkullId)}
function decorateSkull(id){let i=skullItems().find(i=>i.id===id);if(!i)return false;s.displaySkullId=id;s.skullDecorEver=true;s.skullRenown??=[];if(i.displayRewarded){render();return true}i.displayRewarded=true;let previousTitle=s.p.title;s.p.title=i.skull+'를 잡은 자';if(i.skull==='곰')s.p.title=i.skull+'을 잡은 자';if(previousTitle!==s.p.title)log(s.p.title+' 칭호 획득');s.skullRenown??=[];if(!s.skullRenown.includes(i.skull)){s.skullRenown.push(i.skull);s.fame+=3;log(i.name+' 전시 · 명성 +3')}render();return true}
function openSkullDecor(){if(s.event.type!=='home'||s.dead)return;let root=$('choices');root.replaceChildren();set('집 장식','문 위에 전시할 머리뼈를 선택하세요.');let grid=document.createElement('div');grid.style.cssText='display:flex;flex-direction:row;flex-wrap:nowrap;gap:8px;width:100%;max-width:100%;min-width:0;grid-column:1/-1;overflow-x:auto;overflow-y:hidden;touch-action:pan-x;-webkit-overflow-scrolling:touch;padding:4px 0;box-sizing:border-box';for(let i of skullItems()){let b=document.createElement('button');b.style.cssText='display:flex;flex-direction:column;align-items:center;justify-content:center;flex:0 0 94px;width:94px;min-width:94px;max-width:94px;box-sizing:border-box;padding:5px;gap:4px;'+(i.id===s.displaySkullId?'border:2px solid #d5b66d;':'');let cv=document.createElement('canvas');cv.width=80;cv.height=80;cv.style.cssText='width:80px;height:80px;max-width:100%;image-rendering:pixelated;background:#302a23;border-radius:4px';drawSkull(cv.getContext('2d'),i.skull,40,40,5);let label=document.createElement('span');label.style.cssText='font-size:12px;white-space:normal;text-align:center';label.textContent=i.name+(i.id===s.displaySkullId?' · 전시 중':'');b.append(cv,label);b.onclick=()=>decorateSkull(i.id);grid.append(b)}grid.style.flex='0 0 auto';grid.style.maxHeight='calc(100% - 42px)';root.append(grid);let footer=document.createElement('div');footer.style.cssText='display:flex;gap:6px;flex:0 0 auto;align-items:center;margin-top:2px';for(let [label,fn] of [['장식 해체',()=>{s.displaySkullId=null;render()}],['돌아가기',()=>render()]]){let b=document.createElement('button');b.textContent=label;b.style.cssText='flex:1 1 0;width:0;min-width:0;min-height:34px;padding:5px 4px;text-align:center';b.onclick=fn;footer.append(b)}root.append(footer)}



