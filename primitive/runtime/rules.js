// Pure, action-specific gates. Return the first blocking reason, or null.
const actionRules=Object.freeze({
 'FAMILY-MARRIAGE': marriageBlock,
 'FAMILY-PROPOSAL': proposalBlock,
 'FAMILY-DIVORCE': divorceBlock,
 'FAMILY-MATCH': matchBlock,
 'FAMILY-BIRTH': birthBlock,
 'FAMILY-ADOPT': adoptionBlock,
 'FAMILY-CAPTIVE-BOND': captiveBondBlock,
 'SOCIAL-REVENGE': revengeBlock,
 'SOCIAL-FORGIVE': forgiveBlock,
 'SOCIAL-CAPTIVE': captiveDispositionBlock,
 'SOCIAL-MIGRATION': migrationBlock,
 'WAR-ABDUCTION': abductionBlock,
 'WORK-ASSIGN': workBlock,
 'SUCCESSION-HEIR': heirBlock,
 'TITLE-GENDER': genderBlock,
 'TITLE-HIGH-CHIEF': highChiefBlock,
 'TITLE-DYNASTY': dynastyBlock
});
function ruleBlock(id,...args){
 const rule=Object.hasOwn(actionRules,id)?actionRules[id]:null;
 return rule?rule(...args):'unknown-action';
}
function ruleAllows(id,...args){return ruleBlock(id,...args)===null}

