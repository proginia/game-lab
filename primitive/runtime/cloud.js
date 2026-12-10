// cloud.js
let cloudBusy=false;
async function cloud(write){
 if(cloudBusy||saveSlotBusy)return;
 const token=$('ghToken').value.trim(), status=$('cloudStatus');
 if(!token){status.textContent='인증키를 입력하세요.';return}
 const active=GameStore.slots(),slot=active.slots.find(row=>row.id===active.active);
 let destination=null,source=s;
 if(!write){
  destination=prompt('가져올 새 슬롯의 이름을 입력하세요. 현재 슬롯 「'+(slot?.name||'기본 세이브')+'」에 덮어쓰려면 현재를 입력하세요.','원격에서 가져온 세이브');
  if(!destination?.trim())return;
  if(destination==='현재'&&!confirm('현재 슬롯 「'+slot?.name+'」을 원격 세이브로 교체할까요?'))return;
 }else if(!confirm('「'+slot?.name+'」 슬롯으로 GitHub 원격 저장을 갱신할까요?'))return;
 cloudBusy=true;status.textContent='연결 중…';
 const url='https://api.github.com/repos/proginia/game-saves/contents/primitive.json';
 const headers={Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'};
 try{
 const res=await fetch(url,{headers,cache:'no-store'});
 if(write){
 if(!res.ok&&res.status!==404)throw Error('HTTP '+res.status);
 const old=res.ok?await res.json():null;
 await GameStore.flush();const bytes=await GameStore.exportBytes(source,BUILD);
 let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
 const body={message:'Save primitive game',content:btoa(binary)};if(old)body.sha=old.sha;
 const put=await fetch(url,{method:'PUT',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify(body)});
 if(!put.ok)throw Error('HTTP '+put.status);
 status.textContent='GitHub 저장 완료';
 }else{
 if(!res.ok)throw Error('HTTP '+res.status);
 const data=await res.json(), decoded=await GameStore.importBytes(Uint8Array.from(atob(data.content.replace(/\s/g,'')),c=>c.charCodeAt(0)));
 const v=decoded.state;if(!biomes.includes(v.biome))throw Error('지원하지 않는 문명권');if(destination==='현재')await GameStore.backupCurrent();
 else {const id=await GameStore.createSlot(destination,v,BUILD);await GameStore.selectSlot(id)}
 const previous=s;try{resetRuntimeTransition();s=v;s.statusCardState=null;gameReady=false;render();gameReady=true;save();status.textContent='GitHub 불러오기 완료'}catch(err){if(GameStore.slots().active!==active.active)await GameStore.selectSlot(active.active);s=previous;gameReady=false;try{render();gameReady=true}catch(_){}throw Error('게임 데이터 실행 오류: '+err.message)}
 }
 }catch(e){status.textContent='실패: '+e.message+(String(e.message).startsWith('HTTP ')?' · 인증키와 저장소 권한을 확인하세요.':'')}finally{cloudBusy=false}
}



