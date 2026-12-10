// state.js
const $=id=>document.getElementById(id), R=(a,b)=>Math.floor(Math.random()*(b-a+1))+a, pick=a=>a[R(0,a.length-1)], clamp=(n,a=5,b=95)=>Math.max(a,Math.min(b,n)), key='ancestral-life-v1';

function newName(sex){let pool=sex==='여'?femaleNames:maleNames;let used=new Set([s?.p,...(s?.people||[]),...(s?.kids||[]),...(s?.relatives||[]),...(s?.ancestors||[]),...(s?.familyArchive||[])].filter(Boolean).map(n=>n.name.replace(/ \(\d+\)$/,'')));let free=pool.filter(n=>!used.has(n));return pick(free.length?free:pool.filter(n=>!(s?.kids||[]).some(k=>k.name.replace(/ \(\d+\)$/,'')===n)))}
function fresh(){let sex=pick(['남','여']);return {year:0,gen:1,biome:pick(biomes),p:{name:pick(sex==='여'?femaleNames:maleNames),sex,age:gameSettings.life.adultAge,hp:gameSettings.creation.playerHp,luck:R(...gameSettings.creation.luck),power:weightedStat(),speech:weightedStat(),cunning:weightedStat(),beauty:weightedStat()},food:gameSettings.economy.initialFood,wealth:gameSettings.economy.initialWealth,fame:0,evil:0,grudge:0,chief:false,spouse:null,kids:[],ancestors:[],items:[],people:[],buildings:[],history:['한 혈통이 시작되었다.'],notice:'새로운 삶이 시작되었다.',event:{type:'home'},dead:false}}
let s,saveSequence=0,gameReady=false;let currentTab='history';
function josa(name,pair){let [a,b]=pair.split('/'),v=name.charCodeAt(name.length-1)-44032;return name+(v>=0&&v<11172&&v%28!==0?a:b)}



