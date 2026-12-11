// startup.js
// Player equipment: inventory items remain in their original pools; slot IDs are references.


function normalizeEquipment(){s.equipment??={};for(let slot of gearSlots){let i=s.items.find(i=>i.id===s.equipment[slot]&&equipmentDefs[i.gear]?.slot===slot);s.equipment[slot]=i?i.id:null}for(let i of s.warehouse||[])i.id??=s.nextItem++;let maxId=0;for(let pool of [s.items,s.warehouse||[],...s.people.map(n=>n.items||[])])for(let i of pool)maxId=Math.max(maxId,Number(i.id)||0);s.nextItem=Math.max(s.nextItem,maxId+1)}
function equippedItem(slot){let id=s.equipment?.[slot];return id==null?null:s.items.find(i=>i.id===id&&equipmentDefs[i.gear]?.slot===slot)||null}
function equipmentEffect(kind){let total=0;for(let slot of gearSlots){let i=equippedItem(slot),rank=gearRanks.indexOf(i?.rank);if(i&&rank>=0)total+=equipmentDefs[i.gear][kind]?.[rank]||0}return total}
function equipmentChanceBonus(label){if(/이주 권유/.test(label))return 0;if(/사냥/.test(label))return equipmentEffect('hunt');if(/결투|싸운다|전투|힘으로 도전/.test(label))return equipmentEffect('combat');if(/대화|설득|화술|지지 확보|청혼|구혼|결혼/.test(label))return equipmentEffect('persuade');return 0}
function damagePlayer(amount,cause=eventDeathCause(),killer=null){let loss=Math.max(0,Math.round(amount*(1-equipmentEffect('armor')/100)));s.p.hp-=loss;markPlayerFatal(cause,killer);return loss}
function chiefRareIndex(){return s.items.findIndex(i=>i.name==='조개'&&!i.gear&&!i.artifact&&!i.skull&&['황금','무지개'].includes(i.rank))}
function materialRank(roll=R(1,100)){const c=gameSettings.rewards,factor=luckFactor();return roll<=c.materialRainbowPercent*factor?'무지개':roll<=c.materialGoldCumulativePercent*factor?'황금':'일반'}
function awardMaterial(name,beast=null){let i={id:s.nextItem++,name,rank:materialRank(),history:[s.year+'년: '+s.p.name+' 사냥 부산물 획득']};if(beast)i.hide=beast;s.items.push(i);log(i.rank+' '+i.name+' 획득');queueItemAward(i);return i}
function huntingByproducts(beast=null){awardMaterial('뼈 장식');if(beast)awardMaterial(beast+' 가죽',beast)}
function materialMatches(i,def){return !!i&&!i.gear&&!i.artifact&&!i.skull&&gearRanks.includes(i.rank)&&(def.material==='맹수 가죽'?hideKinds.some(k=>i.hide===k||i.name===k+' 가죽'):i.name===def.material)}
function craftMaterials(key){let def=equipmentDefs[key];if(!def)return [];return [...s.items.map(i=>({i,source:'소지품',pool:s.items})),...(s.warehouse||[]).map(i=>({i,source:'창고',pool:s.warehouse}))].filter(o=>materialMatches(o.i,def))}
function craftMakers(key,rank){let def=equipmentDefs[key];if(!def)return [];let list=def.direct&&rank==='일반'?[{id:'self',person:s.p}]:[];if(buildingCount('작업장')>0)for(let n of facilityWorkers('workshop'))list.push({id:'npc:'+n.id,person:n});return list}
function craftingChance(person,rank){let p=Math.max(1,Math.min(basicStatCap(),Number(person.power)||1));let c=gameSettings.craft,entry=c.ranks[rank],base=entry?entry[0]+entry[1]*(p-1):0;return Math.round(base*(person.enslaved?c.slaveMultiplier:1))}
function gearActionAllowed(){return !s.dead&&s.p.hp>0&&!s.playerCaptivity&&!travel&&!anim&&!['heir','titleSuccession','war','captive','enslavedPlayer','incomingProposal'].includes(s.event.type)}
function craftAllowed(){return gearActionAllowed()&&['home','property','foodArea'].includes(s.event.type)}
function craftEquipment(key,materialId,makerId){if(resultBusy()||!craftAllowed())return false;let def=equipmentDefs[key],entry=craftMaterials(key).find(o=>String(o.i.id)===String(materialId)),maker=craftMakers(key,entry?.i.rank).find(o=>o.id===makerId);if(!def||!entry||!maker)return false;let material=entry.i,person=maker.person,prob=craftingChance(person,material.rank),success=R(1,100)<=prob;closeModal();finishWithoutYear(()=>{let idx=entry.pool.indexOf(material);if(idx<0)return;if(success){GameData.destroyItem(s,material,entry.pool);let i={id:s.nextItem++,name:def.name,rank:material.rank,gear:key,originatorId:person.fid,originYear:s.year,history:[...(material.history||[])]};if(key==='hideCape')i.hide=material.hide||hideKinds.find(k=>material.name===k+' 가죽');s.items.push(i);if(!logItemAcquisition(i,i.rank+' '+i.name+' 제작 성공',person.name+' · '+i.rank+' '+i.name+' 제작 성공 · 재료 '+material.name+' · 소유 '+s.p.name,[person.fid,s.p.fid]))i.history.push(s.year+'년: '+person.name+' 제작 · '+material.rank+' '+material.name,s.year+'년: '+s.p.name+' 소유');queueItemAward(i)}else if(R(1,100)<=gameSettings.craft.materialLossPercent){GameData.destroyItem(s,material,entry.pool);log(def.name+' 제작 실패 · '+material.name+' 소실')}else log(def.name+' 제작 실패 · 재료 유지')});openCrafting(def.slot);return true}
function setEquipment(slot,id){if(!gearActionAllowed()||!gearSlots.includes(slot))return false;if(id!=null&&!s.items.some(i=>i.id===id&&equipmentDefs[i.gear]?.slot===slot))return false;s.equipment??={};s.equipment[slot]=id;render();return true}
function gearColor(i){return i?.rank==='황금'?{a:'#805019',b:'#f4c452',c:'#fff1a1'}:i?.rank==='무지개'?{a:'#69508d',b:'#80e6df',c:'#f7a6d9'}:i?.gear?.endsWith('Ore')?{a:'#4a555e',b:'#78939d',c:'#d0e7eb'}:i?.gear?.startsWith('bone')?{a:'#786a50',b:'#cfbd96',c:'#f4ead3'}:i?.gear==='shellNecklace'?{a:'#806965',b:'#e5bfa5',c:'#fff3d4'}:{a:'#554c41',b:'#a9aea2',c:'#e1e4d7'}}
const hideColors={곰:'#805a43',늑대:'#858d8c',사자:'#c59b57',호랑이:'#cf9149',악어:'#668557',멧돼지:'#74594c'};
const gearPatterns={
 hand:['..a.a.a.a...','..b.b.b.b...','..bbbbbbb...','.abbbbbba...','.abbbbbba...','..abbbba....','...aaaa.....'],
 body:['..aa....aa..','.abbbbbbbba.','.abbbbbbbba.','..abbbbbba..','..abbbbbba..','..abbbbbba..','..aaaaaaaa..'],
 decor:['..a......a..','..a......a..','...a....a...','....a..a....','.....aa.....','.....bb.....','.....bb.....'],
 axeStone:['..abbc......','..abbbc.....','...aba......','.....a......','.....a......','.....a......','.....a......'],
 spearStone:['......c.....','.....bcb....','.....bbb....','......a.....','......a.....','......a.....','......a.....'],
 axeOre:['.abccc......','.abcccc.....','.abccca.....','.....aa.....','......a.....','......a.....','......a.....'],
 spearOre:['.....cc.....','....bccc....','....bccc....','.....bb.....','......a.....','......a.....','......a.....'],
 boneArmor:['..cc....cc..','.abcbcbcbba.','.abcbcbcbba.','..abcbcbba..','..abcbcbba..','..abcbcbba..','..aaaaaaaa..'],
 boneNecklace:['..c......c..','..c......c..','...c....c...','....c..c....','.....aa.....','.....cc.....','.....cc.....'],
 shellNecklace:['..c......c..','...c....c...','....c..c....','.....aa.....','....bccb....','....bccb....','.....bb.....'],
 hideCape:['...aaaaaa...','..abbbbbba..','..abbbbbba..','.abbbbbbbba.','.abbbbbbbba.','.abbbbbbbba.','..aaaaaaaa..'],
 hideMaterial:['.aa......aa.','.abb....bba.','..abbbbbb...','...abbbba...','..abbbbbb...','.abb....bba.','.aa......aa.']
};
function drawGearIcon(cv,i,slot){let ctx=cv.getContext('2d');ctx.clearRect(0,0,cv.width,cv.height);let colors=i?gearColor(i):{a:'#45534a',b:'#69786a',c:'#8c9989'};if(['hideCape','hideMaterial'].includes(i?.gear)&&i.rank==='일반')colors.b=hideColors[i.hide]||'#80664f';let pat=gearPatterns[i?.gear||slot];if(!pat)return;pat.forEach((line,y)=>[...line].forEach((k,x)=>{if(colors[k]){ctx.fillStyle=colors[k];ctx.fillRect(x,y+2,1,1)}}))}
function gearIcon(i,slot){let cv=document.createElement('canvas');cv.width=12;cv.height=12;cv.className='itemPixel gearPixel';drawGearIcon(cv,i,slot);return cv}
function equipmentItemText(i){let d=equipmentDefs[i.gear],rank=gearRanks.indexOf(i.rank);if(!d||rank<0)return '';return [['combat','전투','%p'],['hunt','사냥','%p'],['armor','피해 감소','%'],['persuade','설득','%p']].filter(([k])=>d[k]).map(([k,label,unit])=>label+' +'+d[k][rank]+unit).join(' · ')}
function gearModal(title){rememberScroll($('details'));$('modalTitle').textContent=title;$('settingsPanel').hidden=true;let d=$('details');d.hidden=false;d.replaceChildren();$('overlay').hidden=false;scrollRestore(d,'modal:'+title);return d}
function gearButton(root,label,fn,disabled=false){let b=document.createElement('button');b.textContent=label;b.className='gearAction';b.disabled=disabled;b.onclick=fn;root.append(b);return b}
function equipmentPanel(title,description){rememberChoices();let root=$('choices');root.replaceChildren();set(title,description);let panel=document.createElement('div');panel.className='gearPanel';root.append(panel);return panel}
function equipmentTile(i,slot,label,onClick,selected=false,disabled=false){let b=document.createElement('button');b.className='gearTile '+(selected?'gearSelected ':'')+(i?'gear-'+gearRanks.indexOf(i.rank):'');b.disabled=disabled;b.title=label;b.setAttribute('aria-label',label);b.append(i&&!i.gear?materialIcon(i):gearIcon(i,slot));if(label){let t=document.createElement('span');t.textContent=label;b.append(t)}b.onclick=onClick;return b}
const materialPatterns={'돌':['............','....aaaa....','..aabbbba...','.abbbbbcca..','.abbccccca..','..acccccca..','...aaaaaa...'],'광석':['.....aa.....','...aabbaa...','..abbbccba..','.abbcbbccba.','..abbbccba..','...abbaa....','....aa......'],'조개':['.....aa.....','...aabba....','..abbbbaa...','.abcbcbba...','.abcbcbba...','..abbbba....','....aa......'],'뼈 장식':['.aa......aa.','abbaa..aabba','.abbbaabbba.','..abbbbba...','.abbbaabbba.','abbaa..aabba','.aa......aa.']};
function materialIcon(i){if(i.hide||hideKinds.some(k=>i.name===k+' 가죽'))return gearIcon({...i,gear:'hideMaterial',hide:i.hide||hideKinds.find(k=>i.name===k+' 가죽')},'decor');let cv=document.createElement('canvas');cv.width=12;cv.height=12;cv.className='itemPixel gearPixel';let ctx=cv.getContext('2d'),colors=gearColor(i),pat=materialPatterns[i.name]||materialPatterns['돌'];pat.forEach((line,y)=>[...line].forEach((k,x)=>{if(colors[k]){ctx.fillStyle=colors[k];ctx.fillRect(x,y+2,1,1)}}));return cv}
function gearSection(panel,label){let title=document.createElement('div');title.className='gearSectionLabel';title.textContent=label;panel.append(title);let grid=document.createElement('div');grid.className='gearGrid';panel.append(grid);return grid}
function gearTabs(panel,selected,onSelect){let row=document.createElement('div');row.className='gearTabs';for(let slot of gearSlots){let i=equippedItem(slot),b=equipmentTile(i,slot,'',()=>onSelect(slot),selected===slot);b.setAttribute('aria-label',gearSlotLabels[slot]+(i?' · '+i.rank+' '+i.name:''));b.title=gearSlotLabels[slot]+(i?' · '+i.rank+' '+i.name:'');row.append(b)}panel.append(row)}
function openEquipment(slot=null,page=null){if(!gearActionAllowed())return;slot=gearSlots.includes(slot)?slot:'hand';page=page??(scrollMemory.get('gear-page:'+slot)?.top||0);scrollMemory.set('gear-page:'+slot,{top:page});let panel=equipmentPanel('장비','장비 슬롯을 선택하세요.');panel.classList.add('equipCompact');gearTabs(panel,slot,k=>openEquipment(k));let current=equippedItem(slot),items=s.items.filter(i=>equipmentDefs[i.gear]?.slot===slot),max=Math.max(0,Math.ceil(items.length/3)-1);page=Math.max(0,Math.min(max,page));scrollMemory.set('gear-page:'+slot,{top:page});let label=document.createElement('div');label.className='equipLabel';label.textContent='착용 가능 장비';panel.append(label);let grid=document.createElement('div');grid.className='equipItems';for(let i of items.slice(page*3,page*3+3))grid.append(equipmentTile(i,slot,i.rank+' '+i.name,()=>{if(setEquipment(slot,i.id))openEquipment(slot,page)},current?.id===i.id));if(!items.length){let t=document.createElement('small');t.textContent='착용 가능한 장비가 없습니다.';grid.append(t)}panel.append(grid);if(max){let nav=document.createElement('div');nav.className='equipNav';gearButton(nav,'‹',()=>openEquipment(slot,page-1),page===0);let count=document.createElement('small');count.textContent=(page+1)+' / '+(max+1);nav.append(count);gearButton(nav,'›',()=>openEquipment(slot,page+1),page===max);panel.append(nav)}let status=document.createElement('div');status.className='equipStatus';status.textContent=current?'착용 중: '+current.rank+' '+current.name+' · '+equipmentItemText(current):'착용 중인 장비 없음';panel.append(status);let footer=document.createElement('div');footer.className='equipFooter';gearButton(footer,'착용 해제',()=>{if(setEquipment(slot,null))openEquipment(slot,page)},!current);if(craftAllowed())gearButton(footer,'장비 제작',()=>openCrafting(slot));gearButton(footer,'돌아가기',leaveEquipment);panel.append(footer);restoreChoices('equipment:'+slot)}
function openCrafting(slot='hand',materialId=null,recipe=null,makerId=null,pages=null){if(!craftAllowed())return;slot=gearSlots.includes(slot)?slot:'hand';pages=pages??scrollMemory.get('craft-pages:'+slot)??{};scrollMemory.set('craft-pages:'+slot,pages);let panel=equipmentPanel('장비 제작','재료와 완성품 아이콘을 선택하세요.');panel.classList.add('craftCompact');let top=document.createElement('div');top.className='craftTop';panel.append(top);gearTabs(top,slot,k=>openCrafting(k));let recipes=Object.entries(equipmentDefs).filter(([k,d])=>d.slot===slot),pool=[...s.items.map(i=>({i,source:'소지품'})),...(s.warehouse||[]).map(i=>({i,source:'창고'}))].filter(o=>Object.values(equipmentDefs).some(d=>materialMatches(o.i,d)));let usable=o=>recipes.some(([k,d])=>materialMatches(o.i,d));pool.sort((a,b)=>Number(usable(b))-Number(usable(a))||gearRanks.indexOf(b.i.rank)-gearRanks.indexOf(a.i.rank));let materials=pool.filter(usable),entry=materials.find(o=>String(o.i.id)===String(materialId));let options=entry?recipes.filter(([k,d])=>materialMatches(entry.i,d)):[],selected=options.find(([k])=>k===recipe),makers=selected?craftMakers(recipe,entry.i.rank):[],maker=makers.find(o=>o.id===makerId)||null;if(makers.length===1)maker=makers[0];let result=selected?{gear:recipe,name:selected[1].name,rank:entry.i.rank,hide:entry.i.hide||hideKinds.find(k=>entry.i.name===k+' 가죽')}:null;
let diagram=document.createElement('div');diagram.className='craftDiagram';diagram.append(equipmentTile(entry?.i||null,slot,entry?entry.i.rank+' '+entry.i.name:'재료',()=>{},!!entry));let arrow=document.createElement('span');arrow.textContent='⇒';arrow.className='craftArrow';diagram.append(arrow,equipmentTile(result,slot,result?result.rank+' '+result.name:'완성품',()=>{},!!result));top.append(diagram);
function paged(label,key,list,make,empty){let row=document.createElement('div');row.className='craftRow';let title=document.createElement('span');title.className='gearSectionLabel';title.textContent=label;row.append(title);let grid=document.createElement('div');grid.className='craftItems';row.append(grid);let size=3,max=Math.max(0,Math.ceil(list.length/size)-1),page=Math.min(max,Math.max(0,pages[key]||0));pages[key]=page;for(let o of list.slice(page*size,page*size+size))grid.append(make(o));if(!list.length){let t=document.createElement('small');t.textContent=empty;grid.append(t)}if(max){let nav=document.createElement('div');nav.className='craftPager';for(let [label,delta] of [['‹',-1],['›',1]]){let b=document.createElement('button');b.textContent=label;b.disabled=page+delta<0||page+delta>max;b.onclick=()=>openCrafting(slot,materialId,recipe,makerId,{...pages,[key]:page+delta});nav.append(b)}let t=document.createElement('small');t.textContent=(page+1)+'/'+(max+1);nav.insertBefore(t,nav.lastChild);row.append(nav)}panel.append(row)}
if(!selected){for(let source of ['소지품','창고'])paged(source+' 재료',source,pool.filter(o=>o.source===source),o=>equipmentTile(o.i,slot,o.i.rank+' '+o.i.name,()=>openCrafting(slot,o.i.id,null,null,pages),entry?.i.id===o.i.id,!materials.includes(o)),'재료 없음');
paged('제작 가능 장비','output',options,([k,d])=>equipmentTile({gear:k,rank:entry.i.rank,name:d.name,hide:entry.i.hide||hideKinds.find(k=>entry.i.name===k+' 가죽')},slot,d.name,()=>openCrafting(slot,entry.i.id,k,null,pages),recipe===k),'재료를 선택하세요.');}
if(selected){panel.classList.add('craftConfirm');let row=document.createElement('div');row.className='craftMakerRow';let status=document.createElement('div');status.className='craftMakerStatus';status.textContent=maker?'성공 확률 '+craftingChance(maker.person,entry.i.rank)+'% · 실패 시 재료 소실 30%':'제작자를 선택하세요.';if(!makers.length)status.textContent=entry.i.rank==='일반'?'작업장 제작자 필요':'상위 등급은 작업장 제작자 필요';let summary=document.createElement('div');summary.className='craftEffectSummary';let effect=document.createElement('div');effect.className='craftEffectText';effect.textContent='착용 효과: '+equipmentItemText(result);summary.append(effect,status);row.append(summary);let buttons=document.createElement('div');buttons.className='craftMakerButtons';let choices=makers.slice();if(!choices.some(o=>o.id!=='self'))choices.push({id:'unavailable',person:null});for(let o of choices){let label=o.id==='self'?'직접 제작':o.person?'작업장 '+o.person.name:'작업장 · 배치 인원 없음';let btn=gearButton(buttons,label,()=>openCrafting(slot,entry.i.id,recipe,o.id,pages),!o.person);if(maker?.id===o.id)btn.classList.add('gearSelected')}row.append(buttons);panel.append(row)}
let footer=document.createElement('div');footer.className='craftFooter';gearButton(footer,selected?'재료 선택으로':'돌아가기',()=>selected?openCrafting(slot,materialId,null,null,pages):leaveEquipment());if(selected)gearButton(footer,'제작',()=>craftEquipment(recipe,entry.i.id,maker.id),!maker);panel.append(footer);restoreChoices('craft:'+slot)}
function earlyExploreType(roll){const [gather,hunt,meeting]=gameSettings.exploration.earlyThresholds;return roll<=gather?'gather':roll<=hunt?'hunt':roll<=meeting?'meeting':pick(['animal','trade','market','chief','ruin','rescue','danger','rival'])}

