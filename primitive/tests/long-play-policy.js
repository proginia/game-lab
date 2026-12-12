/* Loaded only by long-play.js in an isolated test page. */
globalThis.longPlay = (() => {
  const actions = {}, events = {}, samples = {action: [], save: [], load: [], inspect: []};
  const findings = [], findingKeys = new Set();
  let firstFinding = null;
  let previousIds = new Set();
  const exactCheckpoints = new Map();
  const timings = {};
  function instrument(name, fn) {
    timings[name]=[];
    return function(...args) {
      const start=performance.now(), year=s.year;
      try { return fn.apply(this,args); }
      finally { timings[name].push({year,ms:performance.now()-start}); }
    };
  }
  tick=instrument('annual',tick);
  advanceLife=instrument('advanceLife',advanceLife);
  const originalSave=GameStore.save;
  const periodic=!!globalThis.longPlayPeriodic;
  // The accelerated profile saves through GameStore at validation points.
  // Scene and canvas work at each checkpoint remains measurable.
  const presentation={draw,refreshLog,renderStats};
  if(periodic){
    save=()=>{};
    draw=()=>{};
    refreshLog=()=>{};
    renderStats=()=>{};
  }
  function measureRender(){
    if(!periodic)return render();
    const paused={draw,refreshLog,renderStats};
    ({draw,refreshLog,renderStats}=presentation);
    try{return render();}
    finally{({draw,refreshLog,renderStats}=paused);}
  }
  let autoWrites=0;
  GameStore.save=(...args)=>{autoWrites++; return originalSave(...args);};
  let saves = 0, loads = 0, heirs = 0, titles = 0, lastCraftYear = -1, priorHeir = null;
  const wasControlled=n=>s.ancestors.some(a=>a.fid===n.fid)||(s.controlledPeriods||[]).some(p=>p.fid===n.fid);
  const candidates=policy=>heirCandidates().filter(c=>!c.pending&&(!policy.avoidRepeat||!wasControlled(c.n)));
  const count = (table, key) => { table[key] = (table[key] || 0) + 1; };
  const click = (...patterns) => {
    const buttons = [...document.querySelectorAll('#choices button')];
    for (const pattern of patterns) {
      const button = buttons.find(b => !b.disabled && pattern.test(b.textContent.trim()));
      if (button) {
        count(actions, String(pattern));
        button.click();
        return true;
      }
    }
    return false;
  };
  function moveArea(area) {
    for (let i=0; i<3 && s.event.type!==area; i++) {
      home(area==='property' || area==='foodArea' && s.event.type==='home');
      if (!travel) break;
      advanceTravel(travel.start+151);
      advanceTravel(travel.start+151);
    }
    return s.event.type===area;
  }
  function step(policy) {
    cancelResultCards();
    const e = s.event.type;
    count(events, e);
    if (e === 'heir') {
      const selectable=candidates(policy);
      const heir = (selectable.length?selectable:heirCandidates().filter(c=>!c.pending)).sort((a, b) =>
        Number(b.direct) - Number(a.direct) ||
        (policy.lineage ? Math.abs(lifeAge(a.n)-20)-Math.abs(lifeAge(b.n)-20) : lifeAge(b.n)-lifeAge(a.n)))[0];
      if (!heir) throw Error('계승 화면에 선택 가능 후보 없음');
      priorHeir=wasControlled(heir.n)?{from:s.p.fid,to:heir.n.fid,relation:heir.relation}:null;
      return requestHeir(heir.n.fid);
    }
    if (e === 'titleSuccession') return resolveInheritedTitle(true);
    if (e === 'enslavedPlayer') return captiveTurn(true);
    if (e === 'war') return resolveWar();
    if (e === 'raid') return policy.fight
      ? click(/^맞서 싸운다/, /을 내주고 목숨/)
      : click(/을 내주고 목숨/, /^맞서 싸운다/);
    if (e === 'property' || e === 'foodArea') return moveArea('home');
    if (e === 'home') {
      if (s.p.age < gameSettings.life.adultAge && s.p.age >= gameSettings.life.explorationAge && s.p.hp > 75 && s.food > 18 && s.year % 3 === 0)
        return click(/^집 주변 탐색/);
      if (s.p.age < gameSettings.life.explorationAge) return click(/^집 주변 탐색/);
      if(policy.longevity && s.p.traits?.immortal && s.year % 12!==0)
        return click(/^휴식 및 식량 확보/);
      const eligible=()=>candidates(policy);
      const hasHomeChild=s.kids.some(homeAlive);
      if(policy.lineage && !hasHomeChild && s.p.age>=32 && s.chief) {
        const adoptable=s.people.filter(canAdopt).sort((a,b)=>Math.abs(lifeAge(a)-18)-Math.abs(lifeAge(b)-18))[0];
        if(adoptable&&adoptPerson(adoptable)){count(actions,'입양');return true;}
      }
      if (s.p.age >= 39 && eligible().some(c => (c.direct || policy.lineage&&s.p.age>=54&&!hasHomeChild) && lifeAge(c.n) >= gameSettings.life.adultAge)) {
        openHomeSuccession();
        return click(/^다음 세대에게 계승/);
      }
      if (policy.economy && canDeclareHighChief()) {
        openHomeDevelopment();
        if(click(/^대족장 선언$/))return true;
      }
      if (policy.economy && canSetCustoms() && !(s.doctrineChanges||[]).length) {
        const rules=customRules.filter(r=>['marriage','kinship','bastardry'].includes(r.key));
        for(const rule of rules) {
          const value=rule.options.find(v=>v!==doctrineValue(rule.key)&&doctrineEditable(rule.key,v));
          if(value&&setCustom(rule.key,value))count(actions,'교리 제정 '+rule.key);
        }
        render();
      }
      if (policy.village && s.chief && s.wealth>=gameSettings.economy.buildCost) {
        const plan=[['밭','foodArea'],...(policy.economy?[['가축우리','foodArea']]:[]),['작업장','property'],['경비초소','property'],['창고','property']];
        const next=plan.find(([kind])=>!buildingCount(kind) && (kind!=='밭'||s.seeds.length));
        if(next && !facilityBuildReason(next[0]) && moveArea(next[1])) {
          openBuildChoices(next[1]);
          if(click(new RegExp('^'+next[0]+' 건설')))return true;
        }
      }
      if (policy.village && s.chief && buildingCount('밭') && !facilityWorkers('farm').length) {
        const worker=s.people.find(n=>residentWorker(n)&&canSwapJob(n,'farm'));
        if(worker&&assignFacilityJob(worker,'farm')) {count(actions,'밭 작업 배치');render();return true;}
      }
      if (policy.economy && s.chief) {
        for(const [kind,job] of [['가축우리','livestock'],['경비초소','guard'],['창고','warehouse'],['작업장','workshop']]) {
          if(!buildingCount(kind)||facilityWorkers(job).length)continue;
          const worker=s.people.find(n=>residentWorker(n)&&['food','items'].includes(n.job)&&canSwapJob(n,job)&&canAssign(n,job));
          if(worker&&assignFacilityJob(worker,job)) {count(actions,kind+' 작업 배치');render();return true;}
        }
      }
      if (s.p.age >= gameSettings.life.adultAge && s.p.hp >= 80 && s.year % 5 === 0) {
        const gear=s.items.find(i=>i.gear && !equippedItem(equipmentDefs[i.gear]?.slot));
        if(gear&&setEquipment(equipmentDefs[gear.gear].slot,gear.id)){count(actions,'장비 착용');return true;}
        const recipe=Object.keys(equipmentDefs).find(key=>!s.items.some(i=>i.gear===key)&&craftMaterials(key).some(({i})=>craftMakers(key,i.rank).some(m=>m.id==='self')));
        if(recipe && lastCraftYear!==s.year){
          lastCraftYear=s.year;
          const {i}=craftMaterials(recipe).find(({i})=>craftMakers(recipe,i.rank).some(m=>m.id==='self'));
          if(craftEquipment(recipe,i.id,'self')){count(actions,'장비 제작');render();return true;}
        }
      }
      const foodNeed=annualFoodConsumption();
      if (s.p.hp < (policy.longevity ? 91 : policy.fight ? 86 : 68) || s.food < 9 && (foodNeed<gameSettings.rest.food || s.year%3!==0))
        return click(/^휴식 및 식량 확보/);
      if (s.p.age>=gameSettings.life.adultAge && s.year%7===0 && abductedFamily().length && s.p.hp>=90 && warDefenders().length>=4) {
        rescueMenu();
        const faction=Object.values(s.warFactions||{}).find(q=>abductedFamily().some(n=>n.abductionFaction===q.id));
        if (faction) {count(actions,'탈환 전쟁');startWar(faction);render();return true;}
      }
      if (policy.fight && s.year%11===0 && s.p.hp>=95) {
        const target=s.people.find(n=>canStartRevenge(n));
        if(target&&startRevenge(target)){count(actions,'복수');return true;}
      }
      const partner = s.partners.find(n => !n.abducted && canBirthPair(s.p, n));
      if (partner && s.kids.filter(n => homeAlive(n)).length < policy.children && s.year % 2 === 0) {
        openHomePartner(partner);
        if (click(/^아이 갖기/)) return true;
      }
      if(policy.lineage && !hasHomeChild && s.p.sex==='남' && s.spouse?.menopause && !s.spouse.traits?.everYoung && divorceAllowed(s.p,s.spouse)) {
        count(actions,'이혼');return divorcePartner(s.spouse);
      }
      const eligibleSpouse=n=>canMarry(n)&&(n.sex!=='여'||!n.menopause||n.traits?.everYoung);
      const local = !policy.longevity && !s.spouse && s.people.filter(n => (n.resident || policy.lineage) && eligibleSpouse(n))
        .sort((a,b)=>proposalFinal(b)-proposalFinal(a))[0];
      if (local && proposalFinal(local)>=25 && (!policy.lineage||s.year%2===0||proposalFinal(local)>=65)) {
        count(actions,'기존 지인 청혼');return encounterProposal(local, !!giftRank());
      }
      count(actions, '탐험 도착');
      return exploreArrival();
    }
    if (['meeting', 'trade', 'rescue', 'rival'].includes(e)) {
      const n = person();
      if (!policy.longevity && !s.spouse && canMarry(n) && (!policy.lineage||n.sex!=='여'||!n.menopause||n.traits?.everYoung)) {
        click(/^청혼배우자/);
        if (click(/^왕실 청혼/, /^희귀품을 선물하고 청혼/, /^청혼 ·/)) return true;
      }
      if (e === 'trade' && s.food >= 30) {
        click(/^교역 · 물품/);
        if (click(/^교역 \(/)) return true;
      }
      click(/^친분 · 이주 · 돕기/);
      if (policy.village && s.chief && s.people.filter(residentWorker).length < policy.village && click(/^이주 권유/)) return true;
      return click(/^대화하고 친분/, /^지나친다/, /^돌아가기/);
    }
    const preferences = {
      gather: s.food > 20 && s.year % 3 === 0 ? [/^돌 조사/, /^열매 채집/] : [/^열매 채집/],
      chief: [/^희귀 조개 헌납/, /^화술로 지지 확보/, /^귀환/],
      market: s.food >= 24 ? [/^식량 1\/4 교환/] : [],
      hunt: [/^사냥/], animal: [/포획/, /길들이기/, /사냥/],
      danger: policy.fight ? [/^싸운다/] : [/^도망친다/],
      ruin: [/^안으로 들어간다/], incomingProposal: policy.longevity ? [/거절/] : [/수락/],
      dispute: [/^정통성 주장/], captive: [/노예/, /해방/, /석방/]
    };
    return click(...(preferences[e] || []), /^지나친다/, /^돌아가기/) || click(/./);
  }
  function inspect() {
    const t = performance.now(), report = GameData.inspect(s);
    const people = GameData.records(s);
    const ids = new Map(people.map(n => [n.fid, n]));
    const extra = [];
    for(const id of previousIds)if(!ids.has(id))extra.push({type:'missing-persistent-character',id});
    previousIds=new Set(ids.keys());
    const context=GameData.context(s);
    const numeric=new Map(people.map(n=>[n.id??n.npcId,n]));
    for(const n of people){
      if(n.captor!=null&&!numeric.has(n.captor))extra.push({type:'captor-reference',id:n.fid,detail:n.captor});
      if(n.abductionCaptorFid&&!ids.has(n.abductionCaptorFid))extra.push({type:'abductor-reference',id:n.fid,detail:n.abductionCaptorFid});
      if(n.resident&&!GameData.canLiveInVillage(s,n))extra.push({type:'invalid-resident',id:n.fid,detail:n.job});
    }
    for(const facility of context.facilities){
      if(facility.workers.length>gameSettings.facilities.workersPerBuilding)extra.push({type:'facility-capacity',id:facility.id,detail:facility.workers.length});
      for(const id of facility.workers)if(!GameData.isResident(s,ids.get(id)))extra.push({type:'inactive-facility-worker',id,detail:facility.id});
    }
    const itemNumbers=[...context.itemTable.keys()].map(Number).filter(Number.isFinite);
    if(itemNumbers.some(id=>id>=s.nextItem))extra.push({type:'item-counter',id:s.nextItem});
    if([...numeric.keys()].some(id=>id>=s.nextNpcIdCounter))extra.push({type:'npc-counter',id:s.nextNpcIdCounter});
    if(s.logs?.length>100)extra.push({type:'log-limit',id:s.logs.length});
    for (const key of ['food', 'wealth', 'year', 'gen']) if (!Number.isFinite(s[key])) extra.push({type:'nonfinite', id:key, detail:s[key]});
    const visited = new Set(), active = new Set();
    function check(id) {
      if (active.has(id)) { extra.push({type:'ancestry-cycle', id}); return; }
      if (visited.has(id) || !ids.has(id)) return;
      active.add(id);
      const n = ids.get(id);
      for (const key of ['father','mother','adoptiveParent']) if (n[key]) check(n[key]);
      active.delete(id);
      visited.add(id);
    }
    for (const id of ids.keys()) check(id);
    for (const issue of [...report.errors, ...extra]) {
      const key = JSON.stringify(issue);
      if (!findingKeys.has(key)) {
        findingKeys.add(key);
        findings.push({year:s.year, gen:s.gen, event:s.event.type, ...issue});
      }
    }
    samples.inspect.push(performance.now() - t);
    if(findings.length&&!firstFinding)firstFinding=GameStore.exportSave(s,BUILD);
    return findings.length;
  }
  function canonical() {
    const data = JSON.parse(GameStore.exportSave(s, BUILD));
    for (const key of ['savedAt', 'revision', 'saveId', 'saveVersion']) delete data[key];
    for (const key of ['activeCharacterIds','historicalCharacterIds']) data.references[key]?.sort();
    return data;
  }
  function equal(a,b){
    if(a===b)return true;
    if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
    const keys=Object.keys(a);
    return keys.length===Object.keys(b).length&&keys.every(k=>Object.hasOwn(b,k)&&equal(a[k],b[k]));
  }
  async function reload() {
    let t = performance.now();
    await GameStore.save(s, BUILD);
    saves++;
    samples.save.push(performance.now() - t);
    const before = canonical();
    t = performance.now();
    const restored = await GameStore.load();
    loads++;
    samples.load.push(performance.now() - t);
    if (!restored.state) throw Error(restored.error || '저장 상태 없음');
    resetRuntimeTransition();
    s = restored.state;
    normalizeWorld();
    const after = canonical();
    const changed = Object.keys(before).filter(k => !equal(before[k],after[k]));
    if (changed.length) {
      const delta = Object.fromEntries(changed.map(k => [k, Object.keys(before[k] || {}).filter(j => !equal(before[k][j],after[k]?.[j])).slice(0,10)]));
      const key = JSON.stringify(delta);
      if (!findingKeys.has(key)) {
        findingKeys.add(key);
        findings.push({type:'roundtrip-difference', year:s.year, gen:s.gen, event:s.event.type, delta});
        if(!firstFinding)firstFinding=GameStore.exportSave(s,BUILD);
      }
    }
    render();
    await GameStore.flush();
  }
  const measure = (fn, repeat = 7) => {
    const values = [];
    for (let i = 0; i < repeat; i++) {
      const start = performance.now();
      fn();
      values.push(performance.now() - start);
    }
    return values;
  };
  async function checkpoint(rawOverride) {
    const raw = rawOverride || GameStore.exportSave(s, BUILD);
    const data = JSON.parse(raw), people = GameData.records(s), village = villageMembers();
    const codec = {gzip:[],gunzip:[]};
    let packed;
    for(let i=0;i<7;i++) {
      let t=performance.now();
      packed=await GameStore.exportBytes(s,BUILD);
      codec.gzip.push(performance.now()-t);
      t=performance.now();
      await GameStore.importBytes(packed);
      codec.gunzip.push(performance.now()-t);
    }
    const slots = GameStore.status().mode==='localStorage'
      ? Object.fromEntries(Array.from({length:localStorage.length},(_,i)=>localStorage.key(i)).map(k=>[k,new TextEncoder().encode(localStorage.getItem(k)).length]))
      : await new Promise((resolve, reject) => {
      const open = indexedDB.open('ancestral-life-save', 1);
      open.onerror = () => reject(open.error);
      open.onsuccess = () => {
        const db = open.result, entries = {};
        const cursor = db.transaction('slots').objectStore('slots').openCursor();
        cursor.onerror = () => { db.close(); reject(cursor.error); };
        cursor.onsuccess = () => {
          const row = cursor.result;
          if (!row) { db.close(); resolve(entries); return; }
          entries[row.key] = row.value?.bytes?.length ?? new TextEncoder().encode(row.value).length;
          row.continue();
        };
      };
    });
    return {year:s.year, gen:s.gen, people:people.length, live:people.filter(GameData.characterAlive).length,
      active:GameData.active(s).length, historical:GameData.inspect(s).historical, family:homeFamily().length,
      residents:s.people.filter(residentWorker).length, village:village.size, ancestors:s.ancestors.length,
      unions:(s.familyUnions||[]).length, bloodRefs:people.reduce((n,p)=>n+[p.father,p.mother,p.adoptiveParent].filter(Boolean).length,0),
      affinity:Object.values(s.relationshipAffinity||{}).reduce((n,v)=>n+(v&&typeof v==='object'?Object.keys(v).length:1),0),
      enemies:s.enemies.length, items:Object.keys(data.items).length, orphanItems:Object.values(data.items).filter(i=>!i.owner).length,
      facilities:GameData.context(s).facilities.length, logs:(s.logs||[]).length, history:(data.historyIds||[]).length, familyHistory:GameData.familyHistory(s).length,
      rawBytes:new TextEncoder().encode(raw).length, packedBytes:packed.length, slots,
      memory:performance.memory?.usedJSHeapSize,
      timings:{...codec, heirs:measure(()=>heirCandidates()), tree:measure(()=>familyGraph()), people:measure(()=>knownPeople()),
        family:measure(()=>homeFamily()), facilities:measure(()=>['farm','workshop','guard','warehouse','livestock'].map(facilityWorkers)), title:measure(()=>chiefInheritanceChance(s.ancestors.at(-1)||s.p,s.p)), items:measure(()=>gearSlots.map(equippedItem)),
        snapshot:measure(()=>GameData.snapshot(s,BUILD,false)), stringify:measure(()=>JSON.stringify(data)),
        parse:measure(()=>JSON.parse(raw)), decode:measure(()=>GameData.decode(raw)), render:measure(measureRender,3)}
    };
  }
  let lastYear = -1;
  async function batch(policy, target, turns) {
    const begin = s.year, checkpoints = [];
    let unchanged = 0;
    for (let i = 0; i < turns && s.year < target && !s.dead; i++) {
      const year = s.year, g = s.gen, event = s.event.type, beforeChief = s.chief;
      const change = ()=>JSON.stringify([s.gen,s.partners.map(n=>n.fid),s.kids.map(n=>n.fid),s.playerCaptivity?.id,s.chief,abductedFamily().map(n=>n.fid),s.people.filter(residentWorker).map(n=>n.fid)]);
      const statusBefore = change();
      if(event==='heir')await reload();
      const signature = () => JSON.stringify([s.gen, s.partners.map(n=>n.fid), s.kids.map(n=>n.fid), s.playerCaptivity?.id, s.chief, s.event.type, s.items.length, s.equipment, s.food, s.wealth, s.buildings.length, abductedFamily().map(n=>n.fid)]);
      const prior = signature(), t = performance.now();
      await step(policy);
      for (let retry=0; anim?.kind === 'attack' && retry<10; retry++) await new Promise(resolve=>setTimeout(resolve,15));
      cancelResultCards();
      samples.action.push({year, event, ms:performance.now()-t, annual:s.year>year});
      await GameStore.flush();
      if (s.gen !== g) {
        heirs++;
        if(priorHeir&&!findings.some(f=>f.type==='former-player-reselected')){
          findings.push({type:'former-player-reselected',year:s.year,gen:s.gen,id:s.p.fid,...priorHeir});
          firstFinding=GameStore.exportSave(s,BUILD);
        }
        priorHeir=null;
      }
      if (s.chief && (event==='titleSuccession'||event==='dispute'||g!==s.gen&&beforeChief)) titles++;
      inspect();
      if ((!s.dead && s.year % 10 === 0 && lastYear !== s.year) || statusBefore!==change() || prior !== signature() && ['heir','titleSuccession','war','raid','enslavedPlayer','captive','incomingProposal'].includes(event)) {
        await reload();
        lastYear=s.year;
      }
      if (s.year !== year && [100,250,500,1000,2500,5000,10000].includes(s.year)) {
        await GameStore.createSlot('장기 QA '+s.year+'년',s,BUILD);
        checkpoints.push(await checkpoint());
        exactCheckpoints.set(s.year,GameStore.exportSave(s,BUILD));
      }
      if (s.year === year && prior === signature()) unchanged++; else unchanged=0;
      if (findings.some(f=>f.type==='former-player-reselected')&&!policy.avoidRepeat)break;
      if (unchanged >= 8) throw Error('자동 플레이 진행 정체: '+s.event.type+' / '+$('choices').textContent);
    }
    return {begin, year:s.year, gen:s.gen, dead:s.dead, cause:s.p.deathCause, hp:s.p.hp, event:s.event.type,
      actions, events, saves, loads, autoWrites, heirs, titles, findings, checkpoints, samples, timings,
      longevity:GameData.records(s).filter(n=>n.traits?.longLife||n.traits?.immortal).length,
      immortal:!!s.p.traits?.immortal, everYoung:!!s.p.traits?.everYoung, age:s.p.age};
  }
  return {batch, checkpoint, inspect, firstFinding:()=>firstFinding, checkpointSave:year=>exactCheckpoints.get(year)};
})();
