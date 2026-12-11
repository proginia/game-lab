// Developer fixtures use the live rules and an isolated state graph.
let qaSession=null,qaSelected=null,qaPartner=null,qaFilter='',qaGroup='전체',qaMenu='테스트 세션',qaMessage='';
function qaSnapshot(){return GameStore.exportSave(s,BUILD)}
function qaRestore(raw){
 resetRuntimeTransition();activeInfo=null;s=GameData.decode(raw).state;closeModal();render();
}
function qaStart(copy){
 if(qaSession||saveSlotBusy||cloudBusy||heirSelecting||travel||anim||resultBusy())throw Error('진행 중인 동작을 마친 뒤 시작하세요.');
 const original=s,raw=copy?qaSnapshot():null;
 qaSession={original,preset:copy?'현재 플레이 복제':'빈 테스트 게임'};
 try{if(raw)qaRestore(raw);else{resetRuntimeTransition();activeInfo=null;s=fresh();render()}qaSession.initial=qaSnapshot();qaSession.initialPreset=qaSession.preset}
 catch(error){qaSession=null;s=original;throw error}
}
function qaEnd(){
 if(!qaSession)return;
 const original=qaSession.original;resetRuntimeTransition();activeInfo=null;s=original;
 closeModal();render();qaSession=null;
 $('save').textContent='정상 플레이 복귀';
}
function qaCreate(name,sex,age,status){
 if(!Number.isInteger(age)||age<0)throw Error('나이는 0 이상의 정수여야 합니다.');
 const n=npc('meeting',sex);if(name)n.name=name;n.age=age;n.born=s.year-age;
 if(status)n.birthStatus=status;
 return n;
}
function qaParents(child,changes){
 const parents={father:child.father,mother:child.mother,adoptiveParent:child.adoptiveParent,...changes};
 for(const [role,id] of Object.entries(parents)){
  if(!id)continue;
  const parent=personByFid(id);
  if(!parent||parent===child||lifeAge(parent)-lifeAge(child)<gameSettings.life.adultAge)throw Error('부모와 자녀의 나이 또는 FID를 확인하세요.');
  if(role!=='adoptiveParent'&&parent.sex!==(role==='father'?'남':'여'))throw Error('친부모의 성별을 확인하세요.');
  const pending=[parent],seen=new Set();
  while(pending.length){
   const n=pending.pop();if(n===child)throw Error('부모 관계가 순환합니다.');
   if(!n||seen.has(n.fid))continue;seen.add(n.fid);
   pending.push(...parentIds(n).map(personByFid));
  }
 }
 Object.assign(child,changes);
}
function qaUnion(a,b,kind){
 if(!a||!b||a===b||a.sex===b.sex||![a,b].every(n=>GameData.characterAlive(n)&&isAdultAge(lifeAge(n))))throw Error('생존한 서로 다른 성인 두 명을 선택하세요.');
 rememberFamilyUnion(a.fid,b.fid,kind,s.year);
 if([a,b].includes(s.p)){
  const partner=a===s.p?b:a;partner.concubine=kind==='첩';delete partner.villageAbsent;
  if(!s.partners.includes(partner))s.partners.push(partner);
  familyOnlyPartner(partner);
 }
}
function qaHome(n){
 if(n===s.p||!GameData.characterAlive(n))throw Error('가구에 합류할 생존 인물을 선택하세요.');
 delete n.villageAbsent;n.independent=false;
 GameData.changeCharacterState(s,n,'family');
 if(![...s.kids,...s.partners,...s.relatives].includes(n))s.relatives.push(n);
}
const qaPresets=['빈 테스트 게임','복합 가정','복합 형제관계','피랍 가족','피랍 배우자 사망','이혼 및 재혼','세습 경쟁','대가족','이혼 이전'];
function qaPreset(id){
 if(!qaPresets[id])throw Error('알 수 없는 프리셋입니다.');
 if(!qaSession)qaStart(false);
 const previous=s;
 try{
  resetRuntimeTransition();activeInfo=null;s=fresh();
  if(id){s.p.sex='남';s.p.age=50;s.food=500;s.chief=true;s.year=60}
  normalizeWorld();
  if(id)s.titleLineageFid=s.p.fid;
  const make=(name,sex,age,status,parents={})=>{const n=qaCreate(name,sex,age,status);qaParents(n,parents);qaHome(n);return n};
  const child=(name,sex,age,father,mother,status='legitimate')=>make(name,sex,age,status,{father:father?.fid,mother:mother?.fid});
  const spouse=()=>{const n=qaCreate('마리','여',45);qaUnion(s.p,n,'배우자');setAffinity(n,s.p,80);return n};
  const brothers=()=>{
   const dad=make('친부','남',76),mom=make('친모','여',75),step=make('의붓모','여',71),stepDad=make('의붓부','남',73);
   qaParents(s.p,{father:dad.fid,mother:mom.fid});qaUnion(dad,step,'배우자');qaUnion(mom,stepDad,'배우자');
   const full=child('친형제','남',43,dad,mom);
   child('이복형제','남',35,dad,step,'concubine');child('이부자매','여',32,stepDad,mom);
   make('입양 형제','남',27,null,{adoptiveParent:dad.fid});child('의붓자매','여',29,null,step);
   return full;
  };
  if(id===2)brothers();
  if([1,3,4,5,6,7,8].includes(id)){
   const mother=spouse(),external=id===7?null:qaCreate(id===3||id===4?'습격자 루탄':'외부 친부','남',49);
   const eldest=child('친아들','남',24,s.p,mother);
   if(id===3||id===4){
    const faction='raider:'+external.fid;
    s.warFactions={[faction]:{id:faction,label:external.name,raiderFid:external.fid}};
    s.enemies.push(external.id);qaUnion(mother,external,'납치혼 배우자');
    const children=[child('피랍 자녀','남',7,external,mother,'captive')];
    if(id===4)children.push(child('성인 피랍 자녀','여',19,external,mother,'captive'));
    for(const n of [mother,...children]){
     GameData.changeCharacterState(s,n,'abduct',faction);n.abductionCaptorFid=external.fid;n.abductionSince=s.year;
     if(n===mother)n.abductionBond=true;else n.abductedBirth=true;
    }
    if(id===4)kill(mother,'QA 설정');
   }
   if([1,5,6,8].includes(id)){
    const concubine=qaCreate('첩','여',43);qaUnion(s.p,concubine,'첩');
    child('동반 자녀','남',20,external,mother);
    make('입양 자녀','여',12,'legitimate',{father:external.fid,mother:mother.fid,adoptiveParent:s.p.fid});
    if(id===1||id===6){
     child('서자','남',22,s.p,concubine,'concubine');
     child('사생아','남',21,s.p,mother,'captive');
     child('서출 의붓자녀','여',16,external,mother,'concubine');
     child('사생아 의붓자녀','여',18,external,mother,'captive');
    }
    if(id===5){if(!divorcePartner(mother))throw Error('이혼 프리셋 구성 실패.')}
    if(id===6){
     const sibling=brothers(),inLaw=qaCreate('배우자 후보','여',24);
     qaUnion(eldest,inLaw,'배우자');qaHome(inLaw);child('손녀','여',3,eldest,inLaw);
     child('조카','남',17,sibling,null,'concubine');
     for(const status of ['legitimate','concubine','captive'])child('미성년 '+status,'여',9,s.p,mother,status);
    }
   }
   if(id===7){
    for(let i=0;i<3;i++){
     const adult=i===0?eldest:child('성인 자녀 '+i,'남',24+i,s.p,mother);
     const partner=qaCreate('자녀 배우자 '+i,'여',24+i);qaUnion(adult,partner,'배우자');qaHome(partner);
     child('손녀 '+i,'여',4,adult,partner);child('손자 '+i,'남',2,adult,partner);
    }
    GameData.changeCharacterState(s,qaCreate('시설 주민','남',28),'resident');
   }
  }
  render();
  qaSession.initial=qaSnapshot();qaSession.preset=qaPresets[id];qaSession.initialPreset=qaPresets[id];
  qaSelected=null;qaPartner=null;qaFilter='';qaGroup='전체';
 }catch(error){s=previous;render();throw error}
}
function qaInspect(n){
 const inheritance=chiefInheritanceBreakdown(s.p,n);
 const candidate=heirCandidates().find(c=>c.n.fid===n.fid);
 const rules=[['청혼','FAMILY-PROPOSAL',n],['첩','FAMILY-PROPOSAL',n,true],['이혼','FAMILY-DIVORCE',s.p,n],['입양','FAMILY-ADOPT',n],['시설','WORK-ASSIGN',n,n.job||'food']];
 return [
  n.name+' · '+n.fid+' · '+n.sex+' · '+lifeAge(n)+'세',
  (GameData.characterAlive(n)?'생존':'사망')+' · '+(kinLabel(s.p,n)||'관계 없음')+' · '+(birthStatusLabel(n)||'출생 신분 미상'),
  '친부·친모 '+[n.father,n.mother].map(id=>personByFid(id)?.name||'–').join(' / ')+' · 양부모 '+(personByFid(n.adoptiveParent)?.name||'–')+' · 의붓부모 '+[...stepParents(n)].map(id=>personByFid(id)?.name).join(', '),
  '혼인 '+relationshipEntriesFor(n).map(u=>(personByFid(u.a===n.fid?u.b:u.a)?.name||'?')+' '+u.kind+(u.active===false?' 종료':'')).join(', '),
  '가족 '+homeFamily().includes(n)+' · 가구 '+householdIds().has(n.fid)+' · 주민 '+residentWorker(n)+' · 독립 '+!!n.independent+' · 피랍 '+(n.abductionFaction||'–'),
  '원수 '+enemy(n)+' · 호감도 '+affinity(s.p,n)+' / '+affinity(n,s.p),
  ...rules.map(([label,id,...args])=>label+' '+id+' '+(ruleBlock(id,...args)||'허용')),
  '청혼·재혼 확률 '+proposalFinal(n)+'% · 계승 '+(ruleBlock('SUCCESSION-HEIR',candidate)||'허용'),
  '세습 '+inheritance.category+' · '+(inheritance.adult?'성인':'미성년')+' · 기본 '+inheritance.base+'% · 보정 '+inheritance.factor*100+'% · '+(inheritance.lineage||'별도 보정 없음')+' · 최종 '+(genderEligible(n,'titleInheritance')&&candidate?.cohabiting?chiefInheritanceChance(s.p,n):0)+'%'
 ].join('\n');
}
function qaAdvance(count){
 if(!Number.isInteger(count)||count<1||count>500)throw Error('1~500년을 입력하세요.');
 const year=s.year,gen=s.gen;
 for(let i=0;i<count;i++){
  if(s.dead||s.p.hp<=0||s.gen!==gen||!['home','property','foodArea'].includes(s.event.type)||s.pendingIncomingProposal)break;
  finish(()=>{},true);
 }
 return s.year-year;
}
const qaGroups={
 '전체':()=>true,'주인공':n=>n===s.p,'가족':n=>homeFamily().includes(n),'주민':n=>residentWorker(n),
 '이주민':n=>!!n.joinedByMigration,'노예':n=>!!n.enslaved,'포로':n=>!!n.captor||n===s.p&&!!s.playerCaptivity,
 '독립':n=>!!n.independent,'피랍':n=>!!n.abducted,'외부':n=>!householdIds().has(n.fid),
 '원수':n=>enemy(n),'사망':n=>n.alive===false,'역대 주인공':n=>s.ancestors.includes(n)
};
function openQA(){
 if(!DEV_EDITOR)return;
 const panel=gearModal('개발자 QA'),status=document.createElement('p');panel.classList.add('qaPanel');
 status.textContent=qaMessage;panel.append(status);
 const summary=document.createElement('p'),records=GameData.records(s),home=householdIds();
 summary.textContent=qaSession?['QA 테스트 세션',qaSession.preset,'전체 '+records.length,'가구 '+home.size,
  '가족 '+homeFamily().length,'주민 '+records.filter(residentWorker).length,
  '외부 '+records.filter(n=>GameData.characterAlive(n)&&!home.has(n.fid)&&!kinCategory(s.p,n)&&!familyRelationHere(n,home)&&!n.abducted).length,
  '원수 '+records.filter(enemy).length,'피랍 '+records.filter(n=>n.abducted&&GameData.characterAlive(n)).length].join(' · '):'정상 플레이';
 panel.append(summary);
 const menus=['테스트 세션','인물 관리','관계 편집','신분 및 소속','행동 강제 실행','통치권 및 교리','테스트 프리셋','내부 판정 검사기'];
 const select=(values,current,change)=>{
  const input=document.createElement('select');
  for(const [value,label] of values){const option=document.createElement('option');option.value=value;option.textContent=label;input.append(option)}
  input.value=current??'';input.onchange=()=>change(input.value);panel.append(input);return input;
 };
 select(menus.map(x=>[x,x]),qaMenu,v=>{qaMenu=v;openQA()});
 gearButton(panel,'기존 에디터',openEditor);
 const run=(label,fn)=>gearButton(panel,label,()=>{
  try{const result=fn();qaMessage=result||'적용했습니다.'}
  catch(error){qaMessage=error.message}
  if(qaSession&&label!=='테스트 종료')render();
  openQA();
 });
 if(qaMenu==='테스트 세션'){
  if(!qaSession){run('현재 상태 복제',()=>qaStart(true));run('새 테스트 게임',()=>qaStart(false))}
  else{
   run('빈 테스트 게임으로 초기화',()=>qaPreset(0));
   run('현재 프리셋 초기 상태 복원',()=>{qaRestore(qaSession.initial);qaSession.preset=qaSession.initialPreset;qaSelected=null;qaPartner=null});
   run('체크포인트 저장',()=>{qaSession.checkpoint=qaSnapshot();qaSession.checkpointPreset=qaSession.preset});
   run('체크포인트 불러오기',()=>{if(!qaSession.checkpoint)throw Error('체크포인트가 없습니다.');qaRestore(qaSession.checkpoint);qaSession.preset=qaSession.checkpointPreset;qaSelected=null;qaPartner=null});
   gearButton(panel,'테스트 종료',qaEnd);
  }
  return;
 }
 if(!qaSession){status.textContent='테스트 세션을 먼저 시작하세요.';return}
 if(qaMenu==='테스트 프리셋'){
  qaPresets.slice(1).forEach((label,i)=>run(label,()=>qaPreset(i+1)));return;
 }
 const people=GameData.records(s);
 const options=list=>[['','인물 선택'],...list.map(n=>[n.fid,`${n.name} · ${lifeAge(n)}세 · ${n.sex} · ${kinLabel(s.p,n)||'–'} · ${n.fid}`])];
 const search=document.createElement('input');search.placeholder='이름 또는 FID 검색';search.value=qaFilter;
 search.onchange=()=>{qaFilter=search.value;openQA()};panel.append(search);
 select(Object.keys(qaGroups).map(x=>[x,x]),qaGroup,v=>{qaGroup=v;openQA()});
 select(options(people.filter(n=>n.fid===qaSelected||qaGroups[qaGroup](n)&&(n.name.includes(qaFilter)||n.fid.includes(qaFilter)))),qaSelected,v=>{qaSelected=v;openQA()});
 if(['관계 편집','신분 및 소속','행동 강제 실행'].includes(qaMenu))select(options(people),qaPartner,v=>{qaPartner=v;openQA()});
 const a=personByFid(qaSelected),b=personByFid(qaPartner);
 if(qaMenu==='인물 관리'){
  run('인물 생성',()=>{
   const age=prompt('나이','25');if(age===null)return;
   const sex=prompt('성별: 남 또는 여','여');if(!['남','여'].includes(sex))return;
   const name=prompt('이름 (빈 칸이면 무작위)','');if(name===null)return;
   qaSelected=qaCreate(name,sex,Number(age)).fid;
  });
  if(!a)return;
  for(const [label,key] of [['이름','name'],['나이','age'],['힘','power'],['화술','speech'],['지략','cunning'],['외모','beauty'],['운','luck'],['체력','hp'],['명성','fame'],['출생 신분','birthStatus']])run(label+' 변경',()=>{
   const value=prompt(label+(key==='birthStatus'?' (legitimate / concubine / captive)':''),a[key]??'');if(value===null)return;
   if(key==='name'){if(value.trim())a.name=value.trim();return}
   if(key==='birthStatus'){if(['legitimate','concubine','captive'].includes(value))a.birthStatus=value;return}
   const number=Number(value);if(!Number.isInteger(number)||number<0)throw Error('0 이상의 정수를 입력하세요.');
   if(key==='age'){const before=a.age,born=a.born;a.age=number;a.born=s.year-number;try{qaParents(a,{});for(const n of people)if(parentIds(n).includes(a.fid))qaParents(n,{})}catch(error){a.age=before;a.born=born;throw error}}
   else if(statKeys.includes(key)){if(number>basicStatCap())throw Error('능력치 상한을 넘었습니다.');a.base??={};a.base[key]=number;a[key]=number}
   else if(key==='hp'&&number===0)kill(a,'QA 설정');
   else if(key==='fame'&&a===s.p)s.fame=number;else a[key]=number;
  });
  run('폐경 전환',()=>{a.menopause=!a.menopause});
  run('양방향 호감도 설정',()=>{const from=prompt('주인공 → 대상','50'),to=prompt('대상 → 주인공','50');if(from!==null&&to!==null){setAffinity(s.p,a,Number(from));setAffinity(a,s.p,Number(to))}});
 }else if(qaMenu==='관계 편집'&&a&&b){
  for(const [label,key] of [['친부 설정','father'],['친모 설정','mother'],['양부모 설정','adoptiveParent']])run(label,()=>qaParents(a,{[key]:b.fid}));
  run('입양 해제',()=>qaParents(a,{adoptiveParent:null}));
  run('정식 혼인 구성',()=>qaUnion(a,b,'배우자'));
  run('첩 관계 구성',()=>qaUnion(a,b,'첩'));
  run('혼인 관계 해소',()=>{
   const u=s.familyUnions?.find(u=>u.active!==false&&[u.a,u.b].includes(a.fid)&&[u.a,u.b].includes(b.fid));
   if(!u)throw Error('활성 혼인이 없습니다.');
   u.active=false;u.endedYear=s.year;u.endedReason='divorce';
   if([a,b].includes(s.p)){const n=a===s.p?b:a;s.partners=s.partners.filter(p=>p!==n);if(s.spouse===n)s.spouse=null}
  });
 }else if(qaMenu==='신분 및 소속'&&a){
  run('가족 편입',()=>qaHome(a));
  for(const [label,action,value] of [['주민','resident'],['노예','settleCaptive',true],['해방','release',true],['독립','independent'],['귀환','returnChild']])run(label,()=>{if(!GameData.changeCharacterState(s,a,action,value))throw Error('상태 전이가 차단됐습니다.')});
  run('원수 지정',()=>{restoreHostility(a);if(!s.enemies.includes(a.id))s.enemies.push(a.id)});
  run('원수 해제',()=>{s.forgivenEnemies??={};(s.forgivenEnemies[s.p.fid]??={})[a.fid]=true});
  if(b)run('선택한 습격자에게 피랍',()=>{
   const faction='raider:'+b.fid;if(!GameData.changeCharacterState(s,a,'abduct',faction))throw Error('피랍 불가');
   s.warFactions??={};s.warFactions[faction]={id:faction,label:b.name,raiderFid:b.fid};a.abductionCaptorFid=b.fid;a.abductionSince=s.year;
  });
 }else if(qaMenu==='행동 강제 실행'){
  for(const number of [1,5,10])run(number+'년 진행',()=>qaAdvance(number)+'년 진행했습니다.');
  run('연수 지정',()=>{const value=prompt('진행 연수','1');if(value!==null)return qaAdvance(Number(value))+'년 진행했습니다.'});
  if(a){
   const act=(label,id,args,fn)=>run(label,()=>{const reason=ruleBlock(id,...args);if(reason)throw Error(id+' '+reason);fn()});
   for(const [label,mode] of [['청혼 · 정상','normal'],['청혼 · 성공 강제','success'],['청혼 · 실패 강제','failure']])act(label,'FAMILY-PROPOSAL',[a],()=>encounterProposal(a,false,mode));
   act('입양','FAMILY-ADOPT',[a],()=>adoptPerson(a));
   if(b)run('노예 강탈 상황 설정',()=>{if(!enslavedRaidCapture(a,b))throw Error('거주 중인 노예와 습격자를 선택하세요.');if(!enemy(b))s.enemies.push(b.id)});
   act('복수','SOCIAL-REVENGE',[a],()=>startRevenge(a));
   act('복수 승리 결과','SOCIAL-REVENGE',[a],()=>{if(startRevenge(a))finish(()=>resolveRaidVictory(a,raidActor()))});
   run('공통 포로 메뉴 열기',()=>{if(!peopleActionContext()||!captureRaider(a))throw Error('생포 상황을 설정할 수 없습니다.')});
   act('이혼','FAMILY-DIVORCE',[s.p,a],()=>divorcePartner(a));
   run('사망 처리',()=>{if(a===s.p){a.hp=0;markPlayerFatal('QA 사망');succession()}else kill(a,'QA 사망')});
   run('계승',()=>{const c=heirCandidates().find(row=>row.n===a),reason=ruleBlock('SUCCESSION-HEIR',c);if(reason)throw Error(reason);chooseHeir(a.fid)});
   if(a.abductionFaction){run('탈환 전쟁',()=>startWar(s.warFactions[a.abductionFaction]));run('귀환 처리',()=>rescueFamily(a.abductionFaction))}
   if(b)act('출산','FAMILY-BIRTH',[a,b],()=>finish(()=>{for(const n of makeLifeChildren(a,b,!a.concubine&&!b.concubine))qaHome(n)},true));
  }
 }else if(qaMenu==='통치권 및 교리'){
  for(const [label,chief,high] of [['부족민',false,false],['족장',true,false],['대족장',true,true]])run(label,()=>{s.chief=chief;s.highChief=high;s.king=false;s.emperor=false;s.titleLineageFid=chief?s.p.fid:null});
  for(const key of ['gender','marriage','military'])run(key+' 교리',()=>{const value=prompt('기존 교리 선택값',doctrineValue(key)||'');if(value!==null){s.customs??={};s.customs[key]=value}});
 }else if(qaMenu==='내부 판정 검사기'&&a){
  const output=document.createElement('pre');output.style.whiteSpace='pre-wrap';output.textContent=qaInspect(a);panel.append(output);
 }
}
