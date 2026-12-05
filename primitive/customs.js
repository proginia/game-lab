const customRules=[
{key:'marriage',name:'혼인 형태',options:['일부일처','복혼 허용']},
{key:'divorce',name:'혼인 해소',options:['당사자 결정','지도자 승인']},
{key:'succession',name:'통치권 계승',options:['부족 선출','혈통 계승']},
{key:'authority',name:'지도자 권한',options:['부족 회의','지도자 중심']},
{key:'property',name:'재산 관습',options:['개인 소유','공동 소유']},
{key:'captives',name:'포로 처우',options:['석방 우선','노동 편입','부족 편입']},
{key:'theft',name:'절도 처분',options:['배상','추방']},
{key:'ritual',name:'공동체 의례',options:['조상 숭배','자연 숭배','신전 의례','전사 의례']}
];
const culturePresets={egypt:[1,1,1,1,0,1,0,2],greece:[0,0,0,0,0,2,0,2],maya:[1,1,1,1,1,1,0,2],china:[1,1,1,1,0,2,0,0],norse:[0,0,0,0,0,1,1,3]};
function canSetCustoms(){return s.era==='원시시대'&&s.chief&&s.highChief&&!s.dead&&s.event.type==='home'}
function setCustom(key,value){if(!canSetCustoms())return false;let rule=customRules.find(r=>r.key===key);if(!rule||!rule.options.includes(value))return false;if(s.customs[key]===value)return true;s.customs[key]=value;log('부족 관습 제정 · '+rule.name+': '+value);return true}
function applyCulturePreset(id){if(!canSetCustoms()||!culturePresets[id])return false;let c=cultures.find(c=>c.id===id);for(let [i,r] of customRules.entries())s.customs[r.key]=r.options[culturePresets[id][i]];s.culturePlan=id;log('부족 관습 제정 · '+c.name+' 문화 발전 방향 채택');return true}
function openCustoms(){if(!canSetCustoms())return;$('modalTitle').textContent='부족 관습';$('settingsPanel').hidden=true;let d=$('details');d.hidden=false;d.replaceChildren();let p=document.createElement('p');p.textContent='문화 발전 방향: '+(cultures.find(c=>c.id===s.culturePlan)?.name||'미정')+' · 현재는 관습 기록 단계';d.append(p);function add(label,fn){let b=document.createElement('button');b.textContent=label;b.style.cssText='display:block;width:100%;margin:6px 0';b.onclick=()=>{fn();render();openCustoms()};d.append(b)}for(let c of cultures)add(c.name+(c.biome===s.biome?' · 추천':'')+(s.culturePlan===c.id?' ✓':''),()=>{if(confirm(c.name+' 추천 관습을 일괄 적용할까요?'))applyCulturePreset(c.id)});for(let r of customRules){let label=document.createElement('p');label.textContent=r.name+' · '+(s.customs[r.key]||'미제정');d.append(label);let sel=document.createElement('select');sel.style.cssText='width:100%;padding:8px';let empty=document.createElement('option');empty.value='';empty.textContent='선택';empty.disabled=true;sel.append(empty);for(let v of r.options){let o=document.createElement('option');o.value=v;o.textContent=v;sel.append(o)}sel.value=s.customs[r.key]||'';sel.onchange=()=>{setCustom(r.key,sel.value);render();openCustoms()};d.append(sel)}$('overlay').hidden=false}