const BUILD=160;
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
$('scene').addEventListener('click',e=>{let cv=$('scene'),b=cv.getBoundingClientRect(),x=(e.clientX-b.left)*cv.width/b.width-(cv.width-480)/2,y=(e.clientY-b.top)*216/b.height,homeLayout=homeHutLayout(cv.width),dx=homeLayout.dx,dy=homeLayout.dy;if(sceneFocus){if(sceneFocus.kind!=='character'){clearSceneFocus();draw()}return}if(gearActionAllowed()&&playerHitbox&&Math.abs(x-playerHitbox.x)<=playerHitbox.halfWidth&&y>=playerHitbox.y-playerHitbox.height&&y<=playerHitbox.y+6){openEquipment();focusScene(playerHitbox.x,playerHitbox.y-playerHitbox.height/2,'character');return}if(s.event.type==='home'&&Math.abs(x-dx)<22&&Math.abs(y-dy)<20){openSkullDecor();focusScene(dx,dy);return}if(!s.dead&&!travel&&!anim&&['property','foodArea'].includes(s.event.type)){let food=s.event.type==='foodArea',types=food?['밭','가축우리']:['경비초소','창고','작업장'];for(let [i,name] of types.entries()){let cx=food?120+i*225:75+i*145;if(buildingCount(name)&&Math.abs(x-cx)<(food?85:65)&&y>= (name==='밭'?150:55)&&y<=190){let job={'밭':'farm','가축우리':'livestock','창고':'warehouse','작업장':'workshop','경비초소':'guard'}[name];focusScene(cx,145);openFacilityAssign(name,job);return}}}});



