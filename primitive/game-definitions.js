/* Shared static definitions; excluded from save data. */
const maleNames=["아루","카이","나루","타르","오르","이란","바루","카론","라칸","토르","우칸","아칸","바칸","로칸","타칸","루칸","마칸","하룬","가룬","다룬","사룬","아론","바론","카룬","타론","로안","카안","라온","마론","나칸","우르","아르","바르","카르","라르","타르크","오란","우란","가란","다란","마란","사란","하란","쿠란","테란","로탄","카탄","바탄","아탄","루탄","마탄","우탄","가탄","세탄","하탄","오탄","나탄","라탄","쿠르","가르","다르","마르","사르","하르","투르","루르","코르","모르","노르","아툰","바툰","카툰","라툰","우툰","타룬","아몬","카몬","라몬","바몬","타몬","루몬","오몬","하몬","나몬","가몬","다몬","사몬"], femaleNames=["미라","세나","루아","라나","키라","아라","나라","사라","타라","우라","오라","마라","하라","리나","미나","티나","시나","카나","아나","유나","루나","모나","소나","하나","레나","리아","미아","니아","티아","시아","키아","아야","나야","라야","마야","사야","타야","우야","카야","하야","아미","나미","라미","타미","카미","루미","세라","네라","테라","메라","베라","케라","에라","아리","나리","라리","마리","사리","타리","유리","카리","하리","루리","이리","아린","나린","라린","마린","사린","타린","카린","하린","루린","아샤","나샤","라샤","마샤","타샤","카샤","루샤","아엘","라엘","미엘","세엘","나엘"], names=[...maleNames,...femaleNames], biomes=['초원','밀림','사막','해안','설원'], traits=['정직함','탐욕','용맹','신중함','친절함','야심'];
const artifacts=[{key:'red',name:'붉은 보석',stat:'power',bonus:3,effect:'힘 +3',color:'#e65a42'},{key:'blue',name:'푸른 보석',stat:'cunning',bonus:3,effect:'지략 +3',color:'#54aaff'},{key:'green',name:'녹색 보석',stat:'beauty',bonus:3,effect:'외모 +3',color:'#70d477'},{key:'slab',name:'신의 돌판',stat:'speech',bonus:3,effect:'화술 +3 · 명성 획득 2배',color:'#777b88'},{key:'bottle',name:'투명한 보석 그릇',stat:'luck',bonus:20,effect:'운 +20 · 교역 수익 50% 증가',color:'#9ee5df'}];
const facilityJobByKind={'창고':'warehouse','밭':'farm','가축우리':'livestock','작업장':'workshop','경비초소':'guard'};
const facilityKindByJob=Object.fromEntries(Object.entries(facilityJobByKind).map(([kind,job])=>[job,kind]));
const facilityTypes=['창고','밭','가축우리','작업장','경비초소'];
const animals={닭:{capacity:3,rate:1.5},돼지:{capacity:2,rate:2},소:{capacity:1,rate:5}};
const statKeys=["power","speech","cunning","beauty"];
const eras=['원시시대','고대시대','중세시대','근세시대','근대시대','현대시대'];
const cultures=[{id:'egypt',name:'이집트',biome:'사막'},{id:'greece',name:'그리스',biome:'해안'},{id:'maya',name:'마야',biome:'밀림'},{id:'china',name:'중국',biome:'초원'},{id:'norse',name:'바이킹',biome:'설원'}];
const lifeKeys=['longLife','fertile'],lifeNames={longLife:'장수',fertile:'다산',everYoung:'불로장생',immortal:'불멸'};
const longevityFood={밀림:'암리타',사막:'생명의 풀',초원:'불로초',해안:'암브로시아',설원:'황금 사과'};
const regionalCrop={밀림:'옥수수',사막:'밀',초원:'조',해안:'보리',설원:'호밀'};
const cropUnlocks={'원시시대':Object.values(regionalCrop),'고대시대':['벼']};
const gearSlots=['hand','body','decor'],gearSlotLabels={hand:'손',body:'몸',decor:'장식'},gearRanks=['일반','황금','무지개'],hideKinds=['곰','늑대','사자','호랑이','악어','멧돼지'];
const equipmentDefs={
 axeStone:{name:'돌도끼',material:'돌',slot:'hand',direct:true,combat:[5,10,20]},
 spearStone:{name:'돌창',material:'돌',slot:'hand',direct:true,combat:[5,10,20],hunt:[5,10,20]},
 axeOre:{name:'광석 도끼',material:'광석',slot:'hand',combat:[8,15,25]},
 spearOre:{name:'광석 창',material:'광석',slot:'hand',combat:[8,15,25],hunt:[8,15,25]},
 boneArmor:{name:'뼈 갑옷',material:'뼈 장식',slot:'body',armor:[10,20,35]},
 boneNecklace:{name:'뼈 목걸이',material:'뼈 장식',slot:'decor',persuade:[3,6,10]},
 shellNecklace:{name:'조개 목걸이',material:'조개',slot:'decor',persuade:[5,10,15]},
 hideCape:{name:'가죽 망토',material:'맹수 가죽',slot:'decor',persuade:[5,10,15]}
};

