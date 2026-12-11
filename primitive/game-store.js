/* Local persistence adapter. IndexedDB is preferred; legacy storage is read-only. */
const GameStore=(()=>{
 'use strict';
 const legacyKey='ancestral-life-v1',fallbackKey=legacyKey+'-schema2',dbName='ancestral-life-save',table='slots';
 function protectQA(){if(typeof qaSession!=='undefined'&&qaSession)throw Error('QA 세션의 저장소 변경은 차단됩니다.')}
 const pendingMigration=new WeakSet();
 const activeId='autosave';
 let catalog=null;
 const slotKey=(name,id)=>id==='default'?name:'slot:'+id+':'+name;
 const localKey=name=>name==='current'?fallbackKey:fallbackKey+'-'+name;
 let db=null,mode='localStorage',queue=Promise.resolve(),blocked=false,skipBackupOnce=false,lastError='',pending=0;
 const localGet=k=>{try{return localStorage.getItem(k)}catch(e){throw Error('로컬 저장 접근 실패: '+e.message)}};
 function open(){return new Promise((resolve,reject)=>{if(typeof indexedDB==='undefined'){reject(Error('IndexedDB 미지원'));return}let request=indexedDB.open(dbName,1),settled=false,timer=setTimeout(()=>{if(!settled){settled=true;reject(Error('IndexedDB 연결 시간 초과'))}},5000);request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains(table))request.result.createObjectStore(table)};request.onsuccess=()=>{if(settled){request.result.close();return}settled=true;clearTimeout(timer);resolve(request.result)};request.onerror=()=>{settled=true;clearTimeout(timer);reject(request.error||Error('IndexedDB 열기 실패'))};request.onblocked=()=>{settled=true;clearTimeout(timer);reject(Error('IndexedDB 사용 중'))}})}
 function withTimeout(promise,ms,label){return new Promise((resolve,reject)=>{let timer=setTimeout(()=>reject(Error(label)),ms);promise.then(v=>{clearTimeout(timer);resolve(v)},e=>{clearTimeout(timer);reject(e)})})}
 function readSlot(name,id=activeId){name=slotKey(name,id);if(!db)return Promise.resolve(localGet(localKey(name)));return new Promise((resolve,reject)=>{const tx=db.transaction(table,'readonly'),req=tx.objectStore(table).get(name);req.onsuccess=()=>resolve(req.result??null);req.onerror=()=>reject(req.error||Error('데이터 읽기 실패'));tx.onabort=()=>reject(tx.error||Error('읽기 중단'))})}
 function writeSlot(name,value,id=activeId){name=slotKey(name,id);if(!db){localStorage.setItem(localKey(name),value);return Promise.resolve()}return new Promise((resolve,reject)=>{let tx=db.transaction(table,'readwrite');tx.objectStore(table).put(value,name);tx.oncomplete=()=>resolve();tx.onerror=tx.onabort=()=>reject(tx.error||Error('저장 중단'))})}
 function commit(raw,id,skip,meta,reset){
  const current=slotKey('current',id),backup=slotKey('backup',id);
  const next={...catalog,autoMeta:meta};
  const encoded=JSON.stringify(next);
  if(!db){
   const prev=localGet(localKey(current));
   if(prev&&!skip&&!reset)localStorage.setItem(localKey(backup),prev);
   localStorage.setItem(localKey(current),raw);
   if(reset)for(const name of ['backup','succession','stage7-source','legacy-source'])localStorage.removeItem(localKey(slotKey(name,id)));
   localStorage.setItem(localKey('slot-catalog'),encoded);
   catalog=next;
   return Promise.resolve();
  }
  return new Promise((resolve,reject)=>{
   const tx=db.transaction(table,'readwrite'),os=tx.objectStore(table),old=os.get(current);
   const timer=setTimeout(()=>{try{tx.abort()}catch(_){}},12000);
   old.onsuccess=()=>{if(reset)for(const name of ['backup','succession','stage7-source','legacy-source'])os.delete(slotKey(name,id));else if(old.result&&!skip)os.put(old.result,backup);os.put(raw,current);os.put(encoded,'slot-catalog')};
   old.onerror=()=>{try{tx.abort()}catch(_){}};
   tx.oncomplete=()=>{clearTimeout(timer);catalog=next;resolve()};
   tx.onerror=tx.onabort=()=>{clearTimeout(timer);reject(tx.error||Error('저장 트랜잭션 실패 또는 시간 초과'))};
  });
 }
 function metadata(state,at){
  const p=state.p;
  return {player:p.name,year:state.year,gen:state.gen,age:p.age,era:state.era,culture:state.culture||state.biome,
   rank:state.playerCaptivity?'포로':state.emperor?'황제':state.king?'왕':state.highChief?'대족장':state.chief?'족장':'부족민',at};
 }
 async function loadCatalog(){
  let raw=await readSlot('slot-catalog','default');
  const localCatalog=db&&!raw?localGet(localKey('slot-catalog')):null;
  catalog=raw||localCatalog?JSON.parse(raw||localCatalog):{active:'default',slots:[{id:'default',name:'기본 세이브'}]};

  if(!raw&&db){
   for(const {id} of [...catalog.slots,{id:activeId}]){
    for(const name of ['backup','succession','stage7-source','legacy-source','current']){
     const value=localGet(localKey(slotKey(name,id)));
     if(value&&!await readSlot(name,id))await writeSlot(name,value,id);
    }
   }
   if(localCatalog)await writeSlot('slot-catalog',localCatalog,'default');
  }
  if(catalog.policy!==2){
   const previous=catalog.active||'default',manual=[];
   for(const row of catalog.slots){
    const current=await readSlot('current',row.id);
    if(!current)continue;
    let meta=row.meta;
    if(!meta)try{const {state}=await decodeSlot(current);meta=metadata(state,GameData.context(state).meta.savedAt)}catch(_){}
    manual.push({...row,meta});
   }
   for(const key of ['backup','succession','stage7-source','legacy-source','current']){
    const value=await readSlot(key,previous);
    if(value&&!await readSlot(key,activeId))await writeSlot(key,value,activeId);
   }
   await setCatalog({policy:2,active:activeId,slots:manual});
  }
 }
 async function setCatalog(next){
  await writeSlot('slot-catalog',JSON.stringify(next),'default');
  catalog=next;
 }
 function slots(){return {active:activeId,slots:catalog?.slots.map(row=>({...row}))||[]}}
 async function createSlot(name,state,version){protectQA();
  const raw=exportSave(state,version),meta=metadata(state,new Date().toISOString());
  await flush();
  if(typeof name!=='string'||!name.trim())throw Error('슬롯 이름을 입력하세요');
  const id=globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
  const row={id,name:name.trim().slice(0,60)};
  await writeSlot('current',await pack(raw),id);
  row.meta=meta;
  await setCatalog({...catalog,slots:[...catalog.slots,row]});
  return id;
 }
 async function cloneSlot(id,name,state,version){
  await flush();
  if(!catalog.slots.some(row=>row.id===id))throw Error('세이브 슬롯이 없습니다');
  const raw=state?null:await readSlot('current',id);
  if(!state&&!raw)throw Error('복제할 저장 데이터가 없습니다');
  return createSlot(name,state||(await decodeSlot(raw)).state,version);
 }
 async function renameSlot(id,name){protectQA();
  await flush();
  if(typeof name!=='string'||!name.trim()||!catalog.slots.some(row=>row.id===id))throw Error('슬롯 이름을 확인하세요');
  await setCatalog({...catalog,slots:catalog.slots.map(row=>row.id===id?{...row,name:name.trim().slice(0,60)}:row)});
 }
 async function selectSlot(id){
  await flush();
  if(!catalog.slots.some(row=>row.id===id))throw Error('세이브 슬롯이 없습니다');
  const raw=await readSlot('current',id);
  if(!raw)throw Error('저장 데이터가 없습니다');
  return (await decodeSlot(raw)).state;
 }
 async function overwriteSlot(id,state,version){protectQA();
  const raw=exportSave(state,version),meta=metadata(state,new Date().toISOString());
  await flush();
  if(!catalog.slots.some(row=>row.id===id))throw Error('세이브 슬롯이 없습니다');
  const next={...catalog,autoMeta:meta};
  const packed=await pack(raw);
  if(db){
   await new Promise((resolve,reject)=>{
    const tx=db.transaction(table,'readwrite'),store=tx.objectStore(table);
    store.put(packed,slotKey('current',id));store.put(JSON.stringify(next),'slot-catalog');
    tx.oncomplete=resolve;tx.onabort=tx.onerror=()=>reject(tx.error||Error('저장 실패'));
   });
   catalog=next;
  }else{
   const prior=await readSlot('current',id);
   await writeSlot('current',packed,id);
   try{await setCatalog(next)}catch(error){if(prior)await writeSlot('current',prior,id);throw error}
  }
 }
 async function replaceAutosave(state,version){protectQA();
  await flush().catch(()=>{});
  allowNewGame();
  await save(state,version,true);
 }
 async function removeSlot(id){protectQA();
  await flush();
  if(id===activeId)throw Error('현재 슬롯은 다른 슬롯으로 이동한 뒤 삭제하세요');
  if(!catalog.slots.some(row=>row.id===id))throw Error('세이브 슬롯이 없습니다');
  const next={...catalog,slots:catalog.slots.filter(row=>row.id!==id)};
  const prefix=id==='default'?null:'slot:'+id+':';
  const matches=key=>typeof key==='string'&&(prefix?key.startsWith(prefix):
   ['current','backup','succession','legacy-source','stage7-source'].includes(key)||/^(?:quarantine-|manual-backup-)/.test(key));
  if(db){
   await new Promise((resolve,reject)=>{
    const tx=db.transaction(table,'readwrite'),store=tx.objectStore(table),cursor=store.openCursor();
    cursor.onsuccess=()=>{const row=cursor.result;if(row){if(matches(row.key))row.delete();row.continue()}};
    store.put(JSON.stringify(next),'slot-catalog');
    tx.oncomplete=resolve;tx.onerror=tx.onabort=()=>reject(tx.error||Error('슬롯 삭제 실패'));
   });
   catalog=next;
  }else{
   await setCatalog(next);
   for(let i=localStorage.length-1;i>=0;i--){
    const key=localStorage.key(i);
    if(key&&(key===fallbackKey||key.startsWith(fallbackKey+'-'))){
     const name=key===fallbackKey?'current':key.slice(fallbackKey.length+1);
     if(matches(name))localStorage.removeItem(key);
    }
   }
  }
 }
 const gzipPrefix='gzip-v1:';
 async function transform(input,Stream){
  const output=new Blob([input]).stream().pipeThrough(new Stream('gzip'));
  return new Uint8Array(await new Response(output).arrayBuffer());
 }
 async function pack(raw){
  if(typeof CompressionStream!=='function'||typeof DecompressionStream!=='function')return raw;
  try{
   const bytes=await transform(raw,CompressionStream);
   if(db)return {encoding:'gzip-v1',bytes};
   let binary='';
   for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
   const encoded=gzipPrefix+btoa(binary);
   return encoded.length<raw.length?encoded:raw;
  }catch(_){return raw}
 }
 async function unpack(raw){
  const binary=typeof raw==='string'&&raw.startsWith(gzipPrefix);
  if(!binary&&raw?.encoding!=='gzip-v1')return raw;
  if(typeof DecompressionStream!=='function')throw Error('gzip 저장 복원 미지원');
  const bytes=binary?Uint8Array.from(atob(raw.slice(gzipPrefix.length)),c=>c.charCodeAt(0)):raw.bytes;
  return new TextDecoder().decode(await transform(bytes,DecompressionStream));
 }
 async function decodeSlot(raw){
  return GameData.decode(await unpack(raw));
 }
 async function protectSource(raw,id=activeId){
  if(!(await readSlot('stage7-source',id)))await withTimeout(writeSlot('stage7-source',raw,id),8000,'변환 원본 백업 시간 초과');
 }
 async function load(){try{db=await open();mode='IndexedDB';db.onversionchange=()=>{db.close();blocked=true;lastError='저장소 버전 변경: 새로고침 필요'}}catch(e){db=null;mode='localStorage';lastError=e.message}
  try{await loadCatalog();let raw=await withTimeout(readSlot('current'),8000,'저장 읽기 시간 초과');if(!raw&&db&&activeId==='default'){let fallback=localGet(fallbackKey);if(fallback)raw=fallback}if(raw){try{let decoded=await decodeSlot(raw);if(!catalog.slots.find(row=>row.id===activeId)?.meta){let meta=GameData.context(decoded.state).meta;await setCatalog({...catalog,slots:catalog.slots.map(row=>row.id===activeId?{...row,meta:metadata(decoded.state,meta.savedAt)}:row)})}if(decoded.migrated){await protectSource(raw);pendingMigration.add(decoded.state)}return {state:decoded.state,message:mode+' 저장 불러오기 완료'}}catch(error){let backup=await withTimeout(readSlot('backup'),8000,'백업 읽기 시간 초과');if(!backup)throw error;let restored=await decodeSlot(backup);if(restored.migrated){await protectSource(backup);pendingMigration.add(restored.state)}await writeSlot('quarantine-'+Date.now(),raw);skipBackupOnce=true;return {state:restored.state,message:'손상 저장 보존 · 백업으로 복구'}}}
   let legacy=catalog.autoMeta?null:localGet(legacyKey);if(!legacy)return {state:null,message:'새 게임 · '+mode};let converted=await decodeSlot(legacy);await withTimeout(writeSlot('legacy-source',legacy),8000,'원본 백업 시간 초과');pendingMigration.add(converted.state);return {state:converted.state,message:'기존 세이브를 '+mode+'로 이전 준비 완료'}
  }catch(e){blocked=true;lastError=e.message;return {state:null,error:'기존 저장을 보존했습니다. 자동 저장 중지: '+e.message}}
 }
 function save(s,version,reset=false){if(typeof qaSession!=='undefined'&&qaSession)return Promise.resolve();if(blocked)return Promise.reject(Error(lastError||'저장 차단'));let raw,meta;const id=activeId,skip=skipBackupOnce;skipBackupOnce=false;try{const snapshot=GameData.snapshot(s,version,true);raw=JSON.stringify(snapshot);meta=metadata(s,snapshot.savedAt);if(pendingMigration.has(s))GameData.decode(raw)}catch(e){lastError=e.message;return Promise.reject(e)}pending++;let work=queue.catch(()=>{}).then(async()=>{await commit(await pack(raw),id,skip,meta,reset);pendingMigration.delete(s)});queue=work.finally(()=>pending--);return queue}
 function flush(){return queue}
 function exportSave(s,version){return JSON.stringify(GameData.snapshot(s,version,false))}
 async function exportBytes(s,version){
  const raw=exportSave(s,version),plain=new TextEncoder().encode(raw);
  if(typeof CompressionStream==='function'&&typeof DecompressionStream==='function'){
   try{const bytes=await transform(raw,CompressionStream);if(bytes.length<plain.length)return bytes}catch(_){}
  }
  return plain;
 }
 async function importBytes(bytes){
  return decodeSlot(bytes[0]===31&&bytes[1]===139?{encoding:'gzip-v1',bytes}:new TextDecoder().decode(bytes));
 }
 async function backupCurrent(){protectQA();await flush().catch(()=>{});let raw=await readSlot('current');if(raw)await writeSlot('manual-backup-'+Date.now(),raw)}
 async function backupSuccession(s,version){if(typeof qaSession!=='undefined'&&qaSession)return;const id=activeId;await flush();let raw=await pack(exportSave(s,version));await withTimeout(writeSlot('succession',raw,id),8000,'계승 백업 시간 초과')}
 async function restoreBackup(slot='backup'){protectQA();await flush().catch(()=>{});let raw=await readSlot(slot);if(!raw){if(slot==='succession')throw Error('계승 백업이 없습니다');raw=await readSlot('stage7-source')||await readSlot('legacy-source');if(!raw)throw Error('복구 가능한 백업이 없습니다')}let restored=await decodeSlot(raw);if(restored.migrated){await protectSource(raw);pendingMigration.add(restored.state)}let current=await readSlot('current');if(current){await writeSlot('quarantine-'+Date.now(),current);try{let currentMeta=JSON.parse(await unpack(current)),meta=GameData.context(restored.state).meta;if(currentMeta.saveId===meta.saveId&&Number.isInteger(currentMeta.revision))meta.revision=Math.max(meta.revision,currentMeta.revision)}catch(_){}}skipBackupOnce=true;blocked=false;lastError='';return restored.state}
 function allowNewGame(){blocked=false;lastError=''}
 function status(){return {mode,blocked,lastError,pending}}
 return {load,save,flush,exportSave,exportBytes,importBytes,backupCurrent,backupSuccession,restoreBackup,allowNewGame,status,slots,createSlot,cloneSlot,renameSlot,selectSlot,overwriteSlot,replaceAutosave,removeSlot};
})();