let musicContext=null,musicGain=null,musicTimer=null,musicStep=0,musicNext=0;
let musicVolume=0.35;try{musicVolume=Number(localStorage.getItem('primitive-bgm')??.35)}catch(e){}
const melody=[72,76,79,76,74,77,81,77,76,79,84,79,77,76,74,67,72,76,79,84,81,79,76,74,77,81,79,77,76,74,72,0,79,81,84,81,79,76,74,76,77,79,81,77,76,74,67,0,72,74,76,79,81,79,76,72,74,77,76,74,72,67,72,0];
const roots=[48,50,52,55,48,53,53,55,48,52,53,55,48,53,55,48];
function musicNote(m,t,d,type,vol){if(!m)return;let o=musicContext.createOscillator(),g=musicContext.createGain();o.type=type;o.frequency.value=440*Math.pow(2,(m-69)/12);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(musicGain);o.start(t);o.stop(t+d+.01)}
function musicSchedule(){if(!musicContext||musicContext.state!=='running'||document.hidden||!musicVolume)return;let now=musicContext.currentTime;if(musicNext<now)musicNext=now+.04;while(musicNext<now+.18){let i=musicStep%64,root=roots[Math.floor(i/4)];musicNote(melody[i],musicNext,.17,'square',.09);if(i%2===0)musicNote(root+(i%4===2?7:0),musicNext,.28,'triangle',.19);if(i%4===1||i%4===3)musicNote(root+24+(i%4===3?7:4),musicNext,.08,'square',.035);musicNote(i%4===0?36:96,musicNext,.035,'triangle',.055);musicStep++;musicNext+=.205}}
function startMusic(){if(!musicVolume||document.hidden)return;try{if(!musicContext){let AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;musicContext=new AC();musicGain=musicContext.createGain();musicGain.gain.value=musicVolume;musicGain.connect(musicContext.destination);musicTimer=setInterval(musicSchedule,50)}if(musicContext.state!=='running')musicContext.resume().catch(()=>{});musicSchedule()}catch(e){}}
function changeMusic(v){musicVolume=Math.max(0,Math.min(1,Number(v)));try{localStorage.setItem('primitive-bgm',String(musicVolume))}catch(e){}if(musicGain)musicGain.gain.value=musicVolume;document.getElementById('musicValue').textContent=Math.round(musicVolume*100)+'%';if(musicVolume)startMusic()}
document.getElementById('musicVolume').value=musicVolume;document.getElementById('musicValue').textContent=Math.round(musicVolume*100)+'%';
document.addEventListener('pointerdown',startMusic);document.addEventListener('touchend',startMusic);
// Retro crowd effect: independent of the music volume, and active only in the war scene.
let warSoundContext=null,warSoundGain=null,warSoundTimer=null,warSoundNext=0,warSoundActive=false,warSoundNoise=null,warSoundIndex=0;
function warCrowdBurst(t,index){let ac=warSoundContext;if(!ac||!warSoundGain)return;for(let k=0;k<4;k++){let start=t+k*.028,len=.21+(k%2)*.05,o=ac.createOscillator(),voice=ac.createGain(),formant=ac.createBiquadFilter(),root=82+k*20+(index%2)*12;o.type=k%2?'triangle':'square';o.frequency.setValueAtTime(root,start);o.frequency.linearRampToValueAtTime(root*1.48,start+.066);o.frequency.linearRampToValueAtTime(root*.84,start+len);formant.type='bandpass';formant.Q.value=.85;formant.frequency.setValueAtTime(390+k*95,start);formant.frequency.linearRampToValueAtTime(780+k*70,start+.07);formant.frequency.linearRampToValueAtTime(390,start+len);voice.gain.setValueAtTime(.001,start);voice.gain.linearRampToValueAtTime(.11,start+.035);voice.gain.exponentialRampToValueAtTime(.001,start+len);o.connect(formant);formant.connect(voice);voice.connect(warSoundGain);o.start(start);o.stop(start+len+.01)}if(warSoundNoise){let n=ac.createBufferSource(),f=ac.createBiquadFilter(),v=ac.createGain();n.buffer=warSoundNoise;f.type='bandpass';f.frequency.value=760;f.Q.value=.7;v.gain.setValueAtTime(.001,t);v.gain.linearRampToValueAtTime(.085,t+.055);v.gain.exponentialRampToValueAtTime(.001,t+.24);n.connect(f);f.connect(v);v.connect(warSoundGain);n.start(t);n.stop(t+.25)}}
function syncWarSound(){let ac=warSoundContext;if(!ac||ac.state!=='running'||!warSoundGain)return;let active=!document.hidden&&!s.dead&&s.event.type==='war',now=ac.currentTime;if(active!==warSoundActive){warSoundActive=active;warSoundGain.gain.cancelScheduledValues(now);warSoundGain.gain.setTargetAtTime(active?.28:0,now,.035);warSoundNext=now+.05}if(!active)return;if(warSoundNext<now)warSoundNext=now+.025;while(warSoundNext<now+.12){warCrowdBurst(warSoundNext,warSoundIndex++);warSoundNext+=(warSoundIndex%4===0?.46:warSoundIndex%4===2?.34:.29)}}
function unlockWarSound(){if(document.hidden)return;try{if(!warSoundContext){let AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;warSoundContext=(typeof musicContext!=='undefined'&&musicContext)||new AC();warSoundGain=warSoundContext.createGain();warSoundGain.gain.value=0;warSoundGain.connect(warSoundContext.destination);warSoundNoise=warSoundContext.createBuffer(1,Math.floor(warSoundContext.sampleRate*.3),warSoundContext.sampleRate);let data=warSoundNoise.getChannelData(0),seed=314159;for(let i=0;i<data.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;data[i]=((seed>>>8)/0x1000000)*2-1}warSoundTimer=setInterval(syncWarSound,55)}if(warSoundContext.state!=='running')warSoundContext.resume().catch(()=>{});syncWarSound()}catch(e){}}
document.addEventListener('pointerdown',unlockWarSound);document.addEventListener('touchend',unlockWarSound);document.addEventListener('visibilitychange',()=>{if(document.hidden){if(warSoundContext&&warSoundGain){warSoundGain.gain.value=0;warSoundActive=false}}else if(warSoundContext)unlockWarSound()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&musicContext)musicContext.suspend().catch(()=>{});else startMusic()});



