const BUILD=115;
// Keep the game anchored to Safari's visible viewport after orientation changes.
let viewportFrame=0,viewportTimers=[];
function syncGameViewport(){viewportFrame=0;let v=window.visualViewport,root=document.documentElement;root.style.setProperty('--game-vh',Math.round(v?.height||window.innerHeight)+'px');root.style.setProperty('--game-vtop',Math.max(0,Math.round(v?.offsetTop||0))+'px')}
function queueGameViewport(){if(!viewportFrame)viewportFrame=requestAnimationFrame(syncGameViewport)}
function resetGameViewport(){for(let timer of viewportTimers)clearTimeout(timer);viewportTimers=[];const refresh=()=>{if(!document.activeElement?.matches('input,textarea,select,[contenteditable=true]'))window.scrollTo(0,0);queueGameViewport()};refresh();for(let delay of [80,250,500,900])viewportTimers.push(setTimeout(refresh,delay))}
window.addEventListener('resize',queueGameViewport);
window.addEventListener('orientationchange',resetGameViewport);
window.addEventListener('pageshow',resetGameViewport);
window.visualViewport?.addEventListener('resize',queueGameViewport);
window.visualViewport?.addEventListener('scroll',queueGameViewport);
syncGameViewport();

let checkingUpdate=false, updateAvailable=false;
async function checkUpdate(manual=false){
 if(checkingUpdate)return;checkingUpdate=true;
 const label=document.getElementById('updateStatus');
 try{
 const url=new URL('./',location.href);url.searchParams.set('_check',Date.now());
 const res=await fetch(url,{cache:'no-store'});if(!res.ok)throw Error('HTTP '+res.status);
 const html=await res.text();const match=html.match(/<meta name="game-build" content="(\d+)"/);
 if(!match)throw Error('버전 정보 없음');
 const latest=Number(match[1]);
 if(latest>BUILD){updateAvailable=true;label.textContent='새 버전 0.'+latest+' 사용 가능';document.getElementById('applyUpdate').hidden=false;document.getElementById('applyUpdate').onclick=()=>{if(cloudBusy){label.textContent='클라우드 저장 완료 후 업데이트하세요.';return}save();const next=new URL('./',location.href);next.searchParams.set('v',latest);next.searchParams.set('_refresh',Date.now());location.replace(next.href)};}
 else if(!updateAvailable)label.textContent='최신 버전입니다.';
 }catch(e){if(!updateAvailable)label.textContent='업데이트 확인 실패 · 다시 시도하세요.'}finally{checkingUpdate=false}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkUpdate()});
window.addEventListener('pageshow',()=>checkUpdate());
setInterval(()=>{if(!document.hidden)checkUpdate()},60000);

// Prevent iOS double-tap and pinch zoom while preserving ordinary taps and scrolling.
let lastTouchEnd=0;
document.addEventListener('touchend',e=>{
 const now=Date.now();
 if(now-lastTouchEnd<300 && e.cancelable && !e.target.closest('input,textarea,select')){
 e.preventDefault();
 const button=e.target.closest('button');
 if(button&&!button.disabled)button.click();
 }
 lastTouchEnd=now;
},{passive:false});
document.addEventListener('dblclick',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
for(const type of ['gesturestart','gesturechange','gestureend'])document.addEventListener(type,e=>{if(e.cancelable)e.preventDefault()},{passive:false});
$('scene').addEventListener('click',e=>{let cv=$('scene'),b=cv.getBoundingClientRect(),x=(e.clientX-b.left)*cv.width/b.width-(cv.width-480)/2,y=(e.clientY-b.top)*216/b.height,homeLayout=homeHutLayout(cv.width),dx=homeLayout.dx,dy=homeLayout.dy;if(gearActionAllowed()&&playerHitbox&&Math.abs(x-playerHitbox.x)<=playerHitbox.halfWidth&&y>=playerHitbox.y-playerHitbox.height&&y<=playerHitbox.y+6){openEquipment();return}if(s.event.type==='home'&&Math.abs(x-dx)<22&&Math.abs(y-dy)<20)openSkullDecor()});render();checkUpdate();requestAnimationFrame(function frame(t){if(!document.hidden&&t-lastFrame>=32){lastFrame=t;animTime=t/1000;advanceTravel(t);if(anim&&anim.kind==='move'&&t-anim.start>=anim.duration)anim=null;draw()}requestAnimationFrame(frame)});
