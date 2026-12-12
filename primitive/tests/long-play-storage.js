/* Browser integration checks with fixture-only, isolated save data. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {chromium}=require('playwright');
const {server}=require('./long-play');
const fixture=fs.readFileSync(process.argv[3]||path.join(__dirname,'benchmark-fixtures/year-500.json'),'utf8');
const out=process.argv[2];
const cases=[];
const storeKey='ancestral-life-v1-schema2';
async function main(){
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port+'/';
  const profile=fs.mkdtempSync(path.join(os.tmpdir(),'primitive-qa-'));
  const options={executablePath:process.env.QA_CHROMIUM,args:['--no-sandbox','--disable-gpu'],viewport:{width:390,height:844}};
  let context=await chromium.launchPersistentContext(profile,options);
  const start=async(page,go=true)=>{
    if(go)await page.goto(url);
    await page.locator('.gameTitleScreen').click();
    await page.waitForFunction(()=>gameReady);
    await page.evaluate(()=>{const roller=document.querySelector('.startRoulette');if(roller)for(let i=0;i<8;i++)roller.click();});
    await page.waitForFunction(()=>!rouletteRunning);
    await page.evaluate(()=>GameStore.flush());
  };
  const check=async(name,fn)=>{
    try {cases.push({name,status:'PASS',result:await fn()});}
    catch(error){cases.push({name,status:'FAIL',error:error.message});}
    console.log(JSON.stringify(cases.at(-1)));
  };
  const rawRecords=async page=>page.evaluate(async()=>{
    const db=await new Promise((resolve,reject)=>{
      const req=indexedDB.open('ancestral-life-save',1);
      req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
    });
    const rows=await new Promise((resolve,reject)=>{
      const map={};const cursor=db.transaction('slots').objectStore('slots').openCursor();
      cursor.onsuccess=()=>{const row=cursor.result;if(!row)resolve(map);else{map[row.key]={size:row.value?.bytes?.length??new TextEncoder().encode(row.value).length,encoding:row.value?.encoding??'plain'};row.continue();}};
      cursor.onerror=()=>reject(cursor.error);
    });
    db.close();return rows;
  });
  try{
    let page=await context.newPage();
    await page.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
    await page.addInitScript(({fixture,storeKey})=>{
      if(!localStorage.getItem('qa-fixture-installed')){
        localStorage.setItem(storeKey,fixture);
        localStorage.setItem(storeKey+'-slot:old-branch:current',fixture);
        localStorage.setItem(storeKey+'-slot-catalog',JSON.stringify({active:'old-branch',slots:[{id:'old-branch',name:'이전 슬롯'}]}));
        localStorage.setItem('qa-fixture-installed','1');
      }
    },{fixture,storeKey});
    await check('이전 스키마·비압축·슬롯 변환·원본 백업·ID와 혈통',async()=>{
      await start(page);
      const old=JSON.parse(fixture), data=await page.evaluate(()=>JSON.parse(GameStore.exportSave(s,BUILD)));
      assert.equal(data.year,old.year);
      assert.deepEqual(Object.keys(data.characters).sort(),Object.keys(old.characters).sort());
      assert.deepEqual(Object.keys(data.items).sort(),Object.entries(old.items).filter(([,i])=>i.owner).map(([id])=>id).sort());
      for(const [id,p] of Object.entries(old.characters))for(const k of ['father','mother','adoptiveParent'])assert.equal(data.characters[id][k],p[k]);
      assert.deepEqual(data.state.familyUnions,old.state.familyUnions);
      const slots=await rawRecords(page);
      assert.ok(slots['slot:autosave:stage7-source']);
      assert.equal(slots['slot:autosave:current'].encoding,'gzip-v1');
      const oldSlot=await page.evaluate(async()=>({names:GameStore.slots().slots.map(q=>q.name),year:(await GameStore.selectSlot('old-branch')).year}));
      assert.ok(oldSlot.names.includes('이전 슬롯'));assert.equal(oldSlot.year,old.year);
      return {oldSchema:old.schemaVersion,nowSchema:data.schemaVersion,people:Object.keys(data.characters).length,beforeHistory:old.historyIds.length,afterHistory:data.historyIds.length,slots};
    });
    let original, manualId;
    await check('동일 인물 수동 저장·이름·덮어쓰기·삭제·자동 저장 독립',async()=>{
      const result=await page.evaluate(async()=>{
        await GameStore.flush();
        const a=await GameStore.createSlot('첫 번째',s,BUILD), b=await GameStore.createSlot('두 번째',s,BUILD), year=s.year;
        await GameStore.renameSlot(a,'보존본');
        await activateSaveState(await GameStore.selectSlot(a));
        const before=s.p.fid;
        const next=fresh();normalizeWorld();
        await GameStore.replaceAutosave(next,BUILD);
        const after=await GameStore.selectSlot(a);
        await GameStore.overwriteSlot(b,next,BUILD);
        const replacement=(await GameStore.selectSlot(b)).year;
        await GameStore.removeSlot(b);
        return {a,b,year,before,after:after.p.fid,manualYear:after.year,replacement,names:GameStore.slots().slots,activeYear:(await GameStore.load()).state.year};
      });
      assert.equal(result.before,result.after);
      assert.equal(result.year,result.manualYear);
      assert.equal(result.replacement,0);
      assert.equal(result.activeYear,0);
      assert.ok(result.names.some(row=>row.id===result.a&&row.name==='보존본'&&row.meta.year===result.year));
      assert.ok(!result.names.some(row=>row.id===result.b));
      manualId=result.a; original=result.year;
      return result;
    });
    await check('연속 저장·저장 중 상태 변경·즉시 읽기·직전 백업',async()=>{
      const got=await page.evaluate(async id=>{
        const old=await GameStore.selectSlot(id);
        const first=GameStore.save(old,BUILD);
        const next=fresh(), second=GameStore.save(next,BUILD);
        await Promise.all([first,second]);
        const current=await GameStore.load(), backup=await GameStore.restoreBackup();
        return [current.state.year,backup.year];
      },manualId);
      assert.deepEqual(got,[0,original]);return got;
    });
    await check('IndexedDB 트랜잭션 실패 주입 후 재시도·기존 저장 보호',async()=>{
      const got=await page.evaluate(async id=>{
        const base=await GameStore.selectSlot(id);
        await GameStore.save(base,BUILD);
        const real=IDBDatabase.prototype.transaction;
        let inject=true;
        IDBDatabase.prototype.transaction=function(...args){
          const tx=real.apply(this,args);
          if(inject&&args[1]==='readwrite'){inject=false;queueMicrotask(()=>tx.abort());}
          return tx;
        };
        let rejected=false;
        try{await GameStore.save(fresh(),BUILD);}catch{rejected=true;}finally{IDBDatabase.prototype.transaction=real;}
        const preserved=(await GameStore.load()).state.year;
        await GameStore.save(fresh(),BUILD);
        return [rejected,preserved,(await GameStore.load()).state.year];
      },manualId);
      assert.deepEqual(got,[true,original,0]);return got;
    });
    await check('손상 gzip 자동 복구·기존 백업 보존',async()=>{
      const got=await page.evaluate(async id=>{
        await GameStore.save(await GameStore.selectSlot(id),BUILD);
        await GameStore.save(fresh(),BUILD);
        const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('ancestral-life-save',1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
        await new Promise((resolve,reject)=>{const tx=db.transaction('slots','readwrite');tx.objectStore('slots').put({encoding:'gzip-v1',bytes:new Uint8Array([31,139,0])},'slot:autosave:current');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});
        db.close();
        const recovered=await GameStore.load();
        await GameStore.save(recovered.state,BUILD);
        return {year:recovered.state.year,backup:(await GameStore.restoreBackup()).year,message:recovered.message};
      },manualId);
      assert.equal(got.year,original);assert.equal(got.backup,original);assert.match(got.message,/복구/);return got;
    });
    await check('압축 기능 미지원 환경에서 비압축 저장',async()=>{
      await page.evaluate(async()=>{
        const codec=globalThis.CompressionStream;
        try{globalThis.CompressionStream=undefined;await GameStore.save(fresh(),BUILD);}finally{globalThis.CompressionStream=codec;}
      });
      assert.equal((await rawRecords(page))['slot:autosave:current'].encoding,'plain');
      assert.equal(await page.evaluate(async()=>(await GameStore.load()).state.year),0);
    });
    await check('브라우저 프로세스 재실행·수동 저장 유지·화면과 다음 턴',async()=>{
      await page.evaluate(async id=>{await GameStore.replaceAutosave(await GameStore.selectSlot(id),BUILD);},manualId);
      await context.close();
      context=await chromium.launchPersistentContext(profile,options);
      page=await context.newPage();
      await page.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
      await start(page);
      assert.equal(await page.evaluate(()=>s.year),original);
      assert.equal(await page.evaluate(async id=>(await GameStore.selectSlot(id)).year,manualId),original);
      const policy=path.join(__dirname,'long-play-policy.js');
      await page.addScriptTag({path:policy});
      const metrics=await page.evaluate(()=>longPlay.checkpoint());
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      const result=await page.evaluate(async()=>{
        const graph=familyGraph(), people=knownPeople().length, before=s.year;
        const exploration=['home','foodArea','property'].includes(s.event.type);
        if(exploration) exploreArrival();
        else if(s.event.type==='heir')await requestHeir(heirCandidates().find(q=>!q.pending).n.fid);
        await GameStore.flush();
        return {before,after:s.year,people,graphSize:Object.keys(graph).length};
      });
      assert.ok(result.after>result.before);assert.deepEqual(errors,[]);
      return {result,metrics};
    });

    await check('예약된 저장 직후 새 게임·수동 저장 보존',async()=>{
      const result=await page.evaluate(async id=>{
        const branch=await GameStore.selectSlot(id);
        const queued=GameStore.save(branch,BUILD);
        const newGame=beginNewGame();
        await Promise.all([queued,newGame]);
        return [(await GameStore.load()).state.year,(await GameStore.selectSlot(id)).year];
      },manualId);
      assert.deepEqual(result,[0,original]);
      await page.evaluate(()=>{const roller=document.querySelector('.startRoulette');if(roller)for(let i=0;i<8;i++)roller.click();});
      await page.waitForFunction(()=>!rouletteRunning);
      return result;
    });
    await check('계승 백업·복원 후 실제 계승 및 다음 턴',async()=>{
      const result=await page.evaluate(async id=>{
        await activateSaveState(await GameStore.selectSlot(id));
        const eligible=heirCandidates().find(c=>!c.pending);
        if(!eligible)throw Error('시험 세이브에 선택 가능한 계승 후보 없음');
        const previous={id:s.p.fid,year:s.year,gen:s.gen};
        succession();
        render();
        await requestHeir(eligible.n.fid);
        await GameStore.flush();
        const after={id:s.p.fid,year:s.year,gen:s.gen};
        const saved=await GameStore.restoreBackup('succession');
        await activateSaveState(saved);
        const restored={id:s.p.fid,year:s.year,gen:s.gen,event:s.event.type};
        await requestHeir(eligible.n.fid);
        if(s.event.type==='titleSuccession')resolveInheritedTitle(false);
        if(s.event.type==='home')exploreArrival();
        await GameStore.flush();
        return {previous,after,restored,continued:{id:s.p.fid,year:s.year}};
      },manualId);
      assert.notEqual(result.previous.id,result.after.id);
      assert.equal(result.after.gen,result.previous.gen+1);
      assert.deepEqual(result.restored,{...result.previous,event:'heir'});
      assert.equal(result.continued.id,result.after.id);
      assert.ok(result.continued.year>result.restored.year);
      return result;
    });
    if(process.env.QA_LONG_SAVE)await check('실제 장기 플레이 세이브·인물과 가계도 화면',async()=>{
      const raw=fs.readFileSync(process.env.QA_LONG_SAVE,'utf8');
      const result=await page.evaluate(async text=>{
        await activateSaveState((await GameStore.importBytes(new TextEncoder().encode(text))).state);
        const initial=s.year;
        const treeStart=performance.now();
        familyTree();
        const treeMs=performance.now()-treeStart;
        const treeNodes=$('inlineDetails').querySelectorAll('button').length;
        const peopleStart=performance.now();
        peopleView();
        const peopleMs=performance.now()-peopleStart;
        const domPeople=$('inlineDetails').querySelectorAll('button').length, people=knownPeople().length;
        for(let i=0;i<8&&s.year===initial&&!s.dead;i++){
          cancelResultCards();
          if(s.event.type==='home'){
            const rest=[...document.querySelectorAll('#choices button')].find(b=>b.textContent.startsWith('휴식 및 식량 확보')||b.textContent.startsWith('집 주변 탐색'));
            if(rest)rest.click();else exploreArrival();
          }else{
            const choice=[...document.querySelectorAll('#choices button')].find(b=>!b.disabled&&/^(지나친다|거절|통치권 포기)|을 내주고 목숨/.test(b.textContent));
            if(!choice)break;
            choice.click();
          }
          await GameStore.flush();
        }
        return {initial,after:s.year,treeNodes,treeMs,peopleMs,people,domPeople,build:BUILD,integrity:GameData.inspect(s).errors};
      },raw);
      assert.ok(result.initial>=1000);assert.ok(result.after>result.initial);assert.ok(result.treeNodes>0);assert.ok(result.domPeople>0);
      assert.deepEqual(result.integrity,[]);
      return result;
    });



    if(process.env.QA_VIEW_PROFILE)await check('장기 인물 목록 반복 표시와 함수 비용',async()=>{
      const data=fs.readFileSync(process.env.QA_VIEW_PROFILE,'utf8');
      return page.evaluate(async raw=>{
        await activateSaveState((await GameStore.importBytes(new TextEncoder().encode(raw))).state);
        const durations=[];
        for(let i=0;i<3;i++){
          const start=performance.now();peopleView();durations.push(performance.now()-start);
        }
        const originals=new Map(), costs={};
        for(const name of ['knownPeople','familyRelationHere','kinLabel','personDeathCause','bloodRelation']){
          const fn=globalThis[name];
          if(typeof fn!=='function')continue;
          originals.set(name,fn);costs[name]={calls:0,ms:0};
          globalThis[name]=function(...args){
            const t=performance.now();
            try{return fn.apply(this,args);}
            finally{costs[name].calls++;costs[name].ms+=performance.now()-t;}
          };
        }
        try{peopleView();}
        finally{for(const [name,fn] of originals)globalThis[name]=fn;}
        return {year:s.year,gen:s.gen,people:GameData.records(s).length,durations,costs,
          domPeople:$('inlineDetails').querySelectorAll('button').length};
      },data);
    });

    await check('현재·백업 모두 손상된 경우 자동 저장 차단',async()=>{
      const fault=await context.newPage();
      await fault.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
      await start(fault);
      const result=await fault.evaluate(async()=>{
        const db=await new Promise((resolve,reject)=>{const q=indexedDB.open('ancestral-life-save',1);q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);});
        const current='slot:autosave:current', backup='slot:autosave:backup';
        const read=key=>new Promise((resolve,reject)=>{const q=db.transaction('slots').objectStore('slots').get(key);q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);});
        const initial=await Promise.all([read(current),read(backup)]);
        const put=(a,b)=>new Promise((resolve,reject)=>{
          const tx=db.transaction('slots','readwrite'),store=tx.objectStore('slots');
          store.put(a,current);store.put(b,backup);
          tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);
        });
        try{
          await put('broken-current','broken-backup');
          const result=await GameStore.load();
          let writeRejected=false;
          try{await GameStore.save(fresh(),BUILD);}catch{writeRejected=true;}
          return {error:result.error,blocked:GameStore.status().blocked,writeRejected,values:await Promise.all([read(current),read(backup)])};
        }finally{
          await put(...initial);
          db.close();
        }
      });
      await fault.close();
      assert.ok(result.error);
      assert.equal(result.blocked,true);
      assert.equal(result.writeRejected,true);
      assert.deepEqual(result.values,['broken-current','broken-backup']);
      return result;
    });


    if(process.env.QA_REPEAT_SAVE)await check('동거 형제자매 사이 역대 주인공 재계승 재현',async()=>{
      const raw=fs.readFileSync(process.env.QA_REPEAT_SAVE,'utf8');
      const evidence=await page.evaluate(async text=>{
        await activateSaveState((await GameStore.importBytes(new TextEncoder().encode(text))).state);
        const states=[];
        async function settle(){
          for(let i=0;i<5&&s.event.type!=='home';i++){
            cancelResultCards();
            const button=[...document.querySelectorAll('#choices button')].find(b=>!b.disabled&&/^(정통성 주장|지나친다|거절|통치권 포기)|을 내주고 목숨/.test(b.textContent));
            if(!button)break;
            button.click();
            await GameStore.flush();
          }
        }
        await settle();
        const take=()=>({year:s.year,gen:s.gen,player:s.p.fid,heirs:heirCandidates().filter(c=>!c.pending).map(c=>({fid:c.n.fid,relation:c.relation})),periods:(s.controlledPeriods||[]).slice(-3)});
        const first=s.p.fid;
        states.push(take());
        const sibling=heirCandidates().find(c=>!c.pending&&c.cohabiting&&c.relation.includes('형제자매'));
        if(!sibling)throw Error('시험 세이브에 동거 형제자매 후보 없음');
        const select=async fid=>{
          cancelResultCards();
          openHomeSuccession();
          const retire=[...document.querySelectorAll('#choices button')].find(b=>b.textContent==='다음 세대에게 계승');
          if(!retire||retire.disabled)throw Error('실제 가정 계승 버튼 비활성: '+s.event.type+' / '+$('choices').textContent);
          retire.click();
          await requestHeir(fid);
          await GameStore.flush();
          await settle();
          states.push(take());
        };
        await select(sibling.n.fid);
        if(heirCandidates().some(c=>c.n.fid===first&&!c.pending))await select(first);
        return {states,final:GameStore.exportSave(s,BUILD)};
      },raw);
      assert.notEqual(evidence.states[0].player,evidence.states[1].player);
      assert.equal(evidence.states[2]?.player,evidence.states[0].player);
      assert.equal(evidence.states[2].year,evidence.states[0].year);
      if(out)fs.writeFileSync(out.replace(/\.json$/,'-repeat-save.json'),evidence.final);
      return {observed:'게임에서 차단해야 하는 재계승 허용을 재현함',states:evidence.states};
    });

    await check('실제 Chromium의 localStorage 대체 경로·새로고침',async()=>{
      const alt=await context.newPage();
      await alt.addInitScript(()=>{Object.defineProperty(globalThis,'indexedDB',{value:undefined});});
      await alt.route('**/*',r=>r.request().url().startsWith(url+'?fallback')||r.request().url().startsWith(url)?r.continue():r.abort());
      await start(alt);
      const mode=await alt.evaluate(()=>GameStore.status().mode);
      assert.equal(mode,'localStorage');
      const initial=await alt.evaluate(()=>({year:s.year,fid:s.p.fid}));
      await alt.reload();await start(alt,false);
      assert.deepEqual(await alt.evaluate(()=>({year:s.year,fid:s.p.fid})),initial);
      await alt.close();
      return {mode,initial};
    });
  }finally{await context.close();server.close();fs.rmSync(profile,{recursive:true,force:true});}
}
main().catch(error=>{console.error(error);server.close();process.exitCode=1;}).finally(()=>{if(out)fs.writeFileSync(out,JSON.stringify(cases,null,2)+'\n');if(cases.some(row=>row.status==='FAIL'))process.exitCode=1;});