// Four-card horizontal rail. Native touch scrolling plus desktop drag.
const choiceRails=new WeakMap(),choiceDragBound=new WeakSet();let choiceLayoutQueued=false,choiceObserver=null;
function scheduleChoiceLayout(){if(choiceLayoutQueued)return;choiceLayoutQueued=true;requestAnimationFrame(()=>{choiceLayoutQueued=false;applyChoiceLayout()})}
function bindChoiceDrag(panel){if(choiceDragBound.has(panel))return;choiceDragBound.add(panel);let drag=null,suppress=false;panel.addEventListener('pointerdown',e=>{if(!panel.classList.contains('choiceCardLayout')||e.target.closest('.choiceCardLayout')!==panel||e.pointerType!=='mouse'||e.button!==0||e.target.closest('.choiceBackFixed')||panel.scrollWidth<=panel.clientWidth)return;drag={id:e.pointerId,x:e.clientX,left:panel.scrollLeft,moved:false};suppress=false});panel.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;let dx=e.clientX-drag.x;if(!drag.moved&&Math.abs(dx)>6){drag.moved=true;panel.setPointerCapture?.(e.pointerId)}if(drag.moved){panel.scrollLeft=drag.left-dx;e.preventDefault()}});let end=e=>{if(!drag||drag.id!==e.pointerId)return;suppress=drag.moved;drag=null;if(suppress)setTimeout(()=>{suppress=false},400)};panel.addEventListener('pointerup',end);panel.addEventListener('pointercancel',end);panel.addEventListener('click',e=>{if(suppress){e.preventDefault();e.stopImmediatePropagation();suppress=false}},true)}
function applyChoiceLayout(){let root=$('choices');if(!root)return;if(choiceObserver)choiceObserver.disconnect();try{for(let b of root.querySelectorAll('button')){let back=b.textContent.trim()==='돌아가기';b.classList.toggle('choiceBackFixed',back);if(back)b.hidden=false}let containers=[root,...root.querySelectorAll('.residentList,.homeSubmenu,.residentMenuGrid,.homeMenu,.residentGiftActions,.craftFooter,.equipFooter,.gearPanel:not(.craftCompact):not(.equipCompact)')];for(let panel of containers){let children=[...panel.children],buttons=children.filter(e=>e.tagName==='BUTTON'&&!e.classList.contains('choiceBackFixed')),other=children.filter(e=>e.tagName!=='BUTTON'&&!e.classList.contains('choicePager'));for(let old of children.filter(e=>e.classList.contains('choicePager')))old.remove();if(!buttons.length||other.some(e=>e.querySelector('button'))){panel.classList.remove('choiceCardLayout');panel.style.removeProperty('--choice-rows');for(let b of buttons)b.hidden=false;continue}panel.classList.add('choiceCardLayout');let resident=panel.classList.contains('residentList'),cols=Math.min(buttons.length,resident?3:4),peek=resident&&buttons.length>3,cardWidth=peek?'calc((100% - 12px)/3.13)':'calc((100% - '+(Math.max(0,cols-1)*4)+'px)/'+cols+')';panel.style.setProperty('--choice-cols',String(cols));panel.style.setProperty('--choice-width',cardWidth);let last=choiceRails.get(panel),same=last&&last.length===buttons.length&&last.every((b,i)=>b===buttons[i]);choiceRails.set(panel,buttons);for(let [i,e] of other.entries()){e.style.gridRow=String(i+1);e.style.gridColumn='1/'+(cols+1)}for(let b of buttons){b.classList.add('choiceCard');b.hidden=false;b.style.gridRow=String(other.length+1);b.style.gridColumn=''}panel.style.setProperty('--choice-rows',[...other.map(()=> 'auto'),resident?'max-content':'minmax(0,1fr)'].join(' '));panel.scrollTop=0;if(!same)panel.scrollLeft=0;bindChoiceDrag(panel)}}finally{if(choiceObserver)choiceObserver.observe(root,{childList:true,subtree:true})}}
if(typeof MutationObserver!=='undefined'){choiceObserver=new MutationObserver(scheduleChoiceLayout);choiceObserver.observe($('choices'),{childList:true,subtree:true});if(typeof ResizeObserver!=='undefined')new ResizeObserver(scheduleChoiceLayout).observe($('choices'));window.addEventListener('resize',scheduleChoiceLayout);scheduleChoiceLayout()}