// Percentages use 0–100, except probability multipliers explicitly named rate.
const materialKinds=['돌','조개','뼈 장식','광석'];
const itemRankPriority={'일반':1,'황금':2,'무지개':3,'유물':4};
const defaultGameSettings={
 history:{logLimit:100},
 warChance:{min:5,max:95},
 shortage:{damage:12},
 workerMaterials:{kinds:['돌','조개','광석'],ranks:['일반','일반','일반','황금','무지개']},
 chiefLoss:{motherPerBeauty:8,motherMaxPercent:85},
 creation:{playerHp:100,npcHp:30,npcAge:[18,35],luck:[0,100],femaleByEvent:{raid:10,chief:10,rival:30,trade:40,rescue:60},femaleDefault:50},
 luck:{neutral:50,lowFactor:.5,neutralFactor:1,combatPoints:5,socialPoints:10,gatherPoints:15,otherPoints:5},
 aging:{olderAge:56,elderAge:80,damageAge:56,damage:[3,12],longLifeAge:100,fertileBirthCount:10,longLifeReduction:.5,youthReduction:.5,traitInheritancePercent:70,twinPercent:20,longevityFoodRate:.05,rejuvenationAfterAge:60,npcHeal:5},
 gifts:{preferences:[[95,5,0],[90,9,1],[85,13,2],[80,17,3],[75,21,4],[70,25,5],[60,32,8],[50,38,12],[40,43,17],[30,45,25]]},
 support:{father:{raid:20,war:30}},
 explorationEvents:{regular:['gather','hunt','animal','meeting','meeting','trade','market','chief','ruin','rescue','danger','rival'],positive:['gather','trade','market','ruin'],negative:['danger','rival'],luckShiftPercent:20},
 society:{joinPercent:5,residentAffinity:3,releaseSettlingPercent:45,releasedAffinityFloor:70},
 encounters:{rareRollBelow:35,editorEnemyPercent:50,returningRaiderPercent:40},
 duel:{base:50,power:7,cunning:3,min:5,max:95},
 dispute:{legitimacy:25,fame:3,attributeBase:20,attribute:7},
 rewards:{skullRate:.1,materialRainbowPercent:5,materialGoldCumulativePercent:20},
 nearby:{foodPercent:25,luckBonus:15,food:[1,3]},
 migration:{itemLoss:[1,3],residentLoss:[1,3],foodLoss:[20,40],wealthLoss:[10,30],animalLoss:[20,40]},
 crime:{murderBase:30,cunning:6,evil:5,witnessRollBelow:35,witnessGrudge:5,failedGrudge:4,failedDamage:25},
 religion:{tenetSlots:3},
 election:{base:20,power:7,speech:7,cunning:7,fameFactor:2,fame:5,powerDamage:25,deceitGrudge:3,shellPercent:85,food:8,foodPercent:75},
 ruin:{base:45,cunning:5,rarePercent:25,damage:20},
 beast:{bearRate:.25,fightBase:25,power:7,food:5,fame:1,fightDamage:35,escapeBase:45,cunning:5,escapeDamage:15},
 proposalBalance:{base:15,beauty:3,fame:3,speech:2,affection:4,difference:7,cap:75,gold:15,rainbow:25},
 socialBalance:{friend:15,help:10,gift:{일반:10,황금:20,무지개:35},incomingMin:15,incomingFactor:.2,rejectLoss:20,rejectFactor:.5,annualBirth:15,fertileBirth:25},
 craft:{ranks:{일반:[45,5],황금:[15,5],무지개:[3,3]},slaveMultiplier:.8,materialLossPercent:30},
 war:{warningYears:[1,2],sizeMin:5,sizeMax:20,extraEnemies:3,winDamage:[0,18],lossDamage:[0,42],enemyWinDamage:[0,45],enemyLossDamage:[0,18],playerWinDamage:[5,20],playerLossDamage:[5,65],winFame:5,lossWealth:5},
 raidAction:{returningExplorationPercent:45,returningVillagePercent:70,tributePercent:[10,30],capturePercent:40,winFame:2,lootPercent:15,slaveLootPercent:10,killPercent:8,base:20,powerFactor:3,enemyPivot:5,enemyFactor:5,supportPowerFactor:1.5,supportGearFactor:.5,supportLuckFactor:5,supportWinDamage:[5,18],supportLossDamage:[5,35],dogWinDamage:[0,18],dogLossDamage:[0,42],winCounter:3,lossCounter:1},
 captiveTurn:{escapeDamage:[15,35],workHeal:[1,4],workEscapeBonus:2,birthInterval:2},
 rest:{food:4,heal:20,olderAge:56,elderAge:80,olderMultiplier:.8,elderMultiplier:.6},
 facilities:{workersPerBuilding:1},
 dogs:{max:3,hp:30,heal:5,life:[10,30],tameFood:1,tameDamage:[26,30]},
 encounter:{talkBase:35,talkSpeech:6,talkFame:2,migrateBase:25,migrateSpeech:5,migrateFame:2,rescueFood:3,rescueFame:4,tradeFood:3,tradeWealth:4,tradeArtifactWealth:6,rarePrice:5},
 animal:{captureBase:40,capturePower:4,captureCunning:3,huntBase:45,huntPower:4,huntCunning:2,huntFood:{닭:2,돼지:5,소:10},fallbackFood:3},
 gather:{food:[3,8],seedPercent:5},
 hunt:{base:35,powerFactor:6,food:[6,12],wealth:2,fame:1,damage:18},
 life:{adultAge:18,growthAge:null,explorationAge:12,menopauseAge:56,menopauseBase:20,menopausePerYear:2,
  deathAgeBands:[56,66,80,100,110,120],deathRates:[[0,2,10,25,50,75,95],[0,0,2,5,10,25,50],[0,0,0,1,3,10,25]],lateDeathAge:130,maxMortalAge:200,lateDeathPercent:99},
 stats:{minimum:1,fallback:5,inherit:{high:9,tieDrop:10,tieRise:30,maxDrop:8,highDrop:15,dropCap:70,dropBase:30,step:5,lowerRise:5,higherDrop:5,riseCap:75,riseBase:30,highBoost:10,fertileBoost:10},weights:[2,4,8,14,23,23,17,7,1.9,.1]},
 captive:{escapeBase:15,cunningFactor:5,powerFactor:2,escapeMin:5,escapeMax:85,bondPercent:15,birthPercent:15,bondEscapeBonus:5,birthEscapeBonus:10},
 title:{divorceAffinityLoss:30,lineageFactor:{legitimate:1,concubine:.85,captive:.7},divorceAffinityLoss:30,lineageFactor:{legitimate:1,concubine:.85,captive:.7},chiefInheritance:{descendant:[15,65],concubine:[12,55],captive:[9,45],adopted:[8,40],stepLegitimate:[6,30],stepConcubine:[5,25],stepCaptive:[4,20],stepSibling:[2,15],concubine:[12,55],captive:[9,45],adopted:[8,40],stepLegitimate:[6,30],stepConcubine:[5,25],stepCaptive:[4,20],stepSibling:[2,15],sibling:[10,50],halfSibling:[8,40],nephew:[5,35],collateral:[3,25],inLaw:[0,0]}},
 relation:{departureRollMax:200,departureBase:100,familyDeparturePercent:50},
 military:{raid:{spouseBeautyFactor:1,base:7,grudge:3,wealth:.7,item:7,chief:10,min:7,max:75,recoveryDelay:1,recoverySpan:4},abductionBase:30,abductionPerBeauty:7,raidDogBonus:5,raidWinDamage:[10,30],raidLossBase:10,raidLossPerPower:4,raidLossExtra:[0,4]},
 economy:{initialFood:12,initialWealth:3,personFood:1,dogFood:1,farmMultiplier:3,buildCost:4,workFood:[1,3],materialWealth:[1,2],materialWealthPercent:20,slaveFailurePercent:25},
 exploration:{earlyYears:10,earlyThresholds:[40,70,95],returningNpcRollBelow:30,artifactRate:.025}
};
function validateGameSettings(settings=defaultGameSettings){
 const {life,stats,captive,title,relation,military,economy,exploration}=settings;
 if(!Number.isInteger(stats.minimum)||stats.minimum<1||!Number.isFinite(stats.fallback)||stats.fallback<stats.minimum||!Number.isFinite(settings.shortage.damage)||settings.shortage.damage<0||!settings.workerMaterials.kinds.every(k=>materialKinds.includes(k))||!settings.workerMaterials.ranks.every(k=>gearRanks.includes(k)))throw Error('Invalid stat or worker settings');
 if(!Number.isFinite(settings.warChance.min)||!Number.isFinite(settings.warChance.max)||settings.warChance.min<0||settings.warChance.max>100||settings.warChance.min>settings.warChance.max)throw Error('Invalid war chance');
 const percent=v=>Number.isFinite(v)&&v>=0&&v<=100;
 const positive=v=>Number.isInteger(v)&&v>0;
 const range=v=>Array.isArray(v)&&v.length===2&&v.every(x=>Number.isInteger(x)&&x>=0)&&v[0]<=v[1];
 if(!positive(life.adultAge)||life.growthAge!==null&&!positive(life.growthAge)||!positive(life.explorationAge)||
    !positive(life.menopauseAge)||!percent(life.menopauseBase)||!percent(life.menopausePerYear)||
    !life.deathAgeBands.every((v,i,a)=>positive(v)&&(!i||v>a[i-1]))||
    !positive(life.lateDeathAge)||life.lateDeathAge<=life.deathAgeBands.at(-1)||!positive(life.maxMortalAge)||life.maxMortalAge<=life.lateDeathAge||
    !percent(life.lateDeathPercent)||life.deathRates.length!==3||!life.deathRates.every(row=>row.length===life.deathAgeBands.length+1&&row.every(percent)))throw Error('Invalid life settings');
 if(stats.weights.length!==10||!stats.weights.every(percent)||Math.abs(stats.weights.reduce((a,b)=>a+b,0)-100)>1e-8)throw Error('Invalid stat weights');
 if(!Object.values(captive).every(percent)||captive.escapeMin>captive.escapeMax||!Object.values(stats.inherit).every(percent)||!Object.values(military.raid).every(percent)||military.raid.min>military.raid.max||!positive(military.raid.recoverySpan)||!['descendant','sibling','halfSibling','nephew','collateral','inLaw'].every(k=>range(title.chiefInheritance[k])&&title.chiefInheritance[k].every(percent)))throw Error('Invalid event probabilities');
 if(!positive(relation.departureRollMax)||!percent(relation.departureBase)||!percent(relation.familyDeparturePercent)||!range(military.raidWinDamage)||!range(military.raidLossExtra)||
    ![military.abductionBase,military.abductionPerBeauty,military.raidDogBonus].every(percent)||
    ![military.raidLossBase,military.raidLossPerPower].every(x=>Number.isInteger(x)&&x>=0))throw Error('Invalid relation or military settings');
 if(!range(economy.workFood)||!range(economy.materialWealth)||!percent(economy.materialWealthPercent)||!percent(economy.slaveFailurePercent)||!['initialFood','initialWealth','personFood','dogFood','farmMultiplier','buildCost'].every(k=>Number.isInteger(economy[k])&&economy[k]>=0)||
    !positive(exploration.earlyYears)||exploration.earlyThresholds.length!==3||!exploration.earlyThresholds.every((v,i,a)=>percent(v)&&(!i||v>a[i-1]))||
    !percent(exploration.returningNpcRollBelow)||!Number.isFinite(exploration.artifactRate)||exploration.artifactRate<0||exploration.artifactRate>1)throw Error('Invalid economy or exploration settings');
 const {craft,war,raidAction,captiveTurn,rest,facilities,dogs}=settings;
 if(!positive(facilities.workersPerBuilding)||!positive(dogs.max)||!positive(dogs.hp)||!range(dogs.life)||!range(dogs.tameDamage)||
    !range(war.warningYears)||!positive(war.sizeMin)||!positive(war.sizeMax)||war.sizeMin>war.sizeMax||
    ![war.winDamage,war.lossDamage,war.enemyWinDamage,war.enemyLossDamage,war.playerWinDamage,war.playerLossDamage,
      raidAction.supportWinDamage,raidAction.supportLossDamage,raidAction.dogWinDamage,raidAction.dogLossDamage,
      captiveTurn.escapeDamage,captiveTurn.workHeal].every(range)||
    !percent(craft.materialLossPercent)||!(craft.slaveMultiplier>=0&&craft.slaveMultiplier<=1)||
    ![raidAction.capturePercent,raidAction.lootPercent,raidAction.slaveLootPercent,raidAction.killPercent].every(percent)||
    !range(raidAction.tributePercent)||!raidAction.tributePercent.every(percent)||!positive(captiveTurn.birthInterval)||!positive(rest.olderAge)||!positive(rest.elderAge)||rest.olderAge>rest.elderAge)throw Error('Invalid action settings');
 const {creation,aging,gifts,support,nearby,rewards,migration,society,encounters,religion,explorationEvents}=settings;
 const rate=v=>Number.isFinite(v)&&v>=0&&v<=1;
 if(!positive(creation.playerHp)||!positive(creation.npcHp)||!range(creation.npcAge)||!range(creation.luck)||
   !percent(creation.femaleDefault)||!Object.values(creation.femaleByEvent).every(percent))throw Error('Invalid creation settings');
 if(!range(aging.damage)||!positive(aging.damageAge)||!positive(aging.olderAge)||!positive(aging.elderAge)||aging.olderAge>=aging.elderAge||
   !positive(aging.longLifeAge)||!positive(aging.fertileBirthCount)||!positive(aging.rejuvenationAfterAge)||
   ![aging.longLifeReduction,aging.youthReduction,aging.longevityFoodRate].every(rate)||
   ![aging.traitInheritancePercent,aging.twinPercent].every(percent))throw Error('Invalid aging settings');
 if(gifts.preferences.length!==stats.weights.length||!gifts.preferences.every(row=>row.length===3&&row.every(percent)&&row.reduce((a,b)=>a+b,0)===100)||
   !Object.values(support.father).every(percent)||!Object.values(society).every(percent)||!Object.values(encounters).every(percent)||
   !range(nearby.food)||!percent(nearby.foodPercent)||!percent(nearby.luckBonus)||
   !rate(rewards.skullRate)||!percent(rewards.materialRainbowPercent)||!percent(rewards.materialGoldCumulativePercent)||
   rewards.materialRainbowPercent>rewards.materialGoldCumulativePercent||!Object.values(migration).every(range)||!positive(religion.tenetSlots))throw Error('Invalid reward or social settings');
 const eventIds=new Set(['gather','hunt','animal','meeting','trade','market','chief','ruin','rescue','danger','rival']);
 if(!percent(explorationEvents.luckShiftPercent)||!['regular','positive','negative'].every(k=>Array.isArray(explorationEvents[k])&&explorationEvents[k].length&&explorationEvents[k].every(id=>eventIds.has(id))))throw Error('Invalid exploration event reference');
 return true;
}
validateGameSettings();
function isAdultAge(age){return age>=gameSettings.life.adultAge}

