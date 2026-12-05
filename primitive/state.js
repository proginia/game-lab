const $=id=>document.getElementById(id), R=(a,b)=>Math.floor(Math.random()*(b-a+1))+a, pick=a=>a[R(0,a.length-1)], clamp=(n,a=5,b=95)=>Math.max(a,Math.min(b,n)), key='ancestral-life-v1';
const names=['아루','카이','나루','미라','세나','루아','타르','오르','이란','라나','키라','바루'], biomes=['초원','밀림','사막','해안','설원'], traits=['정직함','탐욕','용맹','신중함','친절함','야심'];
function fresh(){return {year:0,gen:1,biome:pick(biomes),p:{name:pick(names),age:18,hp:100,luck:R(0,100),power:R(3,9),speech:R(3,9),cunning:R(3,9),beauty:R(3,9)},food:12,wealth:3,fame:0,evil:0,grudge:0,chief:false,spouse:null,kids:[],ancestors:[],items:[],people:[],buildings:[],history:['한 혈통이 시작되었다.'],notice:'새로운 삶이 시작되었다.',event:{type:'home'},dead:false}}
let s;try{s=JSON.parse(localStorage.getItem(key))||fresh()}catch(e){s=fresh()}let currentTab='history';
function josa(name,pair){let [a,b]=pair.split('/'),v=name.charCodeAt(name.length-1)-44032;return name+(v>=0&&v<11172&&v%28!==0?a:b)}