async function startGame(){let main=document.querySelector('main');if(main)main.inert=true;let loading=GameStore.load();await titleScreen(loading);$('save').textContent='저장 불러오는 중…';let result=await loading;if(!result.state&&!result.error)maskNewGame(true);s=result.state||fresh();s.statusCardState=null;gameReady=false;try{render();gameReady=true;if(!result.error){if(!result.state){await GameStore.save(s,BUILD);$('save').textContent='자동 저장 완료 · '+GameStore.status().mode;startRoulette()}else save()}}catch(e){gameReady=false;$('save').textContent='데이터 실행 오류 · 저장 중지: '+e.message}if(result.error){$('save').textContent=result.error;showSceneNotice(result.error)}if(main&&(result.state||result.error||!gameReady)){maskNewGame(false);main.inert=false}checkUpdate();requestAnimationFrame(function frame(t){if(gameReady&&!document.hidden&&t-lastFrame>=32){lastFrame=t;animTime=t/1000;advanceTravel(t);if(anim&&anim.kind==='move'&&t-anim.start>=anim.duration)anim=null;draw()}requestAnimationFrame(frame)})}
async function restoreLocalBackup(slot='backup'){
 if(qaSession)return;
 if(saveSlotBusy||cloudBusy||rouletteRunning)return;
 if(!confirm('현재 슬롯을 백업하고 이전 저장을 복구할까요?'))return;
 const main=document.querySelector('main');
 saveSlotBusy=true;
 if(main)main.inert=true;
 try{
  await GameStore.backupCurrent();
  const restored=await GameStore.restoreBackup(slot),previous=s;
  try{resetRuntimeTransition();s=restored;s.statusCardState=null;gameReady=false;render();gameReady=true;save()}
  catch(error){s=previous;gameReady=true;throw error}
  showSceneNotice('이전 저장 복구 완료');
 }catch(error){showSceneNotice('복구 실패: '+error.message)}
 finally{saveSlotBusy=false;if(main)main.inert=false}
}
function integrityReport(){let report=GameData.inspect(s),d=$('details');$('modalTitle').textContent='데이터 무결성 검사';$('settingsPanel').hidden=true;d.hidden=false;d.replaceChildren();let t=document.createElement('pre');t.style.whiteSpace='pre-wrap';t.textContent='인물 '+report.characters+'명 · 활성 '+report.active+'명 · 역사 '+report.historical+'명 · 아이템 '+report.items+'개\n오류 '+report.errors.length+'건 · 마이그레이션 충돌 '+report.conflicts.length+'건\n'+JSON.stringify({errors:report.errors,conflicts:report.conflicts},null,2);d.append(t);$('overlay').hidden=false}


