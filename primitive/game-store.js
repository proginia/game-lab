/* Local persistence adapter. IndexedDB is preferred; legacy storage is read-only. */
const GameStore=(()=>{
 'use strict';
 const legacyKey='ancestral-life-v1',fallbackKey=legacyKey+'-schema2',dbName='ancestral-life-save',table='slots';
 let db=null,mode='localStorage',queue=Promise.resolve(),blocked=false,skipBackupOnce=false,lastError='',pending=0;
 const localGet=k=>{try{return localStorage.getItem(k)}catch(e){throw Error('로컬 저장 접근 실패: '+e.message)}};
 function open(){return new Promise((resolve,reject)=>{if(typeof indexedDB==='undefined'){reject(Error('IndexedDB 미지원'));return}let request=indexedDB.open(dbName,1),settled=false;request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains(table))request.result.createObjectStore(table)};request.onsuccess=()=>{if(settled){request.result.close();return}settled=true;resolve(request.result)};request.onerror=()=>{settled=true;reject(request.error||Error('IndexedDB 열기 실패'))};request.onblocked=()=>{settled=true;reject(Error('IndexedDB 사용 중'))}})}
 function readSlot(name){if(!db)return Promise.resolve(localGet(name==='current'?fallbackKey:fallbackKey+'-'+name));return new Promise((resolve,reject)=>{const tx=db.transaction(table,'readonly'),req=tx.objectStore(table).get(name);req.onsuccess=()=>resolve(req.result??null);req.onerror=()=>reject(req.error||Error('데이터 읽기 실패'));tx.onabort=()=>reject(tx.error||Error('읽기 중단'))})}
 function writeSlot(name,value){if(!db){localStorage.setItem(fallbackKey+'-'+name,value);return Promise.resolve()}return new Promise((resolve,reject)=>{let tx=db.transaction(table,'readwrite');tx.objectStore(table).put(value,name);tx.oncomplete=()=>resolve();tx.onerror=tx.onabort=()=>reject(tx.error||Error('저장 중단'))})}
 function commit(raw){if(!db){let prev=localGet(fallbackKey);if(prev&&!skipBackupOnce)localStorage.setItem(fallbackKey+'-backup',prev);localStorage.setItem(fallbackKey,raw);skipBackupOnce=false;return Promise.resolve()}return new Promise((resolve,reject)=>{let tx=db.transaction(table,'readwrite'),os=tx.objectStore(table),old=os.get('current');old.onsuccess=()=>{if(old.result&&!skipBackupOnce)os.put(old.result,'backup');os.put(raw,'current')};old.onerror=()=>{try{tx.abort()}catch(_){}};tx.oncomplete=()=>{skipBackupOnce=false;resolve()};tx.onerror=tx.onabort=()=>reject(tx.error||Error('저장 트랜잭션 실패'))})}
 async function load(){try{db=await open();mode='IndexedDB';db.onversionchange=()=>{db.close();blocked=true;lastError='저장소 버전 변경: 새로고침 필요'}}catch(e){db=null;mode='localStorage';lastError=e.message}
  try{let raw=await readSlot('current');if(!raw&&db){let fallback=localGet(fallbackKey);if(fallback)raw=fallback}if(raw){try{let decoded=GameData.decode(raw);return {state:decoded.state,message:mode+' 저장 불러오기 완료'}}catch(error){let backup=await readSlot('backup');if(!backup)throw error;let restored=GameData.decode(backup);await writeSlot('quarantine-'+Date.now(),raw);skipBackupOnce=true;return {state:restored.state,message:'손상 저장 보존 · 백업으로 복구'}}}
   let legacy=localGet(legacyKey);if(!legacy)return {state:null,message:'새 게임 · '+mode};let converted=GameData.decode(legacy);await writeSlot('legacy-source',legacy);return {state:converted.state,message:'기존 세이브를 '+mode+'로 이전 준비 완료'}
  }catch(e){blocked=true;lastError=e.message;return {state:null,error:'기존 저장을 보존했습니다. 자동 저장 중지: '+e.message}}
 }
 function save(s,version){if(blocked)return Promise.reject(Error(lastError||'저장 차단'));let raw;try{raw=JSON.stringify(GameData.snapshot(s,version,true))}catch(e){lastError=e.message;return Promise.reject(e)}pending++;let work=queue.catch(()=>{}).then(()=>commit(raw));queue=work.finally(()=>pending--);return queue}
 function flush(){return queue}
 function exportSave(s,version){return JSON.stringify(GameData.snapshot(s,version,false))}
 async function backupCurrent(){await flush().catch(()=>{});let raw=await readSlot('current');if(raw)await writeSlot('manual-backup-'+Date.now(),raw)}
 async function restoreBackup(){await flush().catch(()=>{});let raw=await readSlot('backup');if(!raw){raw=await readSlot('legacy-source');if(!raw)throw Error('복구 가능한 백업이 없습니다')}let restored=GameData.decode(raw),current=await readSlot('current');if(current){await writeSlot('quarantine-'+Date.now(),current);try{let currentMeta=JSON.parse(current),meta=GameData.context(restored.state).meta;if(currentMeta.saveId===meta.saveId&&Number.isInteger(currentMeta.revision))meta.revision=Math.max(meta.revision,currentMeta.revision)}catch(_){}}skipBackupOnce=true;blocked=false;lastError='';return restored.state}
 function allowNewGame(){blocked=false;lastError=''}
 function status(){return {mode,blocked,lastError,pending}}
 return {load,save,flush,exportSave,backupCurrent,restoreBackup,allowNewGame,status};
})();
