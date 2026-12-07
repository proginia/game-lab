// doctrine.js
// Main doctrine policy API. Unset doctrines preserve legacy rules.
const doctrineUnlocks={};
const hiddenDoctrines=new Set(['succession','authority','property','captives','theft','slavery','departure','murder','clergy','head','pilgrimage','sameSex','deviancy','witchcraft','clericalFunction','appointment','monasticism','sacraments']);
function genderDoctrineOptions(){let trait=s.p.sex==='여'?'여성우월주의자':'남성우월주의자';let born=Array.isArray(s.p.birthTraits)&&s.p.birthTraits.includes(trait);return born?['동등',s.p.sex==='여'?'여성 우위':'남성 우위']:[]}
function doctrineEditable(key,value){return doctrineUnlocked(key)&&(key!=='gender'||genderDoctrineOptions().includes(value))}

function doctrineUnlocked(key,era=s.era){let min=doctrineUnlocks[key];return !hiddenDoctrines.has(key)&&(!min||eras.indexOf(era)>=eras.indexOf(min))}
function doctrineValue(key){return doctrineUnlocked(key)?s.customs?.[key]||(key==='gender'?'동등':null):null}
function genderEligible(person,role='ruler'){let v=doctrineValue('gender');if(!v||v==='동등')return true;if(!['ruler','titleInheritance','military','secularOffice'].includes(role))return true;return (person.sex||'남')===(v==='남성 우위'?'남':'여')}
function normalizeFaith(){s.customs.gender??='동등';s.faith??={id:'local',name:null,deities:[],headId:null,clergyIds:[],temples:[],pilgrimageSites:[],pilgrimages:[]};s.p.faithId??=s.faith.id;}
function faithProfile(){return {id:s.faith.id,theism:doctrineValue('theism'),attitude:doctrineValue('attitude'),clergy:doctrineValue('clergy'),head:doctrineValue('head'),pilgrimage:doctrineValue('pilgrimage')}}
function faithHostility(other){if(!other||other.id===s.faith.id)return 'same';let a=doctrineValue('attitude');if(!a)return 'unset';return a==='다원주의'?'astray':a==='근본주의'?'evil':'hostile'}
function faithConversionPolicy(other){let h=faithHostility(other);return {hostility:h,conversionPressure:h==='evil'?'high':h==='hostile'?'normal':h==='astray'?'low':'none'}}
function templeAuthority(){let v=doctrineValue('clergy');return v==='신정주의'?'clergy':v==='평신도 성직'?'lay':null}
function faithHeadPolicy(){let v=doctrineValue('head');return {type:v==='영성주의'?'spiritual':v==='세속주의'?'temporal':v==='없음'?'none':null,exists:!!s.faith.headId}}
function canHoldFaithHead(person){let p=faithHeadPolicy();return !!person&&person.alive!==false&&(p.type==='spiritual'?s.faith.clergyIds.includes(person.fid):p.type==='temporal'?person.fid===s.p.fid&&s.chief:false)}
function pilgrimagePolicy(){let v=doctrineValue('pilgrimage');return {allowed:v!=='금지',required:v==='의무',encouraged:v==='권장'||v==='의무',sites:s.faith.pilgrimageSites}}