let saveSlotBusy=false;
async function activateSaveState(state){
 await GameStore.replaceAutosave(state,BUILD);
 resetRuntimeTransition();
 activeInfo=null;
 gameReady=false;
 s=state||fresh();
 s.statusCardState=null;
 maskNewGame(!state);
 closeModal();
 render();
 gameReady=true;
}
async function downloadSave(state,name){
 const bytes=await GameStore.exportBytes(state,BUILD);
 const url=URL.createObjectURL(new Blob([bytes]));
 const link=document.createElement('a');link.href=url;link.download=name+(bytes[0]===31?'.gz':'.json');link.click();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function openSaveSlots(){if(qaSession){showSceneNotice('QA 중에는 세이브 관리가 차단됩니다.');return}
 const panel=gearModal('세이브 관리');
 panel.classList.add('saveSlotPanel');
 const {slots}=GameStore.slots();
 const run=async action=>{
  if(saveSlotBusy||cloudBusy||rouletteRunning)return;
  saveSlotBusy=true;
  document.querySelector('main').inert=true;
  try{await action()}catch(error){showSceneNotice('세이브 관리 실패: '+error.message)}
  finally{if(!rouletteRunning)document.querySelector('main').inert=false;saveSlotBusy=false}
 };
 gearButton(panel,'자동 저장 · 이전 백업 복구',()=>restoreLocalBackup());
 gearButton(panel,'자동 저장 · 계승 백업 복구',()=>restoreLocalBackup('succession'));
 gearButton(panel,'현재 플레이 내보내기',()=>run(()=>downloadSave(s,'현재 플레이')));
 const input=document.createElement('input');input.type='file';input.accept='.gz,.json';input.hidden=true;panel.append(input);
 gearButton(panel,'파일 가져오기',()=>input.click());
 input.onchange=()=>{const file=input.files[0];if(file)run(async()=>{const {state}=await GameStore.importBytes(new Uint8Array(await file.arrayBuffer()));const name=prompt('새 수동 저장 이름을 입력하세요. 현재 플레이로 불러오려면 현재를 입력하세요.',file.name);if(name==='현재'){if(confirm('자동 저장을 교체할까요?'))await activateSaveState(state)}else if(name?.trim()){await GameStore.createSlot(name,state,BUILD);openSaveSlots()}})};
 gearButton(panel,'새 슬롯에 수동 저장',()=>{
  const name=prompt('신규 슬롯 이름','새 혈통');
  if(name?.trim())run(async()=>{await GameStore.createSlot(name,s,BUILD);openSaveSlots()});
 });
 for(const row of slots){
  const article=document.createElement('section'),title=document.createElement('strong'),info=document.createElement('div');
  title.textContent=row.name;
  const m=row.meta;
  info.textContent=m?[m.player,m.gen+'대',m.year+'년',m.age+'세',m.era,m.culture,m.rank,m.at&&new Date(m.at).toLocaleString()].filter(Boolean).join(' · '):'저장 정보 없음';
  article.append(title,info);
  gearButton(article,'불러오기',()=>run(async()=>activateSaveState(await GameStore.selectSlot(row.id))));
  gearButton(article,'이름 변경',()=>{
   const name=prompt('슬롯 이름',row.name);
   if(name?.trim())run(async()=>{await GameStore.renameSlot(row.id,name);openSaveSlots()});
  });
  gearButton(article,'덮어쓰기',()=>{if(confirm('「'+row.name+'」에 현재 상태를 덮어쓸까요?'))run(async()=>{await GameStore.overwriteSlot(row.id,s,BUILD);openSaveSlots()})});
  gearButton(article,'내보내기',()=>run(async()=>downloadSave(await GameStore.selectSlot(row.id),row.name)));
  gearButton(article,'원격 저장',()=>cloud(true,row));
  gearButton(article,'삭제',()=>{
   if(confirm('「'+row.name+'」 수동 저장과 해당 슬롯의 백업을 삭제할까요?'))run(async()=>{await GameStore.removeSlot(row.id);openSaveSlots()});
  });
  panel.append(article);
 }
}
startGame();