// Overrides are memory-only. Ancestor entries are resolved independently.
const gameSettingOverrides={era:Object.create(null),doctrine:Object.create(null)};
const overrideKeys=new Set();
function settingAt(root,path){return path.reduce((value,key)=>Object.hasOwn(value??{},key)?value[key]:undefined,root)}
function activeSetting(id,base,era,doctrines){
 if(!overrideKeys.has(id))return base;
 let value=gameSettingOverrides.era[era]?.[id]??base;
 for(const [doctrine,choices] of Object.entries(gameSettingOverrides.doctrine)){
  const choice=doctrines?doctrines[doctrine]:doctrineValue(doctrine);
  value=choices[choice]?.[id]??value;
 }
 return value;
}
const settingViews=new WeakMap();
function settingView(section,path=[]){
 if(settingViews.has(section))return settingViews.get(section);
 const ids=new Map();
 const view=new Proxy(section,{
  get(target,key){
   const base=target[key];
   if(typeof key!=='string'||!Object.hasOwn(target,key))return base;
   if(base&&typeof base==='object'&&!Array.isArray(base))return settingViews.get(base)??settingView(base,[...path,key]);
   if(!overrideKeys.size)return base;
   if(!ids.has(key))ids.set(key,[...path,key].join('.'));
   const id=ids.get(key);
   return overrideKeys.has(id)?activeSetting(id,base,s?.era):base;
  }
 });
 settingViews.set(section,view);return view;
}
const gameSettings=settingView(defaultGameSettings);
function resolveGameSetting(section,key,era,doctrines={},editorValue){
 return editorValue??activeSetting(section+'.'+key,defaultGameSettings[section][key],era,doctrines);
}
function validateOverrideShape(value,base,id){
 if(Array.isArray(base)){
  if(!Array.isArray(value)||!value.length||((typeof base[0]!=='string')&&value.length!==base.length))throw Error('Invalid setting override value');
  for(let i=0;i<value.length;i++)validateOverrideShape(value[i],base[i]??base[0],id);
 }else if(base===null){
  if(value!==null&&!(Number.isInteger(value)&&value>0))throw Error('Invalid setting override value');
 }else if(typeof base==='number'){
  const percentage=/Percent$/.test(id)||id.startsWith('support.father.');
  if(!Number.isFinite(value)||value<0||percentage&&value>100||/Rate$/.test(id)&&value>1)throw Error('Invalid setting override value');
 }else if(typeof base==='string'){
  if(typeof value!=='string')throw Error('Invalid setting override value');
 }else throw Error('Invalid setting override reference');
}
function setGameSettingOverride(scope,selector,id,value,choice){
 const path=id.split('.'),base=settingAt(defaultGameSettings,path);
 const rule=scope==='doctrine'?customRules.find(r=>r.key===selector):null;
 if(path.length<2||path.some((_,i)=>Array.isArray(settingAt(defaultGameSettings,path.slice(0,i))))||base===undefined||!(scope==='era'?eras.includes(selector):rule?.options.includes(choice)))throw Error('Invalid setting override reference');
 if(value!==null){
  validateOverrideShape(value,base,id);
  if(scope==='doctrine'&&(id.startsWith('captive.')||id.startsWith('captiveTurn.')))throw Error('Invalid setting override reference');
  if(scope==='doctrine'&&Object.entries(gameSettingOverrides.doctrine).some(([key,choices])=>key!==selector&&Object.values(choices).some(values=>Object.hasOwn(values,id))))throw Error('Conflicting doctrine override');
  const copy=JSON.parse(JSON.stringify(defaultGameSettings));
  settingAt(copy,path.slice(0,-1))[path.at(-1)]=value;
  try{validateGameSettings(copy)}catch(error){throw Error('Invalid setting override value: '+error.message)}
 }
 const values=scope==='era'?(gameSettingOverrides.era[selector]??=Object.create(null)):
  ((gameSettingOverrides.doctrine[selector]??=Object.create(null))[choice]??=Object.create(null));
 if(value===null)delete values[id];else values[id]=Array.isArray(value)?JSON.parse(JSON.stringify(value)):value;
 if(value!==null)overrideKeys.add(id);
 else if(!Object.values(gameSettingOverrides.era).some(v=>Object.hasOwn(v,id))&&
  !Object.values(gameSettingOverrides.doctrine).some(c=>Object.values(c).some(v=>Object.hasOwn(v,id))))overrideKeys.delete(id);
}