function marriageBlock(a,b,concubine=false){
 if(!a||!b||!a.fid||!b.fid||a.fid===b.fid)return 'invalid-parties';
 if(a.abducted||b.abducted)return 'abducted';
 const mode=doctrineValue('marriage');
 if(!kinshipAllowed(a,b))return 'kinship-doctrine';
 if(concubine&&!(mode==='첩 제도'||!mode&&b.enslaved))return 'concubine-doctrine';
 if(a.alive===false||b.alive===false||lifeAge(a)<gameSettings.life.adultAge||lifeAge(b)<gameSettings.life.adultAge||a.sex===b.sex||
    a.taken||b.taken||a===s.p&&s.p.hp<=0||b===s.p&&s.p.hp<=0)return 'party-ineligible';
 const linksA=marriagePairsFor(a),linksB=marriagePairsFor(b);
 if(linksA.some(u=>u.a===b.fid||u.b===b.fid))return 'already-linked';
 if(concubine)return linksB.length?'target-partnered':null;
 const multiple=n=>mode==='복혼 허용'||!mode&&(n===s.p&&s.chief||n.chief);
 return (multiple(a)||!linksA.some(u=>u.kind!=='첩'))&&(multiple(b)||!linksB.some(u=>u.kind!=='첩'))?null:'marriage-capacity';
}
function proposalBlock(n,concubine=false){
 if(!n||n.abducted||s.dead||s.playerCaptivity)return 'proposal-unavailable';
 const reason=marriageBlock(s.p,n,concubine);
 if(reason)return reason;
 if(!concubine&&(isKnownCaptor(n)||n.enslaved||n.captor||enemy(n)))return 'restricted-target';
 if(s.event.type==='captive'&&s.event.id===n.id)return 'resolve-captive-first';
 return null;
}
function divorceBlock(a,b){
 if(!a||!b||!marriagePairsFor(a).some(u=>u.a===b.fid||u.b===b.fid))return 'no-active-union';
 const mode=doctrineValue('divorce');
 return mode==='금지'||mode==='지도자 승인'&&!canApproveDivorce()?'divorce-doctrine':null;
}
function matchBlock(child,n){
 if(!child||!n||!s.kids.some(k=>k.fid===child.fid&&k.alive!==false)||!knownMatchCandidate(n)||n.fid===s.p.fid)return 'match-target';
 if(n.enslaved||n.captor||enemy(n)||isKnownCaptor(n))return 'restricted-target';
 return marriageBlock(child,n);
}
function birthBlock(a,b,captive=false){
 if(!a||!b||!captive&&(a.abducted||b.abducted)||a.sex===b.sex||lifeAge(a)<gameSettings.life.adultAge||lifeAge(b)<gameSettings.life.adultAge||
    a.alive===false||b.alive===false||a===s.p&&a.hp<=0||b===s.p&&b.hp<=0)return 'birth-party';
 const mother=a.sex==='여'?a:b;
 return mother.menopause&&!mother.traits?.everYoung?'menopause':null;
}
function adoptionBlock(n){
 if(!s.chief||s.dead||s.p.hp<=0)return 'adoption-authority';
 if(!n||(!n.resident&&kinCategory(s.p,n)!=='의붓자녀')||n.alive===false||n.enslaved||n.captor||enemy(n)||n.fid===s.p.fid||!(lifeAge(n)<s.p.age))return 'adoption-target';
 const roles=[s.kids,s.partners,s.relatives,s.ancestors,s.familyArchive];
 return kinCategory(s.p,n)!=='의붓자녀'&&roles.some(role=>role.some(q=>q.fid===n.fid))?'adoption-existing-family':null;
}
function captiveBondBlock(n,c,validatedFamily=false){
 if(!validatedFamily&&(!n||!n.alive||n.sex===s.p.sex||!(n.age>=gameSettings.life.adultAge)||!(s.p.age>=gameSettings.life.adultAge)))return 'captive-family-party';
 if(!c||c.married||n.abducted||s.p.abducted||n.taken||s.p.taken||s.playerCaptivity!==c||
    s.event.type!=='enslavedPlayer'||c.id!==n.id||s.year<=c.since)return 'captive-bond-context';
 return null;
}
function captiveDispositionBlock(n,disposition){
 if(!n||s.event?.type!=='captive'||s.event.id!==n.id||!GameData.characterAlive(n))return 'captive-target';
 if(disposition==='execute')return enemy(n)?null:'not-enemy';
 if(disposition==='resident')return 'raider-cannot-settle';
 if(disposition==='settle')return GameData.canLiveInVillage(s,n)?null:'settlement-ineligible';
 return disposition==='release'?null:'unknown-disposition';
}
function migrationBlock(n){
 return n&&!n.resident&&GameData.canLiveInVillage(s,n)?null:'migration-ineligible';
}
function abductionBlock(n,partnerIds){
 return n.sex==='여'&&lifeAge(n)>=gameSettings.life.adultAge&&(partnerIds.has(n.fid)||!n.menopause)?null:'abduction-target';
}
function forgiveBlock(n){
 if(!GameData.characterAlive(n)||!enemy(n)||!['배우자','첩','납치혼 배우자'].includes(marriageRelationship(s.p,n)))return 'forgive-target';
 return peopleActionContext()?null:'forgive-context';
}
function revengeBlock(n){
 if(!revengeTarget(n))return 'revenge-target';
 return peopleActionContext()?null:'revenge-context';
}
function peopleActionContext(){
 return !s.dead&&s.p.hp>0&&!travel&&!anim&&!resultBusy()&&!s.playerCaptivity&&
    ['home','property','foodArea'].includes(s.event.type);
}
function workBlock(n,job){
 if(!residentWorker(n)||!(s.chief||s.king||n.enslaved))return 'worker-ineligible';
 if(job==='guard'&&!genderEligible(n,'military'))return 'military-doctrine';
 if(!jobs().some(([id])=>id===job))return 'job-unavailable';
 const workers=facilityWorkers(job).filter(p=>p!==n);
 return workers.length<jobCapacity(job)||workers.some(p=>s.chief||s.king||p.enslaved)?null:'job-full';
}
function heirBlock(candidate){
 if(!candidate)return 'heir-missing';
 if(!eligibleHeirIdentity(candidate.n))return 'heir-ineligible';
 return candidate.pending?'heir-pending':null;
}
function genderBlock(person,role='ruler'){
 const mode=doctrineValue('gender');
 if(!mode||mode==='동등'||!['ruler','titleInheritance','military','secularOffice'].includes(role))return null;
 return (person.sex||'남')===(mode==='남성 우위'?'남':'여')?null:'gender-doctrine';
}
function highChiefBlock(){
 if(!s.chief||s.highChief)return 'high-chief-rank';
 return genderBlock(s.p)||leadershipFacilitiesBlock();
}
function dynastyBlock(){
 if(s.era!=='원시시대'||!s.highChief||!s.chief||s.dead||!(s.p.hp>0)||s.event.type!=='home'||!(s.warWins>=1))return 'dynasty-context';
 return leadershipFacilitiesBlock();
}
function leadershipFacilitiesBlock(){
 return facilityTypes.every(b=>buildingCount(b)>0)&&['warehouse','farm','livestock','workshop','guard'].every(j=>facilityWorkers(j).length>0)?null:'leadership-facilities';
}

function canApproveDivorce(){return !!(s.chief||s.highChief||s.king||s.emperor)}
