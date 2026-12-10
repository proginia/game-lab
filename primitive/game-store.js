/* Local persistence adapter. IndexedDB is preferred; legacy storage is read-only. */
const GameStore=(()=>{
 'use strict';
 const legacyKey='ancestral-life-v1',fallbackKey=legacyKey+'-schema2',dbName='ancestral-life-save',table='slots';
 const pendingMigration=new WeakSet();
 let db=null,mode='localStorage',queue=Promise.resolve(),blocked=false,skipBackupOnce=false,lastError='',pending=0;
 const localGet=k=>{try{return localStorage.getItem(k)}catch(e){throw Error('로컬 저장 접근 실패: '+e.message)}};
 function open(){return new Promise((resolve,reject)=>{if(typeof indexedDB==='undefined'){reject(Error('IndexedDB 미지원'));return}let request=indexedDB.open(dbName,1),settled=false,timer=setTimeout(()=>{if(!settled){settled=true;reject(Error('IndexedDB 연결 시간 초과'))}},5000);request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains(table))request.result.createObjectStore(table)};request.onsuccess=()=>{if(settled){request.result.close();return}settled=true;clearTimeout(timer);resolve(request.result)};request.onerror=()=>{settled=true;clearTimeout(timer);reject(request.error||Error('IndexedDB 열기 실패'))};request.onblocked=()=>{settled=true;clearTimeout(timer);reject(Error('IndexedDB 사용 중'))}})}
 function withTimeout(promise,ms,label){return new Promise((resolve,reject)=>{let timer=setTimeout(()=>reject(Error(label)),ms);promise.then(v=>{clearTimeout(timer);resolve(v)},e=>{clearTimeout(timer);reject(e)})})}
 function readSlot(name){if(!db)return Promise.resolve(localGet(name==='current'?fallbackKey:fallbackKey+'-'+name));return new Promise((resolve,reject)=>{const tx=db.transaction(table,'readonly'),req=tx.objectStore(table).get(name);req.onsuccess=()=>resolve(req.result??null);req.onerror=()=>reject(req.error||Error('데이터 읽기 실패'));tx.onabort=()=>reject(tx.error||Error('읽기 중단'))})}
 function writeSlot(name,value){if(!db){localStorage.setItem(fallbackKey+'-'+name,value);return Promise.resolve()}return new Promise((resolve,reject)=>{let tx=db.transaction(table,'readwrite');tx.objectStore(table).put(value,name);tx.oncomplete=()=>resolve();tx.onerror=tx.onabort=()=>reject(tx.error||Error('저장 중단'))})}
 function commit(raw){if(!db){let prev=localGet(fallbackKey);if(prev&&!skipBackupOnce)localStorage.setItem(fallbackKey+'-backup',prev);localStorage.setItem(fallbackKey,raw);skipBackupOnce=false;return Promise.resolve()}return new Promise((resolve,reject)=>{let tx=db.transaction(table,'readwrite'),os=tx.objectStore(table),old=os.get('current'),timer=setTimeout(()=>{try{tx.abort()}catch(_){}},12000);old.onsuccess=()=>{if(old.result&&!skipBackupOnce)os.put(old.result,'backup');os.put(raw,'current')};old.onerror=()=>{try{tx.abort()}catch(_){}};tx.oncomplete=()=>{clearTimeout(timer);skipBackupOnce=false;resolve()};tx.onerror=tx.onabort=()=>{clearTimeout(timer);reject(tx.error||Error('저장 트랜잭션 실패 또는 시간 초과'))}})}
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
 async function protectSource(raw){
  if(!(await readSlot('stage7-source')))await withTimeout(writeSlot('stage7-source',raw),8000,'변환 원본 백업 시간 초과');
 }
 async function load(){try{db=await open();mode='IndexedDB';db.onversionchange=()=>{db.close();blocked=true;lastError='저장소 버전 변경: 새로고침 필요'}}catch(e){db=null;mode='localStorage';lastError=e.message}
  try{let raw=await withTimeout(readSlot('current'),8000,'저장 읽기 시간 초과');if(!raw&&db){let fallback=localGet(fallbackKey);if(fallback)raw=fallback}if(raw){try{let decoded=await decodeSlot(raw);if(decoded.migrated){await protectSource(raw);pendingMigration.add(decoded.state)}return {state:decoded.state,message:mode+' 저장 불러오기 완료'}}catch(error){let backup=await withTimeout(readSlot('backup'),8000,'백업 읽기 시간 초과');if(!backup)throw error;let restored=await decodeSlot(backup);if(restored.migrated){await protectSource(backup);pendingMigration.add(restored.state)}await writeSlot('quarantine-'+Date.now(),raw);skipBackupOnce=true;return {state:restored.state,message:'손상 저장 보존 · 백업으로 복구'}}}
   let legacy=localGet(legacyKey);if(!legacy)return {state:null,message:'새 게임 · '+mode};let converted=await decodeSlot(legacy);await withTimeout(writeSlot('legacy-source',legacy),8000,'원본 백업 시간 초과');pendingMigration.add(converted.state);return {state:converted.state,message:'기존 세이브를 '+mode+'로 이전 준비 완료'}
  }catch(e){blocked=true;lastError=e.message;return {state:null,error:'기존 저장을 보존했습니다. 자동 저장 중지: '+e.message}}
 }
 function save(s,version){if(blocked)return Promise.reject(Error(lastError||'저장 차단'));let raw;try{raw=JSON.stringify(GameData.snapshot(s,version,true));if(pendingMigration.has(s))GameData.decode(raw)}catch(e){lastError=e.message;return Promise.reject(e)}pending++;let work=queue.catch(()=>{}).then(async()=>{await commit(await pack(raw));pendingMigration.delete(s)});queue=work.finally(()=>pending--);return queue}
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
 async function backupCurrent(){await flush().catch(()=>{});let raw=await readSlot('current');if(raw)await writeSlot('manual-backup-'+Date.now(),raw)}
 async function backupSuccession(s,version){await flush();let raw=await pack(exportSave(s,version));await withTimeout(writeSlot('succession',raw),8000,'계승 백업 시간 초과')}
 async function restoreBackup(slot='backup'){await flush().catch(()=>{});let raw=await readSlot(slot);if(!raw){if(slot==='succession')throw Error('계승 백업이 없습니다');raw=await readSlot('stage7-source')||await readSlot('legacy-source');if(!raw)throw Error('복구 가능한 백업이 없습니다')}let restored=await decodeSlot(raw);if(restored.migrated){await protectSource(raw);pendingMigration.add(restored.state)}let current=await readSlot('current');if(current){await writeSlot('quarantine-'+Date.now(),current);try{let currentMeta=JSON.parse(await unpack(current)),meta=GameData.context(restored.state).meta;if(currentMeta.saveId===meta.saveId&&Number.isInteger(currentMeta.revision))meta.revision=Math.max(meta.revision,currentMeta.revision)}catch(_){}}skipBackupOnce=true;blocked=false;lastError='';return restored.state}
 function allowNewGame(){blocked=false;lastError=''}
 function status(){return {mode,blocked,lastError,pending}}
 return {load,save,flush,exportSave,exportBytes,importBytes,backupCurrent,backupSuccession,restoreBackup,allowNewGame,status};
})();

