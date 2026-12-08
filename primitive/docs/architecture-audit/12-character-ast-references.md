# 인물 속성 AST 교차 참조

정적 키 이름 후보를 모든 로드 파일에서 찾았다. 객체 키와 읽기·대입·갱신·삭제 구문을 구별했다. 동명 세계 필드와 아이템·화면 필드도 포함된다. 객체 전개, 레거시 임의 키, 동적 키의 개별 대상은 이름 일치로 확정할 수 없다. 참조 목록을 인물 별칭 전수 검증으로 해석하지 않는다.

## abducted

- game-data.js:81 isResident 참조
- runtime/info.js:17 familyTree 참조
- runtime/info.js:18 marriageCandidate 참조
- runtime/info.js:39 personMatchesFilter 참조
- runtime/world.js:46 homeAlive 참조
- runtime/world.js:71 abductFamily 대입
- runtime/world.js:72 abductedFamily 참조
- runtime/world.js:73 rescueFamily 대입
- runtime/family.js:14 heirCandidates 참조
- runtime/turns.js:27 exploreArrival 참조
- runtime/turns.js:42 captiveFamilyEvent 참조
- runtime/actions.js:11 marriagePolicy 참조
- runtime/actions.js:12 canMarry 참조
- runtime/ui.js:25 openHomePartners 참조
- runtime/ui.js:26 openHomePartner 참조
- runtime/ui.js:27 openHomeSuccession 참조
- runtime/graphics.js:68 draw 참조
- runtime/life.js:20 householdIds 참조
- runtime/life.js:53 lifeLabels 참조
- runtime/life.js:65 canBirthPair 참조
- runtime/extensions.js:20 captiveHeirCandidates 참조
- runtime/extensions.js:23 specialCaptiveHeir 객체 키
- runtime/extensions.js:23 specialCaptiveHeir 대입
- runtime/extensions.js:32 supportFather 참조

## abductionFaction

- runtime/info.js:17 familyTree 참조
- runtime/world.js:71 abductFamily 대입
- runtime/world.js:73 rescueFamily 참조
- runtime/world.js:73 rescueFamily 대입
- runtime/world.js:74 rescueMenu 참조

## abductionWasResident

- runtime/world.js:71 abductFamily 대입
- runtime/world.js:73 rescueFamily 참조
- runtime/world.js:73 rescueFamily 대입

## adoptiveParent

- runtime/info.js:6 familyGraph 참조
- runtime/info.js:12 familyGraph 참조
- runtime/info.js:14 propagateParents 참조
- runtime/info.js:17 familyTree 참조
- runtime/info.js:36 knownPeople 참조
- runtime/world.js:10 normalizeWorld 참조
- runtime/family.js:14 heirCandidates 참조
- runtime/family.js:21 familyRelationHere 참조
- runtime/family.js:24 collateralHeir 참조
- runtime/family.js:34 chooseHeir 참조
- runtime/life.js:22 independentFamily 참조
- runtime/life.js:23 familyCardClass 참조
- runtime/life.js:30 normalizeAffinity 참조
- runtime/life.js:69 adoptPerson 대입
- runtime/extensions.js:20 captiveHeirCandidates 참조
- runtime/extensions.js:23 specialCaptiveHeir 참조
- runtime/extensions.js:30 raidProxy 참조

## affection

- runtime/info.js:21 proposalProbability 참조
- runtime/world.js:10 normalizeWorld 대입
- runtime/npc.js:2 npc 객체 키
- runtime/actions.js:23 registerExistingPerson 객체 키
- runtime/actions.js:23 registerExistingPerson 참조
- runtime/life.js:30 normalizeAffinity 참조
- runtime/life.js:31 top 객체 키

## age

- game-data.js:37 addChar 참조
- runtime/state.js:5 fresh 객체 키
- runtime/info.js:6 familyGraph 객체 키
- runtime/info.js:12 familyGraph 참조
- runtime/info.js:15 familyGraph 참조
- runtime/info.js:17 familyTree 참조
- runtime/info.js:35 personDetails 참조
- runtime/info.js:36 knownPeople 객체 키
- runtime/info.js:40 peopleView 참조
- runtime/world.js:9 syncFamilyGraves 참조
- runtime/world.js:9 syncFamilyGraves 객체 키
- runtime/world.js:24 discoverArtifact 참조
- runtime/world.js:25 nearbyExplore 참조
- runtime/world.js:44 recoverNpcHealth 갱신
- runtime/world.js:44 recoverNpcHealth 참조
- runtime/npc.js:2 npc 객체 키
- runtime/npc.js:13 raidLoss 대입
- runtime/family.js:8 grow 참조
- runtime/family.js:18 inheritChiefTitle 참조
- runtime/family.js:24 collateralHeir 객체 키
- runtime/family.js:32 rememberControlledPeriod 참조
- runtime/family.js:34 chooseHeir 객체 키
- runtime/turns.js:24 explore 참조
- runtime/turns.js:41 captiveFamilyEvent 참조
- runtime/actions.js:23 registerExistingPerson 객체 키
- runtime/ui.js:10 renderStats 참조
- runtime/ui.js:15 deathPopup 참조
- runtime/ui.js:25 openHomePartners 참조
- runtime/ui.js:28 openDogManagement 참조
- runtime/ui.js:29 renderHomeMenu 참조
- runtime/ui.js:36 residentIdentity 참조
- runtime/ui.js:44 render 참조
- runtime/ui.js:58 render 객체 키
- runtime/ui.js:60 render 참조
- runtime/ui.js:65 render 참조
- runtime/ui.js:67 tab 참조
- runtime/graphics.js:61 stoneGrave 참조
- runtime/graphics.js:64 draw 참조
- runtime/graphics.js:64 draw 객체 키
- runtime/graphics.js:67 draw 참조
- runtime/graphics.js:68 draw 참조
- runtime/graphics.js:69 draw 참조
- runtime/editor.js:22 appendLifeEditor 대입
- runtime/life.js:51 lifeAge 참조
- runtime/life.js:63 advanceLife 대입
- runtime/life.js:63 advanceLife 참조
- runtime/life.js:64 applyLifeAgeDamage 참조
- runtime/life.js:67 makeLifeChildren 객체 키
- runtime/life.js:68 canAdopt 참조
- runtime/life.js:76 tryLongevityFood 참조
- runtime/extensions.js:5 playerStatusLabels 참조
- runtime/extensions.js:23 specialCaptiveHeir 객체 키
- runtime/extensions.js:24 fatherIndependenceButton 참조
- runtime/extensions.js:25 independenceFromFather 참조
- runtime/extensions.js:30 raidProxy 참조
- runtime/extensions.js:34 raidActor 참조

## alive

- game-data.js:28 addChar 대입
- game-data.js:37 addChar 참조
- game-data.js:63 attach 참조
- game-data.js:81 isResident 참조
- game-data.js:108 inspect 참조
- runtime/info.js:6 familyGraph 객체 키
- runtime/info.js:17 familyTree 참조
- runtime/info.js:18 marriageCandidate 참조
- runtime/info.js:27 personKiller 참조
- runtime/info.js:28 personDeathCause 참조
- runtime/info.js:30 controlledLifeEvents 참조
- runtime/info.js:31 revengeTarget 참조
- runtime/info.js:34 revengeButton 참조
- runtime/info.js:35 personDetails 참조
- runtime/info.js:36 knownPeople 객체 키
- runtime/info.js:39 personMatchesFilter 참조
- runtime/info.js:40 peopleView 참조
- runtime/world.js:9 syncFamilyGraves 객체 키
- runtime/world.js:9 syncFamilyGraves 참조
- runtime/world.js:10 normalizeWorld 대입
- runtime/world.js:40 hurtNpc 참조
- runtime/world.js:43 livingDogs 참조
- runtime/world.js:44 recoverNpcHealth 참조
- runtime/world.js:44 recoverNpcHealth 대입
- runtime/world.js:46 homeAlive 참조
- runtime/world.js:48 guardFight 참조
- runtime/world.js:48 guardFight 대입
- runtime/world.js:55 openFacilityAssign 참조
- runtime/world.js:64 warEnemies 참조
- runtime/world.js:72 abductedFamily 참조
- runtime/world.js:75 resolveWar 참조
- runtime/npc.js:2 npc 객체 키
- runtime/npc.js:7 partnerIsAlive 참조
- runtime/npc.js:10 normalizePartners 대입
- runtime/npc.js:10 normalizePartners 객체 키
- runtime/npc.js:11 kill 대입
- runtime/npc.js:13 raidLoss 참조
- runtime/family.js:14 heirCandidates 참조
- runtime/family.js:24 collateralHeir 객체 키
- runtime/family.js:24 collateralHeir 참조
- runtime/family.js:25 succession 대입
- runtime/family.js:25 succession 참조
- runtime/family.js:30 successionResidentDeparture 참조
- runtime/family.js:34 chooseHeir 참조
- runtime/family.js:34 chooseHeir 객체 키
- runtime/turns.js:9 syncCaptiveUnion 참조
- runtime/turns.js:15 isReturningCaptor 참조
- runtime/turns.js:17 captivityChildren 참조
- runtime/turns.js:21 raid 참조
- runtime/turns.js:27 exploreArrival 참조
- runtime/turns.js:33 capturePlayer 대입
- runtime/turns.js:36 returnFromCaptivity 참조
- runtime/turns.js:37 resolveDeadCaptor 참조
- runtime/turns.js:41 captiveFamilyEvent 참조
- runtime/turns.js:42 captiveFamilyEvent 객체 키
- runtime/actions.js:9 actualMarriagePairs 참조
- runtime/actions.js:11 marriagePolicy 참조
- runtime/actions.js:16 canMatchChild 참조
- runtime/actions.js:19 familyMarriageButtons 참조
- runtime/actions.js:23 registerExistingPerson 객체 키
- runtime/actions.js:23 registerExistingPerson 참조
- runtime/actions.js:27 loseChief 참조
- runtime/ui.js:27 openHomeSuccession 참조
- runtime/ui.js:28 openDogManagement 참조
- runtime/ui.js:46 render 참조
- runtime/ui.js:58 render 객체 키
- runtime/ui.js:67 tab 참조
- runtime/graphics.js:68 draw 참조
- runtime/era.js:10 migrationResidents 참조
- runtime/editor.js:7 editorAssign 참조
- runtime/editor.js:11 editorSpawnEvent 참조
- runtime/doctrine.js:17 canHoldFaithHead 참조
- runtime/life.js:11 giftAllowed 참조
- runtime/life.js:20 householdIds 참조
- runtime/life.js:22 independentFamily 참조
- runtime/life.js:51 lifeAge 참조
- runtime/life.js:58 mergeLifeCopies 참조
- runtime/life.js:58 mergeLifeCopies 대입
- runtime/life.js:60 normalizeLife 참조
- runtime/life.js:60 normalizeLife 대입
- runtime/life.js:63 advanceLife 참조
- runtime/life.js:63 advanceLife 대입
- runtime/life.js:65 canBirthPair 참조
- runtime/life.js:67 makeLifeChildren 객체 키
- runtime/life.js:68 canAdopt 참조
- runtime/life.js:71 ancestorBirthButtons 참조
- runtime/extensions.js:23 specialCaptiveHeir 객체 키
- runtime/extensions.js:23 specialCaptiveHeir 참조
- runtime/extensions.js:24 fatherIndependenceButton 참조
- runtime/extensions.js:25 independenceFromFather 참조
- runtime/extensions.js:32 supportFather 참조

## base

- runtime/info.js:21 proposalProbability 참조
- runtime/info.js:35 personDetails 참조
- runtime/world.js:14 distinguishNames 참조
- runtime/world.js:14 distinguishNames 객체 키
- runtime/world.js:65 warPower 참조
- runtime/world.js:71 abductFamily 참조
- runtime/family.js:5 existingBase 참조
- runtime/family.js:7 inheritedPotential 참조
- runtime/family.js:8 grow 대입
- runtime/family.js:8 grow 참조
- runtime/family.js:24 collateralHeir 객체 키
- runtime/family.js:34 chooseHeir 객체 키
- runtime/turns.js:20 raidDiagnostics 객체 키
- runtime/actions.js:23 registerExistingPerson 참조
- runtime/ui.js:14 heirStats 참조
- runtime/ui.js:34 residentStatGrid 참조
- runtime/ui.js:42 sortedResidents 참조
- runtime/ui.js:44 render 참조
- runtime/ui.js:44 render 대입
- runtime/graphics.js:36 human 참조
- runtime/editor.js:13 raidDiagnosticLines 참조
- runtime/life.js:8 newGiftPreference 참조
- runtime/life.js:16 incomingCandidate 참조
- runtime/life.js:31 top 객체 키
- runtime/life.js:67 makeLifeChildren 객체 키
- runtime/life.js:67 makeLifeChildren 참조
- runtime/life.js:69 adoptPerson 대입
- runtime/extensions.js:28 combatPower 참조

## beauty

- runtime/state.js:5 fresh 객체 키
- runtime/info.js:21 proposalProbability 참조
- runtime/world.js:71 abductFamily 참조
- runtime/npc.js:2 npc 객체 키
- runtime/turns.js:20 raidDiagnostics 참조
- runtime/turns.js:28 snapshotStats 객체 키
- runtime/turns.js:28 snapshotStats 참조
- runtime/turns.js:29 deltaLog 객체 키
- runtime/actions.js:27 loseChief 참조
- runtime/ui.js:3 residentStats 참조
- runtime/ui.js:6 renderStats 객체 키
- runtime/ui.js:9 renderStats 참조
- runtime/ui.js:12 renderStats 객체 키
- runtime/ui.js:12 renderStats 참조
- runtime/ui.js:60 render 참조
- runtime/ui.js:65 render 참조
- runtime/graphics.js:36 human 참조
- runtime/life.js:8 newGiftPreference 참조
- runtime/life.js:16 incomingCandidate 참조
- runtime/life.js:31 top 객체 키

## birthCount

- runtime/info.js:35 personDetails 참조
- runtime/life.js:52 lifeInit 대입
- runtime/life.js:52 lifeInit 참조
- runtime/life.js:58 mergeLifeCopies 대입
- runtime/life.js:58 mergeLifeCopies 참조
- runtime/life.js:60 normalizeLife 대입
- runtime/life.js:60 normalizeLife 참조
- runtime/life.js:67 makeLifeChildren 대입
- runtime/life.js:67 makeLifeChildren 참조

## birthHousehold

- runtime/turns.js:43 captiveFamilyEvent 대입
- runtime/turns.js:43 captiveFamilyEvent 참조

## birthHouseholdCurrent

- runtime/turns.js:36 returnFromCaptivity 참조
- runtime/turns.js:36 returnFromCaptivity 대입
- runtime/turns.js:43 captiveFamilyEvent 대입
- runtime/extensions.js:19 captiveHeirRoute 참조

## birthTraits

- runtime/doctrine.js:5 genderDoctrineOptions 참조

## born

- game-data.js:37 addChar 참조
- runtime/world.js:9 syncFamilyGraves 참조
- runtime/family.js:32 rememberControlledPeriod 대입
- runtime/family.js:34 chooseHeir 참조
- runtime/family.js:34 chooseHeir 대입
- runtime/turns.js:14 syncCaptivityHistory 참조
- runtime/turns.js:34 captiveEscapeBonus 참조
- runtime/ui.js:67 tab 참조
- runtime/graphics.js:68 draw 참조
- runtime/life.js:51 lifeAge 참조
- runtime/life.js:63 advanceLife 참조
- runtime/life.js:67 makeLifeChildren 객체 키
- runtime/life.js:69 adoptPerson 대입
- runtime/extensions.js:19 captiveHeirRoute 참조

## captiveAt

- game-data.js:81 isResident 참조
- runtime/world.js:46 homeAlive 참조
- runtime/family.js:14 heirCandidates 참조
- runtime/turns.js:33 capturePlayer 참조
- runtime/turns.js:36 returnFromCaptivity 참조
- runtime/turns.js:36 returnFromCaptivity 삭제
- runtime/turns.js:43 captiveFamilyEvent 대입
- runtime/life.js:20 householdIds 참조
- runtime/extensions.js:19 captiveHeirRoute 참조
- runtime/extensions.js:23 specialCaptiveHeir 객체 키

## captiveBirth

- runtime/turns.js:43 captiveFamilyEvent 대입
- runtime/extensions.js:19 captiveHeirRoute 참조

## captor

- game-data.js:81 isResident 참조
- runtime/world.js:46 homeAlive 참조
- runtime/npc.js:5 release 대입
- runtime/npc.js:13 raidLoss 대입
- runtime/family.js:14 heirCandidates 참조
- runtime/family.js:30 successionResidentDeparture 참조
- runtime/turns.js:2 tick 참조
- runtime/turns.js:16 returningCaptorRaid 참조
- runtime/turns.js:21 raid 참조
- runtime/turns.js:27 exploreArrival 참조
- runtime/actions.js:12 canMarry 참조
- runtime/actions.js:16 canMatchChild 참조
- runtime/actions.js:27 loseChief 대입
- runtime/editor.js:11 editorSpawnEvent 참조
- runtime/life.js:20 householdIds 참조
- runtime/life.js:68 canAdopt 참조
- runtime/extensions.js:20 captiveHeirCandidates 참조
- runtime/extensions.js:23 specialCaptiveHeir 대입
- runtime/extensions.js:32 supportFather 참조

## chief

- runtime/state.js:5 fresh 객체 키
- runtime/info.js:24 eventDeathCause 객체 키
- runtime/world.js:10 normalizeWorld 참조
- runtime/world.js:31 facilityBuildReason 참조
- runtime/world.js:42 annualEconomyEstimate 참조
- runtime/world.js:52 canSwapJob 참조
- runtime/world.js:53 assignFacilityJob 참조
- runtime/world.js:61 residentTitle 참조
- runtime/world.js:62 canDeclareHighChief 참조
- runtime/npc.js:2 npc 객체 키
- runtime/npc.js:19 renderResidentMenu 참조
- runtime/family.js:18 inheritChiefTitle 대입
- runtime/family.js:24 collateralHeir 참조
- runtime/family.js:24 collateralHeir 객체 키
- runtime/family.js:24 collateralHeir 대입
- runtime/family.js:29 hasInheritableTitle 참조
- runtime/family.js:31 currentControlledRank 참조
- runtime/family.js:32 rememberControlledPeriod 참조
- runtime/family.js:33 controlledAncestorMeta 참조
- runtime/family.js:34 chooseHeir 참조
- runtime/family.js:34 chooseHeir 객체 키
- runtime/family.js:34 chooseHeir 대입
- runtime/turns.js:2 tick 참조
- runtime/turns.js:20 raidDiagnostics 참조
- runtime/turns.js:27 exploreArrival 참조
- runtime/actions.js:11 marriagePolicy 참조
- runtime/actions.js:27 loseChief 대입
- runtime/ui.js:9 renderStats 참조
- runtime/ui.js:21 homeDevelopmentStage 참조
- runtime/ui.js:22 developmentMissing 참조
- runtime/ui.js:29 renderHomeMenu 객체 키
- runtime/ui.js:49 render 대입
- runtime/ui.js:61 render 대입
- runtime/ui.js:67 tab 참조
- runtime/graphics.js:5 homeHutLayout 참조
- runtime/graphics.js:5 homeHutLayout 객체 키
- runtime/graphics.js:41 human 참조
- runtime/graphics.js:64 draw 참조
- runtime/graphics.js:68 draw 참조
- runtime/graphics.js:69 draw 참조
- runtime/era.js:9 canFoundDynasty 참조
- runtime/editor.js:14 openEditor 대입
- runtime/customs.js:11 canSetCustoms 참조
- runtime/doctrine.js:17 canHoldFaithHead 참조
- runtime/life.js:68 canAdopt 참조
- runtime/extensions.js:18 resetHouseholdBase 대입

## concubine

- runtime/info.js:6 familyGraph 참조
- runtime/info.js:8 familyGraph 참조
- runtime/info.js:11 familyGraph 참조
- runtime/info.js:12 familyGraph 참조
- runtime/info.js:36 knownPeople 참조
- runtime/world.js:10 normalizeWorld 대입
- runtime/npc.js:9 familyOnlyPartner 참조
- runtime/npc.js:9 familyOnlyPartner 대입
- runtime/npc.js:10 normalizePartners 참조
- runtime/npc.js:16 residentMarriageChoices 객체 키
- runtime/npc.js:20 renderResidentMenu 참조
- runtime/npc.js:23 renderResidentMenu 참조
- runtime/family.js:24 collateralHeir 객체 키
- runtime/family.js:24 collateralHeir 참조
- runtime/family.js:34 chooseHeir 객체 키
- runtime/family.js:34 chooseHeir 참조
- runtime/turns.js:6 marriageRelationship 참조
- runtime/actions.js:9 actualMarriagePairs 참조
- runtime/actions.js:22 divorcePartner 참조
- runtime/actions.js:24 marry 대입
- runtime/actions.js:24 marry 참조
- runtime/ui.js:26 openHomePartner 참조
- runtime/graphics.js:43 human 참조
- runtime/life.js:23 familyCardClass 참조
- runtime/life.js:71 ancestorBirthButtons 참조
- runtime/extensions.js:23 specialCaptiveHeir 참조

## cunning

- runtime/state.js:5 fresh 객체 키
- runtime/world.js:10 normalizeWorld 대입
- runtime/npc.js:2 npc 객체 키
- runtime/npc.js:12 duel 참조
- runtime/turns.js:28 snapshotStats 객체 키
- runtime/turns.js:28 snapshotStats 참조
- runtime/turns.js:29 deltaLog 객체 키
- runtime/turns.js:39 escapeChance 참조
- runtime/ui.js:3 residentStats 참조
- runtime/ui.js:6 renderStats 객체 키
- runtime/ui.js:9 renderStats 참조
- runtime/ui.js:12 renderStats 객체 키
- runtime/ui.js:12 renderStats 참조
- runtime/ui.js:49 render 참조
- runtime/ui.js:58 render 참조
- runtime/ui.js:60 render 참조
- runtime/ui.js:61 render 참조
- runtime/ui.js:62 render 참조
- runtime/ui.js:63 render 참조
- runtime/ui.js:65 render 참조
- runtime/graphics.js:43 human 참조

## deathAge

- runtime/info.js:25 markDeathCause 대입
- runtime/turns.js:33 capturePlayer 삭제

## deathCause

- runtime/info.js:25 markDeathCause 참조
- runtime/info.js:25 markDeathCause 대입
- runtime/info.js:28 personDeathCause 참조
- runtime/info.js:30 controlledLifeEvents 참조
- runtime/turns.js:33 capturePlayer 삭제
- runtime/ui.js:15 deathPopup 참조

## deathYear

- runtime/info.js:25 markDeathCause 대입
- runtime/info.js:30 controlledLifeEvents 참조
- runtime/info.js:35 personDetails 참조
- runtime/turns.js:33 capturePlayer 삭제

## desiredGift

- runtime/world.js:10 normalizeWorld 참조
- runtime/life.js:9 desiredGift 참조
- runtime/life.js:9 desiredGift 대입
- runtime/life.js:12 givePreferredGift 참조
- runtime/life.js:12 givePreferredGift 대입

## emperor

- runtime/family.js:24 collateralHeir 객체 키
- runtime/family.js:24 collateralHeir 참조
- runtime/family.js:24 collateralHeir 대입
- runtime/family.js:29 hasInheritableTitle 참조
- runtime/family.js:31 currentControlledRank 참조
- runtime/family.js:32 rememberControlledPeriod 참조
- runtime/family.js:33 controlledAncestorMeta 참조
- runtime/family.js:34 chooseHeir 참조
- runtime/family.js:34 chooseHeir 객체 키
- runtime/family.js:34 chooseHeir 대입
- runtime/ui.js:21 homeDevelopmentStage 참조
- runtime/customs.js:11 canSetCustoms 참조
- runtime/extensions.js:18 resetHouseholdBase 대입
- runtime/extensions.js:22 resolveInheritedTitle 대입

## enslaved

- runtime/info.js:40 peopleView 참조
- runtime/world.js:31 facilityBuildReason 참조
- runtime/world.js:42 annualEconomyEstimate 참조
- runtime/world.js:52 canSwapJob 참조
- runtime/world.js:53 assignFacilityJob 참조
- runtime/world.js:54 facilityRecommendations 참조
- runtime/npc.js:5 release 대입
- runtime/npc.js:9 familyOnlyPartner 대입
- runtime/npc.js:13 raidLoss 참조
- runtime/npc.js:16 residentMarriageChoices 참조
- runtime/npc.js:19 renderResidentMenu 참조
- runtime/npc.js:20 renderResidentMenu 참조
- runtime/npc.js:28 renderResidentMenu 참조
- runtime/family.js:30 successionResidentDeparture 참조
- runtime/turns.js:2 tick 참조
- runtime/actions.js:11 marriagePolicy 참조
- runtime/actions.js:12 canMarry 참조
- runtime/actions.js:16 canMatchChild 참조
- runtime/ui.js:36 residentIdentity 참조
- runtime/ui.js:50 render 대입
- runtime/editor.js:6 editorResident 대입
- runtime/life.js:68 canAdopt 참조
- runtime/extensions.js:18 resetHouseholdBase 대입
- runtime/startup.js:17 craftingChance 참조

## equipment

- game-data.js:112 inspect 참조
- runtime/family.js:10 applyDeathInventoryLoss 대입
- runtime/family.js:10 applyDeathInventoryLoss 참조
- runtime/family.js:11 restoreFatalRaidEquipment 대입
- runtime/family.js:11 restoreFatalRaidEquipment 참조
- runtime/extensions.js:21 prepareExistingHomeHeir 대입
- runtime/extensions.js:23 specialCaptiveHeir 참조
- runtime/extensions.js:23 specialCaptiveHeir 대입
- runtime/extensions.js:31 npcGearEffect 참조
- runtime/startup.js:5 normalizeEquipment 대입
- runtime/startup.js:5 normalizeEquipment 참조
- runtime/startup.js:6 equippedItem 참조
- runtime/startup.js:21 setEquipment 대입
- runtime/startup.js:21 setEquipment 참조

## faction

- runtime/world.js:68 scheduleWar 객체 키
- runtime/world.js:70 startWar 참조
- runtime/world.js:70 startWar 객체 키
- runtime/world.js:71 abductFamily 참조
- runtime/world.js:75 resolveWar 참조

## faithId

- runtime/doctrine.js:11 normalizeFaith 대입

## father

- runtime/info.js:9 familyGraph 참조
- runtime/info.js:12 familyGraph 참조
- runtime/info.js:14 propagateParents 참조
- runtime/info.js:15 target 참조
- runtime/info.js:15 familyGraph 참조
- runtime/info.js:17 familyTree 참조
- runtime/info.js:36 knownPeople 참조
- runtime/world.js:10 normalizeWorld 참조
- runtime/world.js:10 normalizeWorld 대입
- runtime/family.js:12 bloodAncestors 참조
- runtime/family.js:13 bloodRelation 참조
- runtime/family.js:21 familyRelationHere 참조
- runtime/family.js:24 collateralHeir 참조
- runtime/family.js:34 chooseHeir 참조
- runtime/turns.js:11 recoverLegacyCaptors 참조
- runtime/turns.js:14 syncCaptivityHistory 참조
- runtime/turns.js:33 capturePlayer 참조
- runtime/turns.js:34 captiveEscapeBonus 참조
- runtime/turns.js:36 returnFromCaptivity 참조
- runtime/actions.js:6 kinshipDistances 참조
- runtime/life.js:21 autonomousFamilyBirths 참조
- runtime/life.js:22 independentFamily 참조
- runtime/life.js:23 familyCardClass 참조
- runtime/life.js:30 normalizeAffinity 참조
- runtime/life.js:67 makeLifeChildren 객체 키
- runtime/extensions.js:19 captiveHeirRoute 참조
- runtime/extensions.js:20 captiveHeirCandidates 참조
- runtime/extensions.js:23 specialCaptiveHeir 참조
- runtime/extensions.js:30 raidProxy 참조

## fid

- game-data.js:11 legacyIds 대입
- game-data.js:14 attach 참조
- game-data.js:17 noteBirth 참조
- game-data.js:19 addChar 참조
- game-data.js:19 addChar 대입
- game-data.js:47 uniqueRole 참조
- game-data.js:48 get 참조
- game-data.js:60 set 참조
- game-data.js:81 isResident 참조
- game-data.js:82 syncFacilities 참조
- game-data.js:86 snapshot 참조
- game-data.js:87 snapshot 참조
- game-data.js:88 snapshot 참조
- game-data.js:99 decode 참조
- game-data.js:108 inspect 참조
- game-data.js:109 inspect 참조
- game-data.js:112 inspect 참조
- runtime/info.js:6 familyGraph 참조
- runtime/info.js:6 add 참조
- runtime/info.js:8 familyGraph 참조
- runtime/info.js:9 familyGraph 참조
- runtime/info.js:11 familyGraph 참조
- runtime/info.js:12 familyGraph 참조
- runtime/info.js:13 familyGraph 참조
- runtime/info.js:14 familyGraph 참조
- runtime/info.js:14 propagateParents 참조
- runtime/info.js:15 familyGraph 참조
- runtime/info.js:17 familyTree 참조
- runtime/info.js:18 marriageCandidate 참조
- runtime/info.js:25 markDeathCause 참조
- runtime/info.js:27 personKiller 참조
- runtime/info.js:28 personDeathCause 참조
- runtime/info.js:29 chronicleEvent 참조
- runtime/info.js:30 controlledLifeEvents 참조
- runtime/info.js:31 revengeTarget 참조
- runtime/info.js:35 personDetails 참조
- runtime/info.js:36 add 참조
- runtime/info.js:36 add 객체 키
- runtime/info.js:36 knownPeople 참조
- runtime/info.js:39 personMatchesFilter 참조
- runtime/info.js:40 peopleView 참조
- runtime/world.js:9 syncFamilyGraves 참조
- runtime/world.js:9 add 참조
- runtime/world.js:9 syncFamilyGraves 객체 키
- runtime/world.js:10 normalizeWorld 대입
- runtime/world.js:10 normalizeWorld 참조
- runtime/world.js:14 distinguishNames 참조
- runtime/world.js:16 normalizeLuck 참조
- runtime/world.js:38 syncNpcHealth 참조
- runtime/world.js:45 uniquePeople 참조
- runtime/world.js:46 homeAlive 참조
- runtime/world.js:47 homeFamily 참조
- runtime/world.js:48 guardFight 참조
- runtime/world.js:54 facilityRecommendations 참조
- runtime/world.js:55 openFacilityAssign 참조
- runtime/world.js:63 warDefenders 참조
- runtime/world.js:66 warSummary 참조
- runtime/world.js:71 abductFamily 참조
- runtime/world.js:73 rescueFamily 참조
- runtime/world.js:75 resolveWar 참조
- runtime/npc.js:2 npc 대입
- runtime/npc.js:3 enemy 참조
- runtime/npc.js:6 samePartnerPerson 참조
- runtime/npc.js:10 normalizePartners 참조
- runtime/npc.js:11 kill 참조
- runtime/npc.js:13 raidLoss 참조
- runtime/npc.js:16 residentMarriageChoices 참조
- runtime/npc.js:17 residentDivorce 참조
- runtime/npc.js:27 renderResidentMenu 참조
- runtime/npc.js:29 renderResidentMenu 참조
- runtime/npc.js:33 person 참조
- runtime/family.js:10 applyDeathInventoryLoss 참조
- runtime/family.js:12 bloodAncestors 참조
- runtime/family.js:13 bloodRelation 참조
- runtime/family.js:14 heirCandidates 참조
- runtime/family.js:17 requestHeir 참조
- runtime/family.js:19 formerLeaderPartner 참조
- runtime/family.js:20 villageMembers 참조
- runtime/family.js:21 familyRelationHere 참조
- runtime/family.js:22 reclassifyVillageMembership 참조
- runtime/family.js:23 reclassifyCollateralSiblings 참조
- runtime/family.js:24 collateralHeir 참조
- runtime/family.js:30 successionResidentDeparture 참조
- runtime/family.js:32 rememberControlledPeriod 객체 키
- runtime/family.js:32 rememberControlledPeriod 참조
- runtime/family.js:33 controlledAncestorMeta 참조
- runtime/family.js:34 chooseHeir 참조
- runtime/turns.js:2 tick 참조
- runtime/turns.js:3 captorPersonId 참조
- runtime/turns.js:4 captorArchiveMatch 참조
- runtime/turns.js:6 marriageRelationship 참조
- runtime/turns.js:7 relationshipEntriesFor 참조
- runtime/turns.js:9 syncCaptiveUnion 참조
- runtime/turns.js:11 recoverLegacyCaptors 참조
- runtime/turns.js:12 captivityHistoryFor 참조
- runtime/turns.js:13 registerCaptorEnemy 참조
- runtime/turns.js:14 syncCaptivityHistory 참조
- runtime/turns.js:17 captivityChildren 참조
- runtime/turns.js:21 raid 참조
- runtime/turns.js:33 capturePlayer 참조
- runtime/turns.js:34 captiveEscapeBonus 참조
- runtime/turns.js:36 returnFromCaptivity 참조
- runtime/turns.js:42 captiveFamilyEvent 참조
- runtime/turns.js:43 captiveFamilyEvent 참조
- runtime/actions.js:6 kinshipDistances 참조
- runtime/actions.js:7 kinshipAllowed 참조
- runtime/actions.js:9 actualMarriagePairs 참조
- runtime/actions.js:10 marriagePairsFor 참조
- runtime/actions.js:11 marriagePolicy 참조
- runtime/actions.js:13 divorceAllowed 참조
- runtime/actions.js:14 endMarriage 참조
- runtime/actions.js:15 knownMatchCandidate 참조
- runtime/actions.js:16 canMatchChild 참조
- runtime/actions.js:17 matchChild 참조
- runtime/actions.js:19 familyMarriageButtons 참조
- runtime/actions.js:23 registerExistingPerson 참조
- runtime/actions.js:24 marry 참조
- runtime/ui.js:14 heirStats 참조
- runtime/ui.js:15 deathPopup 참조
- runtime/ui.js:25 openHomePartners 참조
- runtime/ui.js:42 sortedResidents 참조
- runtime/ui.js:45 render 참조
- runtime/ui.js:47 render 참조
- runtime/ui.js:65 render 참조
- runtime/graphics.js:43 human 참조
- runtime/graphics.js:68 draw 참조
- runtime/era.js:13 foundDynasty 참조
- runtime/customs.js:12 recordDoctrineChange 참조
- runtime/doctrine.js:17 canHoldFaithHead 참조
- runtime/life.js:9 desiredGift 참조
- runtime/life.js:11 giftAllowed 참조
- runtime/life.js:12 givePreferredGift 참조
- runtime/life.js:13 giftWidget 참조
- runtime/life.js:14 proposalRecord 참조
- runtime/life.js:15 markProposalRecord 참조
- runtime/life.js:16 incomingCandidate 참조
- runtime/life.js:17 rollIncomingProposal 참조
- runtime/life.js:18 showPendingProposal 참조
- runtime/life.js:18 showPendingProposal 객체 키
- runtime/life.js:19 answerIncomingProposal 참조
- runtime/life.js:20 householdIds 참조
- runtime/life.js:21 autonomousFamilyBirths 참조
- runtime/life.js:22 independentFamily 참조
- runtime/life.js:23 familyCardClass 참조
- runtime/life.js:26 affinityKey 참조
- runtime/life.js:30 normalizeAffinity 참조
- runtime/life.js:32 affinityText 참조
- runtime/life.js:60 normalizeLife 참조
- runtime/life.js:61 traitRecord 참조
- runtime/life.js:63 advanceLife 참조
- runtime/life.js:67 makeLifeChildren 참조
- runtime/life.js:67 makeLifeChildren 객체 키
- runtime/life.js:68 canAdopt 참조
- runtime/life.js:69 adoptPerson 참조
- runtime/life.js:71 ancestorBirthButtons 참조
- runtime/extensions.js:6 syncStatusCards 참조
- runtime/extensions.js:6 syncStatusCards 객체 키
- runtime/extensions.js:17 archiveDepartedVillage 참조
- runtime/extensions.js:19 captiveHeirRoute 참조
- runtime/extensions.js:20 captiveHeirCandidates 참조
- runtime/extensions.js:21 prepareExistingHomeHeir 참조
- runtime/extensions.js:23 specialCaptiveHeir 참조
- runtime/extensions.js:23 specialCaptiveHeir 객체 키
- runtime/extensions.js:24 fatherIndependenceButton 참조
- runtime/extensions.js:25 independenceFromFather 참조
- runtime/extensions.js:30 raidProxy 참조
- runtime/extensions.js:32 supportFather 참조
- runtime/extensions.js:33 prepareCombatParticipants 참조
- runtime/extensions.js:34 raidActor 참조
- runtime/extensions.js:35 battleSupport 참조
- runtime/startup.js:20 craftEquipment 참조

## finalRank

- runtime/family.js:24 collateralHeir 객체 키
- runtime/family.js:32 rememberControlledPeriod 참조
- runtime/family.js:33 controlledAncestorMeta 참조
- runtime/family.js:34 chooseHeir 객체 키
- runtime/extensions.js:23 specialCaptiveHeir 객체 키

## formerPartnerIds

- runtime/family.js:19 formerLeaderPartner 참조
- runtime/family.js:24 collateralHeir 객체 키
- runtime/family.js:34 chooseHeir 객체 키
- runtime/actions.js:9 actualMarriagePairs 참조
- runtime/actions.js:14 endMarriage 참조
- runtime/actions.js:14 endMarriage 대입
- runtime/life.js:71 ancestorBirthButtons 참조
- runtime/extensions.js:23 specialCaptiveHeir 객체 키

## generation

- game-data.js:92 snapshot 객체 키
- game-data.js:97 decode 참조
- game-data.js:109 inspect 참조
- runtime/info.js:17 familyTree 참조
- runtime/info.js:28 personDeathCause 참조
- runtime/info.js:30 controlledLifeEvents 참조
- runtime/info.js:35 personDetails 참조
- runtime/family.js:24 collateralHeir 객체 키
- runtime/family.js:32 rememberControlledPeriod 객체 키
- runtime/family.js:32 rememberControlledPeriod 참조
- runtime/family.js:33 controlledAncestorMeta 객체 키
- runtime/family.js:33 controlledAncestorMeta 참조
- runtime/family.js:34 chooseHeir 객체 키
- runtime/extensions.js:23 specialCaptiveHeir 객체 키

## highChief

- runtime/world.js:10 normalizeWorld 대입
- runtime/world.js:10 normalizeWorld 참조
- runtime/world.js:62 canDeclareHighChief 참조
- runtime/family.js:18 inheritChiefTitle 대입
- runtime/family.js:18 inheritChiefTitle 참조
- runtime/family.js:24 collateralHeir 참조
- runtime/family.js:24 collateralHeir 객체 키
- runtime/family.js:24 collateralHeir 대입
- runtime/family.js:29 hasInheritableTitle 참조
- runtime/family.js:31 currentControlledRank 참조
- runtime/family.js:32 rememberControlledPeriod 참조
- runtime/family.js:33 controlledAncestorMeta 참조
- runtime/family.js:34 chooseHeir 참조
- runtime/family.js:34 chooseHeir 객체 키
- runtime/family.js:34 chooseHeir 대입
- runtime/turns.js:2 tick 참조
- runtime/turns.js:21 raid 참조
- runtime/turns.js:27 exploreArrival 참조
- runtime/actions.js:13 divorceAllowed 참조
- runtime/actions.js:27 loseChief 대입
- runtime/ui.js:9 renderStats 참조
- runtime/ui.js:21 homeDevelopmentStage 참조
- runtime/ui.js:22 developmentMissing 참조
- runtime/ui.js:24 openHomeDevelopment 대입
- runtime/graphics.js:5 homeHutLayout 참조
- runtime/graphics.js:41 human 참조
- runtime/graphics.js:68 draw 참조
- runtime/era.js:9 canFoundDynasty 참조
- runtime/editor.js:14 openEditor 대입
- runtime/customs.js:11 canSetCustoms 참조
- runtime/extensions.js:18 resetHouseholdBase 대입

## history

- game-data.js:24 addChar 대입
- game-data.js:24 addChar 참조
- game-data.js:78 historyPush 참조
- game-data.js:79 historyRemove 참조
- game-data.js:83 syncHistory 참조
- runtime/state.js:5 fresh 객체 키
- runtime/info.js:11 familyGraph 참조
- runtime/info.js:27 personKiller 참조
- runtime/info.js:28 personDeathCause 참조
- runtime/info.js:30 controlledLifeEvents 참조
- runtime/info.js:35 personDetails 참조
- runtime/info.js:41 top 객체 키
- runtime/info.js:46 itemDetailLines 참조
- runtime/info.js:48 group 참조
- runtime/world.js:3 initLogs 참조
- runtime/world.js:3 initLogs 대입
- runtime/world.js:9 syncFamilyGraves 참조
- runtime/world.js:10 normalizeWorld 참조
- runtime/world.js:11 giveRare 객체 키
- runtime/world.js:12 transferRare 대입
- runtime/world.js:12 transferRare 참조
- runtime/world.js:24 discoverArtifact 객체 키
- runtime/world.js:80 awardSkull 객체 키
- runtime/npc.js:2 npc 객체 키
- runtime/npc.js:2 npc 참조
- runtime/npc.js:4 record 대입
- runtime/npc.js:4 record 참조
- runtime/npc.js:13 raidLoss 대입
- runtime/npc.js:13 raidLoss 참조
- runtime/npc.js:34 item 객체 키
- runtime/family.js:11 restoreFatalRaidEquipment 대입
- runtime/family.js:11 restoreFatalRaidEquipment 참조
- runtime/family.js:24 collateralHeir 대입
- runtime/family.js:24 collateralHeir 참조
- runtime/family.js:34 chooseHeir 대입
- runtime/family.js:34 chooseHeir 참조
- runtime/turns.js:2 tick 객체 키
- runtime/turns.js:9 syncCaptiveUnion 참조
- runtime/turns.js:11 recoverLegacyCaptors 참조
- runtime/turns.js:14 syncCaptivityHistory 참조
- runtime/turns.js:29 deltaLog 참조
- runtime/actions.js:15 knownMatchCandidate 참조
- runtime/actions.js:17 matchChild 대입
- runtime/actions.js:17 matchChild 참조
- runtime/actions.js:23 registerExistingPerson 객체 키
- runtime/actions.js:23 registerExistingPerson 참조
- runtime/actions.js:24 marry 대입
- runtime/actions.js:24 marry 참조
- runtime/actions.js:27 loseChief 참조
- runtime/ui.js:53 render 참조
- runtime/ui.js:60 render 참조
- runtime/ui.js:67 tab 참조
- runtime/editor.js:20 editorToggleArtifact 객체 키
- runtime/life.js:12 givePreferredGift 대입
- runtime/life.js:12 givePreferredGift 참조
- runtime/life.js:61 traitRecord 대입
- runtime/life.js:61 traitRecord 참조
- runtime/life.js:74 encounterProposal 대입
- runtime/life.js:74 encounterProposal 참조
- runtime/life.js:75 recoverEnemyItems 대입
- runtime/life.js:75 recoverEnemyItems 참조
- runtime/life.js:93 top 객체 키
- runtime/life.js:107 showResultCards 참조
- runtime/extensions.js:21 prepareExistingHomeHeir 대입
- runtime/extensions.js:21 prepareExistingHomeHeir 참조
- runtime/extensions.js:23 specialCaptiveHeir 대입
- runtime/extensions.js:23 specialCaptiveHeir 참조
- runtime/startup.js:12 awardMaterial 객체 키
- runtime/startup.js:20 craftEquipment 객체 키
- runtime/startup.js:20 craftEquipment 참조

## hp

- game-data.js:29 addChar 참조
- game-data.js:29 addChar 대입
- game-data.js:63 attach 대입
- game-data.js:81 isResident 참조
- game-data.js:88 snapshot 참조
- game-data.js:113 inspect 참조
- runtime/state.js:5 fresh 객체 키
- runtime/info.js:6 familyGraph 참조
- runtime/info.js:26 markPlayerFatal 참조
- runtime/info.js:27 personKiller 참조
- runtime/info.js:28 personDeathCause 참조
- runtime/info.js:32 canStartRevenge 참조
- runtime/info.js:36 knownPeople 참조
- runtime/info.js:39 personMatchesFilter 참조
- runtime/world.js:9 syncFamilyGraves 참조
- runtime/world.js:10 normalizeWorld 참조
- runtime/world.js:37 npcHealth 참조
- runtime/world.js:38 syncNpcHealth 대입
- runtime/world.js:38 syncNpcHealth 참조
- runtime/world.js:39 normalizeNpcHealth 대입
- runtime/world.js:40 hurtNpc 대입
- runtime/world.js:40 hurtNpc 참조
- runtime/world.js:43 livingDogs 참조
- runtime/world.js:44 recoverNpcHealth 대입
- runtime/world.js:44 recoverNpcHealth 참조
- runtime/world.js:46 homeAlive 참조
- runtime/world.js:48 guardFight 대입
- runtime/world.js:48 guardFight 참조
- runtime/world.js:69 launchScheduledWar 참조
- runtime/world.js:75 resolveWar 참조
- runtime/npc.js:2 npc 객체 키
- runtime/npc.js:11 kill 대입
- runtime/npc.js:12 duel 대입
- runtime/family.js:10 applyDeathInventoryLoss 참조
- runtime/family.js:11 restoreFatalRaidEquipment 참조
- runtime/family.js:14 heirCandidates 참조
- runtime/family.js:20 villageMembers 참조
- runtime/family.js:24 collateralHeir 참조
- runtime/family.js:24 collateralHeir 객체 키
- runtime/family.js:25 succession 참조
- runtime/family.js:26 endLine 참조
- runtime/family.js:32 rememberControlledPeriod 참조
- runtime/family.js:34 chooseHeir 참조
- runtime/family.js:34 chooseHeir 객체 키
- runtime/turns.js:2 tick 대입
- runtime/turns.js:2 tick 참조
- runtime/turns.js:21 raid 참조
- runtime/turns.js:28 snapshotStats 객체 키
- runtime/turns.js:28 snapshotStats 참조
- runtime/turns.js:29 deltaLog 객체 키
- runtime/turns.js:30 finish 참조
- runtime/turns.js:33 capturePlayer 대입
- runtime/turns.js:33 capturePlayer 참조
- runtime/turns.js:36 returnFromCaptivity 참조
- runtime/turns.js:37 resolveDeadCaptor 참조
- runtime/turns.js:38 captiveTurn 참조
- runtime/turns.js:38 captiveTurn 대입
- runtime/actions.js:9 actualMarriagePairs 참조
- runtime/actions.js:11 marriagePolicy 참조
- runtime/ui.js:9 renderStats 참조
- runtime/ui.js:12 renderStats 객체 키
- runtime/ui.js:12 renderStats 참조
- runtime/ui.js:15 deathPopup 참조
- runtime/ui.js:28 openDogManagement 참조
- runtime/ui.js:29 renderHomeMenu 참조
- runtime/ui.js:29 renderHomeMenu 대입
- runtime/ui.js:47 render 참조
- runtime/ui.js:58 render 객체 키
- runtime/graphics.js:35 human 참조
- runtime/era.js:9 canFoundDynasty 참조
- runtime/editor.js:10 editorEventAllowed 참조
- runtime/editor.js:14 openEditor 대입
- runtime/life.js:17 rollIncomingProposal 참조
- runtime/life.js:21 autonomousFamilyBirths 참조
- runtime/life.js:40 finishWithoutYear 참조
- runtime/life.js:58 mergeLifeCopies 참조
- runtime/life.js:58 mergeLifeCopies 대입
- runtime/life.js:60 normalizeLife 참조
- runtime/life.js:60 normalizeLife 대입
- runtime/life.js:63 advanceLife 참조
- runtime/life.js:63 advanceLife 대입
- runtime/life.js:64 applyLifeAgeDamage 참조
- runtime/life.js:64 applyLifeAgeDamage 대입
- runtime/life.js:65 canBirthPair 참조
- runtime/life.js:67 makeLifeChildren 객체 키
- runtime/life.js:68 canAdopt 참조
- runtime/life.js:93 top 객체 키
- runtime/life.js:101 resultIcon 객체 키
- runtime/life.js:103 flushResultCards 객체 키
- runtime/extensions.js:20 captiveHeirCandidates 참조
- runtime/extensions.js:23 specialCaptiveHeir 객체 키
- runtime/startup.js:9 damagePlayer 대입
- runtime/startup.js:18 gearActionAllowed 참조

## id

- game-definitions.js:8 top 객체 키
- game-data.js:11 legacyIds 참조
- game-data.js:16 conflict 객체 키
- game-data.js:20 addChar 참조
- game-data.js:33 addChar 참조
- game-data.js:54 attach 참조
- game-data.js:55 attach 참조
- game-data.js:56 attach 참조
- game-data.js:57 addItem 참조
- game-data.js:57 addItem 대입
- game-data.js:58 attach 참조
- game-data.js:60 set 참조
- game-data.js:64 attach 대입
- game-data.js:74 transfer 참조
- game-data.js:76 addFacility 객체 키
- game-data.js:82 syncFacilities 객체 키
- game-data.js:84 snapshot 참조
- game-data.js:85 snapshot 참조
- game-data.js:98 decode 참조
- game-data.js:104 decode 참조
- game-data.js:108 inspect 객체 키
- game-data.js:110 inspect 참조
- game-data.js:111 inspect 참조
- game-data.js:112 inspect 참조
- runtime/info.js:14 familyGraph 참조
- runtime/info.js:23 proposalButton 참조
- runtime/info.js:31 revengeTarget 참조
- runtime/info.js:33 startRevenge 객체 키
- runtime/info.js:33 startRevenge 참조
- runtime/info.js:36 add 참조
- runtime/info.js:36 knownPeople 참조
- runtime/info.js:48 group 참조
- runtime/world.js:10 normalizeWorld 객체 키
- runtime/world.js:10 normalizeWorld 참조
- runtime/world.js:10 normalizeWorld 대입
- runtime/world.js:11 giveRare 객체 키
- runtime/world.js:24 discoverArtifact 객체 키
- runtime/world.js:44 recoverNpcHealth 참조
- runtime/world.js:48 guardFight 참조
- runtime/world.js:53 assignFacilityJob 참조
- runtime/world.js:55 openFacilityAssign 참조
- runtime/world.js:64 warEnemies 참조
- runtime/world.js:70 startWar 참조
- runtime/world.js:70 startWar 객체 키
- runtime/world.js:71 abductFamily 객체 키
- runtime/world.js:71 abductFamily 참조
- runtime/world.js:75 resolveWar 참조
- runtime/world.js:80 awardSkull 객체 키
- runtime/world.js:81 displayedSkull 참조
- runtime/world.js:82 decorateSkull 참조
- runtime/world.js:83 openSkullDecor 참조
- runtime/npc.js:2 npc 객체 키
- runtime/npc.js:2 npc 참조
- runtime/npc.js:6 samePartnerPerson 참조
- runtime/npc.js:8 rememberFamilyUnion 객체 키
- runtime/npc.js:13 raidLoss 참조
- runtime/npc.js:15 residentManagementAvailable 참조
- runtime/npc.js:33 person 참조
- runtime/npc.js:34 item 객체 키
- runtime/family.js:10 applyDeathInventoryLoss 참조
- runtime/family.js:11 restoreFatalRaidEquipment 객체 키
- runtime/family.js:11 restoreFatalRaidEquipment 참조
- runtime/family.js:22 reclassifyVillageMembership 참조
- runtime/family.js:22 reclassifyVillageMembership 대입
- runtime/family.js:34 chooseHeir 참조
- runtime/turns.js:2 tick 객체 키
- runtime/turns.js:3 captorPersonId 참조
- runtime/turns.js:5 isKnownCaptor 참조
- runtime/turns.js:9 syncCaptiveUnion 객체 키
- runtime/turns.js:11 recoverLegacyCaptors 참조
- runtime/turns.js:12 captivityHistoryFor 참조
- runtime/turns.js:13 registerCaptorEnemy 참조
- runtime/turns.js:14 syncCaptivityHistory 참조
- runtime/turns.js:16 returningCaptorRaid 참조
- runtime/turns.js:16 returningCaptorRaid 객체 키
- runtime/turns.js:21 raid 참조
- runtime/turns.js:21 raid 객체 키
- runtime/turns.js:27 exploreArrival 참조
- runtime/turns.js:27 exploreArrival 대입
- runtime/turns.js:30 finish 객체 키
- runtime/turns.js:30 finish 참조
- runtime/turns.js:33 capturePlayer 객체 키
- runtime/turns.js:33 capturePlayer 참조
- runtime/turns.js:34 captiveEscapeBonus 참조
- runtime/turns.js:36 returnFromCaptivity 참조
- runtime/turns.js:37 resolveDeadCaptor 참조
- runtime/turns.js:42 captiveFamilyEvent 참조
- runtime/turns.js:43 captiveFamilyEvent 참조
- runtime/actions.js:12 canMarry 참조
- runtime/actions.js:14 endMarriage 객체 키
- runtime/actions.js:17 matchChild 참조
- runtime/actions.js:23 registerExistingPerson 참조
- runtime/actions.js:23 registerExistingPerson 객체 키
- runtime/actions.js:27 loseChief 참조
- runtime/ui.js:28 openDogManagement 참조
- runtime/ui.js:29 renderHomeMenu 참조
- runtime/ui.js:51 render 객체 키
- runtime/ui.js:51 render 참조
- runtime/ui.js:58 render 객체 키
- runtime/ui.js:64 render 참조
- runtime/ui.js:65 render 객체 키
- runtime/ui.js:65 render 참조
- runtime/graphics.js:43 human 참조
- runtime/graphics.js:68 draw 참조
- runtime/era.js:5 normalizeEra 참조
- runtime/era.js:10 migrationResidents 참조
- runtime/era.js:13 foundDynasty 참조
- runtime/era.js:14 openDynasty 참조
- runtime/editor.js:11 editorSpawnEvent 참조
- runtime/editor.js:11 editorSpawnEvent 객체 키
- runtime/editor.js:11 editorSpawnEvent 대입
- runtime/editor.js:20 editorToggleArtifact 객체 키
- runtime/customs.js:14 applyCulturePreset 참조
- runtime/customs.js:16 openCustoms 참조
- runtime/doctrine.js:11 normalizeFaith 객체 키
- runtime/doctrine.js:11 normalizeFaith 참조
- runtime/doctrine.js:12 faithProfile 객체 키
- runtime/doctrine.js:12 faithProfile 참조
- runtime/doctrine.js:13 faithHostility 참조
- runtime/life.js:20 householdIds 참조
- runtime/life.js:75 recoverEnemyItems 참조
- runtime/extensions.js:17 archiveDepartedVillage 객체 키
- runtime/extensions.js:19 captiveHeirRoute 참조
- runtime/extensions.js:21 prepareExistingHomeHeir 참조
- runtime/extensions.js:23 specialCaptiveHeir 참조
- runtime/extensions.js:25 independenceFromFather 참조
- runtime/extensions.js:30 raidProxy 참조
- runtime/extensions.js:31 npcGearEffect 참조
- runtime/extensions.js:33 prepareCombatParticipants 참조
- runtime/startup.js:5 normalizeEquipment 참조
- runtime/startup.js:5 normalizeEquipment 대입
- runtime/startup.js:6 equippedItem 참조
- runtime/startup.js:12 awardMaterial 객체 키
- runtime/startup.js:16 craftMakers 객체 키
- runtime/startup.js:16 craftMakers 참조
- runtime/startup.js:20 craftEquipment 참조
- runtime/startup.js:20 craftEquipment 객체 키
- runtime/startup.js:21 setEquipment 참조
- runtime/startup.js:49 openEquipment 참조
- runtime/startup.js:50 openCrafting 참조
- runtime/startup.js:53 openCrafting 참조
- runtime/startup.js:54 openCrafting 참조
- runtime/startup.js:55 openCrafting 참조
- runtime/startup.js:55 openCrafting 객체 키
- runtime/startup.js:56 openCrafting 참조
- runtime/startup.js:130 bindChoiceDrag 객체 키
- runtime/startup.js:130 bindChoiceDrag 참조

## independent

- game-data.js:81 isResident 참조
- runtime/info.js:17 familyTree 참조
- runtime/info.js:40 peopleView 참조
- runtime/world.js:46 homeAlive 참조
- runtime/family.js:14 heirCandidates 참조
- runtime/family.js:15 heirLabel 참조
- runtime/family.js:24 collateralHeir 객체 키
- runtime/family.js:34 chooseHeir 참조
- runtime/family.js:34 chooseHeir 객체 키
- runtime/turns.js:21 raid 참조
- runtime/turns.js:36 returnFromCaptivity 대입
- runtime/actions.js:17 matchChild 객체 키
- runtime/actions.js:17 matchChild 대입
- runtime/graphics.js:68 draw 참조
- runtime/life.js:20 householdIds 참조
- runtime/life.js:21 autonomousFamilyBirths 참조
- runtime/life.js:21 autonomousFamilyBirths 대입
- runtime/life.js:22 independentFamily 대입
- runtime/life.js:60 normalizeLife 참조
- runtime/extensions.js:18 resetHouseholdBase 대입
- runtime/extensions.js:20 captiveHeirCandidates 참조
- runtime/extensions.js:21 prepareExistingHomeHeir 대입
- runtime/extensions.js:23 specialCaptiveHeir 대입
- runtime/extensions.js:23 specialCaptiveHeir 객체 키
- runtime/extensions.js:24 fatherIndependenceButton 참조
- runtime/extensions.js:25 independenceFromFather 참조
- runtime/extensions.js:25 independenceFromFather 대입
- runtime/extensions.js:32 supportFather 참조

## items

- game-data.js:33 addChar 참조
- game-data.js:33 addChar 대입
- game-data.js:37 addChar 참조
- game-data.js:54 attach 참조
- game-data.js:54 attach 대입
- game-data.js:62 attach 참조
- game-data.js:85 snapshot 참조
- game-data.js:86 snapshot 객체 키
- game-data.js:90 snapshot 객체 키
- game-data.js:92 snapshot 객체 키
- game-data.js:97 decode 참조
- game-data.js:98 decode 참조
- game-data.js:101 decode 대입
- game-data.js:104 decode 객체 키
- game-data.js:111 inspect 참조
- game-data.js:112 inspect 참조
- game-data.js:113 inspect 객체 키
- runtime/state.js:5 fresh 객체 키
- runtime/info.js:35 personDetails 참조
- runtime/info.js:41 top 객체 키
- runtime/info.js:46 itemDetailLines 참조
- runtime/info.js:48 inventoryView 참조
- runtime/world.js:10 normalizeWorld 참조
- runtime/world.js:10 normalizeWorld 대입
- runtime/world.js:11 giveRare 참조
- runtime/world.js:12 transferRare 참조
- runtime/world.js:19 hasArtifact 참조
- runtime/world.js:24 discoverArtifact 참조
- runtime/world.js:79 skullItems 참조
- runtime/world.js:80 awardSkull 참조
- runtime/npc.js:2 npc 객체 키
- runtime/npc.js:13 raidLoss 참조
- runtime/npc.js:34 item 참조
- runtime/family.js:10 applyDeathInventoryLoss 참조
- runtime/family.js:10 applyDeathInventoryLoss 대입
- runtime/family.js:11 restoreFatalRaidEquipment 참조
- runtime/family.js:24 collateralHeir 참조
- runtime/family.js:34 chooseHeir 참조
- runtime/turns.js:2 tick 참조
- runtime/turns.js:20 raidDiagnostics 참조
- runtime/turns.js:20 raidDiagnostics 객체 키
- runtime/turns.js:27 exploreArrival 참조
- runtime/actions.js:17 matchChild 대입
- runtime/actions.js:23 registerExistingPerson 객체 키
- runtime/actions.js:23 registerExistingPerson 참조
- runtime/actions.js:24 marry 대입
- runtime/actions.js:24 marry 참조
- runtime/actions.js:27 loseChief 참조
- runtime/actions.js:28 rareIndex 참조
- runtime/ui.js:53 render 참조
- runtime/ui.js:60 render 참조
- runtime/ui.js:61 render 참조
- runtime/ui.js:65 render 참조
- runtime/ui.js:67 tab 참조
- runtime/era.js:12 migrationLossText 참조
- runtime/era.js:13 foundDynasty 참조
- runtime/editor.js:11 editorSpawnEvent 참조
- runtime/editor.js:13 raidDiagnosticLines 참조
- runtime/editor.js:19 editorArtifactExists 참조
- runtime/editor.js:20 editorToggleArtifact 참조
- runtime/editor.js:22 appendLifeEditor 참조
- runtime/life.js:10 matchingGifts 참조
- runtime/life.js:12 givePreferredGift 대입
- runtime/life.js:12 givePreferredGift 참조
- runtime/life.js:60 normalizeLife 참조
- runtime/life.js:73 giftRank 참조
- runtime/life.js:74 encounterProposal 참조
- runtime/life.js:74 encounterProposal 대입
- runtime/life.js:75 recoverEnemyItems 참조
- runtime/life.js:93 top 객체 키
- runtime/extensions.js:17 archiveDepartedVillage 객체 키
- runtime/extensions.js:17 archiveDepartedVillage 참조
- runtime/extensions.js:21 prepareExistingHomeHeir 참조
- runtime/extensions.js:23 specialCaptiveHeir 참조
- runtime/extensions.js:31 npcGearEffect 참조
- runtime/startup.js:5 normalizeEquipment 참조
- runtime/startup.js:6 equippedItem 참조
- runtime/startup.js:10 chiefRareIndex 참조
- runtime/startup.js:12 awardMaterial 참조
- runtime/startup.js:15 craftMaterials 참조
- runtime/startup.js:20 craftEquipment 참조
- runtime/startup.js:21 setEquipment 참조
- runtime/startup.js:49 openEquipment 참조
- runtime/startup.js:50 openCrafting 참조
- runtime/startup.js:136 integrityReport 참조

## job

- game-data.js:82 syncFacilities 참조
- game-data.js:108 inspect 참조
- runtime/world.js:10 normalizeWorld 참조
- runtime/world.js:10 normalizeWorld 대입
- runtime/world.js:31 facilityBuildReason 참조
- runtime/world.js:36 facilityWorkers 참조
- runtime/world.js:42 annualEconomyEstimate 참조
- runtime/world.js:53 assignFacilityJob 참조
- runtime/world.js:53 assignFacilityJob 대입
- runtime/world.js:54 facilityRecommendations 참조
- runtime/world.js:55 openFacilityAssign 참조
- runtime/world.js:59 enforceFacilityCapacity 참조
- runtime/world.js:59 enforceFacilityCapacity 대입
- runtime/npc.js:5 release 대입
- runtime/npc.js:9 familyOnlyPartner 대입
- runtime/npc.js:11 kill 대입
- runtime/npc.js:18 residentFacilityChoices 객체 키
- runtime/npc.js:21 renderResidentMenu 참조
- runtime/npc.js:22 renderResidentMenu 참조
- runtime/family.js:22 reclassifyVillageMembership 대입
- runtime/family.js:22 reclassifyVillageMembership 참조
- runtime/family.js:24 collateralHeir 객체 키
- runtime/family.js:25 succession 대입
- runtime/family.js:30 successionResidentDeparture 대입
- runtime/family.js:32 rememberControlledPeriod 대입
- runtime/family.js:34 chooseHeir 대입
- runtime/turns.js:2 tick 대입
- runtime/turns.js:2 tick 참조
- runtime/turns.js:36 returnFromCaptivity 대입
- runtime/ui.js:37 residentJobLabel 참조
- runtime/ui.js:50 render 대입
- runtime/ui.js:60 render 대입
- runtime/graphics.js:68 draw 참조
- runtime/era.js:13 foundDynasty 대입
- runtime/editor.js:6 editorResident 대입
- runtime/editor.js:7 editorAssign 참조
- runtime/editor.js:7 editorAssign 대입
- runtime/life.js:22 independentFamily 대입
- runtime/life.js:60 normalizeLife 대입
- runtime/life.js:63 advanceLife 대입
- runtime/life.js:69 adoptPerson 대입
- runtime/extensions.js:18 resetHouseholdBase 대입

## joinedByMigration

- runtime/ui.js:60 render 대입

## killerFid

- runtime/info.js:25 markDeathCause 대입
- runtime/info.js:27 personKiller 참조
- runtime/turns.js:33 capturePlayer 삭제

## killerName

- runtime/info.js:25 markDeathCause 참조
- runtime/info.js:25 markDeathCause 대입
- runtime/info.js:27 personKiller 참조
- runtime/turns.js:33 capturePlayer 삭제

## king

- runtime/info.js:20 proposalLabel 참조
- runtime/info.js:22 submitProposal 참조
- runtime/info.js:23 proposalButton 참조
- runtime/world.js:31 facilityBuildReason 참조
- runtime/world.js:52 canSwapJob 참조
- runtime/world.js:53 assignFacilityJob 참조
- runtime/world.js:61 residentTitle 참조
- runtime/world.js:68 scheduleWar 참조
- runtime/world.js:70 startWar 참조
- runtime/npc.js:19 renderResidentMenu 참조
- runtime/npc.js:23 renderResidentMenu 참조
- runtime/family.js:24 collateralHeir 객체 키
- runtime/family.js:24 collateralHeir 참조
- runtime/family.js:24 collateralHeir 대입
- runtime/family.js:29 hasInheritableTitle 참조
- runtime/family.js:31 currentControlledRank 참조
- runtime/family.js:32 rememberControlledPeriod 참조
- runtime/family.js:33 controlledAncestorMeta 참조
- runtime/family.js:34 chooseHeir 참조
- runtime/family.js:34 chooseHeir 대입
- runtime/family.js:34 chooseHeir 객체 키
- runtime/actions.js:13 divorceAllowed 참조
- runtime/actions.js:21 royalMarriage 참조
- runtime/ui.js:9 renderStats 참조
- runtime/ui.js:21 homeDevelopmentStage 참조
- runtime/ui.js:60 render 참조
- runtime/graphics.js:5 homeHutLayout 참조
- runtime/graphics.js:68 draw 참조
- runtime/era.js:5 normalizeEra 대입
- runtime/era.js:13 foundDynasty 대입
- runtime/customs.js:11 canSetCustoms 참조
- runtime/extensions.js:18 resetHouseholdBase 대입
- runtime/extensions.js:22 resolveInheritedTitle 대입

## lastAutoBirthYear

- runtime/life.js:21 autonomousFamilyBirths 참조
- runtime/life.js:21 autonomousFamilyBirths 대입

## lastMenopauseYear

- runtime/life.js:63 advanceLife 참조
- runtime/life.js:63 advanceLife 대입

## latentTraits

- runtime/editor.js:17 editorToggleTrait 참조
- runtime/editor.js:18 editorToggleLatent 참조
- runtime/editor.js:22 appendLifeEditor 참조
- runtime/life.js:52 lifeInit 대입
- runtime/life.js:52 lifeInit 참조
- runtime/life.js:58 mergeLifeCopies 대입
- runtime/life.js:58 mergeLifeCopies 참조
- runtime/life.js:62 lifeGain 참조
- runtime/life.js:66 inheritLife 참조
- runtime/life.js:67 makeLifeChildren 객체 키
- runtime/life.js:67 makeLifeChildren 참조

## legitimate

- runtime/family.js:27 legitimateChild 참조
- runtime/family.js:28 legitimizeChild 참조
- runtime/family.js:28 legitimizeChild 대입
- runtime/ui.js:27 openHomeSuccession 참조
- runtime/life.js:67 makeLifeChildren 객체 키
- runtime/life.js:69 adoptPerson 대입

## luck

- game-data.js:14 attach 참조
- game-data.js:46 attach 대입
- runtime/state.js:5 fresh 객체 키
- runtime/info.js:35 personDetails 참조
- runtime/world.js:16 normalizeLuck 참조
- runtime/world.js:16 normalizeLuck 대입
- runtime/world.js:21 effectiveLuck 참조
- runtime/npc.js:2 npc 객체 키
- runtime/turns.js:20 raidDiagnostics 객체 키
- runtime/ui.js:3 residentStats 참조
- runtime/ui.js:6 renderStats 객체 키
- runtime/ui.js:12 renderStats 객체 키
- runtime/ui.js:14 heirStats 참조
- runtime/editor.js:13 raidDiagnosticLines 참조
- runtime/life.js:67 makeLifeChildren 객체 키
- runtime/extensions.js:14 startRoulette 참조
- runtime/extensions.js:36 raidProbability 참조

## menopause

- runtime/world.js:71 abductFamily 참조
- runtime/editor.js:22 appendLifeEditor 참조
- runtime/editor.js:22 appendLifeEditor 대입
- runtime/life.js:52 lifeInit 대입
- runtime/life.js:52 lifeInit 참조
- runtime/life.js:53 lifeLabels 참조
- runtime/life.js:58 mergeLifeCopies 대입
- runtime/life.js:58 mergeLifeCopies 참조
- runtime/life.js:63 advanceLife 참조
- runtime/life.js:63 advanceLife 대입
- runtime/life.js:65 canBirthPair 참조
- runtime/life.js:76 tryLongevityFood 참조
- runtime/life.js:76 tryLongevityFood 대입

## metCount

- runtime/turns.js:27 exploreArrival 대입
- runtime/turns.js:27 exploreArrival 참조
- runtime/actions.js:15 knownMatchCandidate 참조

## mother

- game-data.js:37 addChar 참조
- runtime/info.js:9 familyGraph 참조
- runtime/info.js:12 familyGraph 참조
- runtime/info.js:14 propagateParents 참조
- runtime/info.js:15 target 참조
- runtime/info.js:15 familyGraph 참조
- runtime/info.js:17 familyTree 참조
- runtime/info.js:36 knownPeople 참조
- runtime/world.js:10 normalizeWorld 참조
- runtime/world.js:10 normalizeWorld 대입
- runtime/family.js:12 bloodAncestors 참조
- runtime/family.js:13 bloodRelation 참조
- runtime/family.js:21 familyRelationHere 참조
- runtime/family.js:24 collateralHeir 참조
- runtime/family.js:34 chooseHeir 참조
- runtime/turns.js:11 recoverLegacyCaptors 참조
- runtime/turns.js:14 syncCaptivityHistory 참조
- runtime/turns.js:33 capturePlayer 참조
- runtime/turns.js:34 captiveEscapeBonus 참조
- runtime/turns.js:36 returnFromCaptivity 참조
- runtime/actions.js:6 kinshipDistances 참조
- runtime/life.js:21 autonomousFamilyBirths 참조
- runtime/life.js:22 independentFamily 참조
- runtime/life.js:23 familyCardClass 참조
- runtime/life.js:30 normalizeAffinity 참조
- runtime/life.js:67 makeLifeChildren 객체 키
- runtime/extensions.js:19 captiveHeirRoute 참조
- runtime/extensions.js:20 captiveHeirCandidates 참조
- runtime/extensions.js:23 specialCaptiveHeir 참조
- runtime/extensions.js:30 raidProxy 참조

## name

- game-definitions.js:3 top 객체 키
- game-definitions.js:8 top 객체 키
- game-definitions.js:15 top 객체 키
- game-definitions.js:16 top 객체 키
- game-definitions.js:17 top 객체 키
- game-definitions.js:18 top 객체 키
- game-definitions.js:19 top 객체 키
- game-definitions.js:20 top 객체 키
- game-definitions.js:21 top 객체 키
- game-definitions.js:22 top 객체 키
- game-data.js:80 itemKind 참조
- runtime/state.js:4 newName 참조
- runtime/state.js:5 fresh 객체 키
- runtime/info.js:11 familyGraph 참조
- runtime/info.js:17 familyTree 참조
- runtime/info.js:25 markDeathCause 참조
- runtime/info.js:27 personKiller 참조
- runtime/info.js:29 chronicleEvent 참조
- runtime/info.js:30 controlledLifeEvents 참조
- runtime/info.js:33 startRevenge 참조
- runtime/info.js:35 personDetails 참조
- runtime/info.js:40 peopleView 참조
- runtime/info.js:46 itemDetailLines 참조
- runtime/info.js:47 openItemDetails 참조
- runtime/info.js:48 group 참조
- runtime/world.js:9 syncFamilyGraves 객체 키
- runtime/world.js:9 syncFamilyGraves 참조
- runtime/world.js:10 normalizeWorld 참조
- runtime/world.js:11 giveRare 객체 키
- runtime/world.js:11 giveRare 참조
- runtime/world.js:12 transferRare 참조
- runtime/world.js:14 distinguishNames 참조
- runtime/world.js:14 distinguishNames 대입
- runtime/world.js:24 discoverArtifact 객체 키
- runtime/world.js:24 discoverArtifact 참조
- runtime/world.js:40 hurtNpc 참조
- runtime/world.js:48 guardFight 참조
- runtime/world.js:55 openFacilityAssign 참조
- runtime/world.js:70 startWar 참조
- runtime/world.js:71 abductFamily 참조
- runtime/world.js:74 rescueMenu 참조
- runtime/world.js:80 awardSkull 객체 키
- runtime/world.js:80 awardSkull 참조
- runtime/world.js:82 decorateSkull 참조
- runtime/world.js:83 openSkullDecor 참조
- runtime/npc.js:2 npc 객체 키
- runtime/npc.js:4 record 참조
- runtime/npc.js:11 kill 참조
- runtime/npc.js:13 raidLoss 참조
- runtime/npc.js:17 residentDivorce 참조
- runtime/npc.js:24 renderResidentMenu 참조
- runtime/npc.js:25 renderResidentMenu 참조
- runtime/npc.js:28 renderResidentMenu 참조
- runtime/npc.js:34 item 객체 키
- runtime/npc.js:34 item 참조
- runtime/family.js:11 restoreFatalRaidEquipment 참조
- runtime/family.js:15 heirLabel 참조
- runtime/family.js:24 collateralHeir 참조
- runtime/family.js:26 endLine 참조
- runtime/family.js:28 legitimizeChild 참조
- runtime/family.js:34 chooseHeir 참조
- runtime/turns.js:2 tick 참조
- runtime/turns.js:2 tick 객체 키
- runtime/turns.js:9 syncCaptiveUnion 참조
- runtime/turns.js:11 recoverLegacyCaptors 참조
- runtime/turns.js:14 syncCaptivityHistory 참조
- runtime/turns.js:16 returningCaptorRaid 참조
- runtime/turns.js:33 capturePlayer 참조
- runtime/turns.js:36 returnFromCaptivity 참조
- runtime/turns.js:42 captiveFamilyEvent 참조
- runtime/actions.js:17 matchChild 참조
- runtime/actions.js:18 openMatchChild 참조
- runtime/actions.js:19 familyMarriageButtons 참조
- runtime/actions.js:24 marry 참조
- runtime/actions.js:27 loseChief 참조
- runtime/ui.js:8 cell 참조
- runtime/ui.js:10 renderStats 참조
- runtime/ui.js:12 renderStats 객체 키
- runtime/ui.js:12 renderStats 참조
- runtime/ui.js:15 deathPopup 참조
- runtime/ui.js:25 openHomePartners 참조
- runtime/ui.js:26 openHomePartner 참조
- runtime/ui.js:27 openHomeSuccession 참조
- runtime/ui.js:28 openDogManagement 참조
- runtime/ui.js:28 openDogManagement 대입
- runtime/ui.js:36 residentIdentity 참조
- runtime/ui.js:40 openWarInfo 참조
- runtime/ui.js:42 sortedResidents 참조
- runtime/ui.js:45 render 참조
- runtime/ui.js:46 render 참조
- runtime/ui.js:47 render 참조
- runtime/ui.js:50 render 참조
- runtime/ui.js:60 render 참조
- runtime/ui.js:61 render 참조
- runtime/ui.js:64 render 참조
- runtime/ui.js:65 render 참조
- runtime/ui.js:67 tab 참조
- runtime/era.js:13 foundDynasty 참조
- runtime/era.js:13 foundDynasty 객체 키
- runtime/era.js:14 openDynasty 참조
- runtime/editor.js:14 openEditor 참조
- runtime/editor.js:20 editorToggleArtifact 객체 키
- runtime/editor.js:20 editorToggleArtifact 참조
- runtime/editor.js:21 editorResultCards 객체 키
- runtime/editor.js:21 editorResultCards 참조
- runtime/editor.js:22 appendLifeEditor 참조
- runtime/editor.js:22 appendLifeEditor 객체 키
- runtime/customs.js:9 top 객체 키
- runtime/customs.js:13 setCustom 참조
- runtime/customs.js:14 applyCulturePreset 참조
- runtime/customs.js:16 openCustoms 참조
- runtime/doctrine.js:11 normalizeFaith 객체 키
- runtime/life.js:8 newGiftPreference 객체 키
- runtime/life.js:9 desiredGift 참조
- runtime/life.js:10 matchingGifts 참조
- runtime/life.js:12 givePreferredGift 참조
- runtime/life.js:12 givePreferredGift 객체 키
- runtime/life.js:13 giftWidget 참조
- runtime/life.js:19 answerIncomingProposal 참조
- runtime/life.js:22 independentFamily 참조
- runtime/life.js:60 normalizeLife 참조
- runtime/life.js:61 traitRecord 참조
- runtime/life.js:62 lifeGain 객체 키
- runtime/life.js:67 makeLifeChildren 객체 키
- runtime/life.js:67 makeLifeChildren 참조
- runtime/life.js:69 adoptPerson 참조
- runtime/life.js:71 ancestorBirthButtons 참조
- runtime/life.js:74 encounterProposal 참조
- runtime/life.js:75 recoverEnemyItems 참조
- runtime/life.js:76 tryLongevityFood 객체 키
- runtime/life.js:88 awardIcon 참조
- runtime/life.js:100 queueItemAward 참조
- runtime/extensions.js:21 prepareExistingHomeHeir 참조
- runtime/extensions.js:23 specialCaptiveHeir 참조
- runtime/extensions.js:25 independenceFromFather 참조
- runtime/startup.js:10 chiefRareIndex 참조
- runtime/startup.js:12 awardMaterial 객체 키
- runtime/startup.js:12 awardMaterial 참조
- runtime/startup.js:14 materialMatches 참조
- runtime/startup.js:20 craftEquipment 객체 키
- runtime/startup.js:20 craftEquipment 참조
- runtime/startup.js:46 materialIcon 참조
- runtime/startup.js:48 gearTabs 참조
- runtime/startup.js:49 openEquipment 참조
- runtime/startup.js:50 openCrafting 객체 키
- runtime/startup.js:50 openCrafting 참조
- runtime/startup.js:51 openCrafting 참조
- runtime/startup.js:53 openCrafting 참조
- runtime/startup.js:54 openCrafting 객체 키
- runtime/startup.js:54 openCrafting 참조
- runtime/startup.js:55 openCrafting 참조

## npcId

- game-data.js:11 legacyIds 참조
- game-data.js:20 addChar 참조
- game-data.js:112 inspect 참조
- runtime/info.js:36 add 참조
- runtime/npc.js:6 samePartnerPerson 참조
- runtime/family.js:22 reclassifyVillageMembership 참조
- runtime/family.js:34 chooseHeir 객체 키
- runtime/turns.js:3 captorPersonId 참조
- runtime/actions.js:17 matchChild 객체 키
- runtime/actions.js:23 registerExistingPerson 참조
- runtime/actions.js:23 registerExistingPerson 대입
- runtime/graphics.js:43 human 참조
- runtime/graphics.js:68 draw 참조
- runtime/era.js:10 migrationResidents 참조

## power

- runtime/state.js:5 fresh 객체 키
- runtime/world.js:48 guardFight 참조
- runtime/world.js:65 warPower 참조
- runtime/world.js:66 warSummary 참조
- runtime/npc.js:2 npc 객체 키
- runtime/npc.js:12 duel 참조
- runtime/turns.js:28 snapshotStats 객체 키
- runtime/turns.js:28 snapshotStats 참조
- runtime/turns.js:29 deltaLog 객체 키
- runtime/turns.js:39 escapeChance 참조
- runtime/ui.js:3 residentStats 참조
- runtime/ui.js:6 renderStats 객체 키
- runtime/ui.js:9 renderStats 참조
- runtime/ui.js:12 renderStats 객체 키
- runtime/ui.js:12 renderStats 참조
- runtime/ui.js:49 render 참조
- runtime/ui.js:58 render 참조
- runtime/ui.js:59 render 참조
- runtime/ui.js:61 render 참조
- runtime/ui.js:63 render 참조
- runtime/ui.js:64 render 참조
- runtime/ui.js:65 render 참조
- runtime/graphics.js:43 human 참조
- runtime/extensions.js:28 combatPower 참조
- runtime/extensions.js:36 raidProbability 참조
- runtime/startup.js:17 craftingChance 참조

## raider

- runtime/info.js:33 startRevenge 대입
- runtime/world.js:70 startWar 대입
- runtime/turns.js:13 registerCaptorEnemy 대입
- runtime/turns.js:16 returningCaptorRaid 대입
- runtime/turns.js:21 raid 참조
- runtime/turns.js:21 raid 대입
- runtime/editor.js:11 editorSpawnEvent 대입

## rareRolled

- runtime/world.js:10 normalizeWorld 참조
- runtime/world.js:10 normalizeWorld 대입
- runtime/turns.js:27 exploreArrival 참조
- runtime/turns.js:27 exploreArrival 대입
- runtime/editor.js:11 editorSpawnEvent 참조
- runtime/editor.js:11 editorSpawnEvent 대입

## relation

- runtime/info.js:6 add 객체 키
- runtime/info.js:6 familyGraph 참조
- runtime/info.js:12 familyGraph 대입
- runtime/info.js:13 familyGraph 대입
- runtime/info.js:14 familyGraph 대입
- runtime/info.js:14 familyGraph 참조
- runtime/info.js:17 familyTree 참조
- runtime/info.js:35 personDetails 참조
- runtime/info.js:36 knownPeople 대입
- runtime/info.js:40 peopleView 참조
- runtime/npc.js:17 residentDivorce 참조
- runtime/npc.js:17 residentDivorce 객체 키
- runtime/family.js:14 heirCandidates 객체 키
- runtime/family.js:15 heirLabel 참조
- runtime/family.js:22 reclassifyVillageMembership 대입
- runtime/family.js:24 collateralHeir 객체 키
- runtime/family.js:34 chooseHeir 객체 키
- runtime/actions.js:17 matchChild 객체 키
- runtime/actions.js:19 familyMarriageButtons 참조
- runtime/actions.js:19 familyMarriageButtons 객체 키
- runtime/actions.js:27 loseChief 참조
- runtime/ui.js:67 tab 참조
- runtime/life.js:21 autonomousFamilyBirths 객체 키
- runtime/life.js:71 ancestorBirthButtons 객체 키
- runtime/extensions.js:20 captiveHeirCandidates 객체 키
- runtime/extensions.js:23 specialCaptiveHeir 대입

## released

- runtime/npc.js:5 release 대입

## resident

- game-data.js:81 isResident 참조
- game-data.js:108 inspect 참조
- runtime/info.js:40 peopleView 참조
- runtime/world.js:10 normalizeWorld 참조
- runtime/world.js:47 homeFamily 참조
- runtime/world.js:55 openFacilityAssign 참조
- runtime/world.js:71 abductFamily 참조
- runtime/world.js:71 abductFamily 대입
- runtime/world.js:73 rescueFamily 대입
- runtime/npc.js:5 release 대입
- runtime/npc.js:5 release 참조
- runtime/npc.js:9 familyOnlyPartner 대입
- runtime/npc.js:10 normalizePartners 대입
- runtime/npc.js:10 normalizePartners 객체 키
- runtime/npc.js:11 kill 대입
- runtime/npc.js:13 raidLoss 참조
- runtime/npc.js:13 raidLoss 대입
- runtime/family.js:22 reclassifyVillageMembership 대입
- runtime/family.js:22 reclassifyVillageMembership 참조
- runtime/family.js:24 collateralHeir 객체 키
- runtime/family.js:25 succession 대입
- runtime/family.js:30 successionResidentDeparture 참조
- runtime/family.js:30 successionResidentDeparture 대입
- runtime/family.js:32 rememberControlledPeriod 대입
- runtime/family.js:34 chooseHeir 객체 키
- runtime/turns.js:2 tick 대입
- runtime/turns.js:16 returningCaptorRaid 참조
- runtime/turns.js:21 raid 참조
- runtime/turns.js:27 exploreArrival 참조
- runtime/turns.js:36 returnFromCaptivity 대입
- runtime/actions.js:15 knownMatchCandidate 참조
- runtime/ui.js:45 render 참조
- runtime/ui.js:50 render 대입
- runtime/ui.js:60 render 대입
- runtime/ui.js:60 render 참조
- runtime/era.js:10 migrationResidents 참조
- runtime/era.js:13 foundDynasty 대입
- runtime/era.js:13 foundDynasty 참조
- runtime/editor.js:6 editorResident 대입
- runtime/editor.js:7 editorAssign 참조
- runtime/editor.js:11 editorSpawnEvent 참조
- runtime/life.js:22 independentFamily 대입
- runtime/life.js:60 normalizeLife 대입
- runtime/life.js:63 advanceLife 대입
- runtime/life.js:68 canAdopt 참조
- runtime/life.js:69 adoptPerson 대입
- runtime/extensions.js:18 resetHouseholdBase 참조
- runtime/extensions.js:18 resetHouseholdBase 대입
- runtime/extensions.js:23 specialCaptiveHeir 객체 키
- runtime/extensions.js:23 specialCaptiveHeir 대입
- runtime/extensions.js:25 independenceFromFather 대입

## sex

- runtime/state.js:5 fresh 객체 키
- runtime/info.js:6 familyGraph 참조
- runtime/info.js:12 familyGraph 참조
- runtime/info.js:17 familyTree 참조
- runtime/info.js:35 personDetails 참조
- runtime/info.js:36 knownPeople 참조
- runtime/info.js:40 peopleView 참조
- runtime/world.js:10 normalizeWorld 대입
- runtime/world.js:10 normalizeWorld 참조
- runtime/world.js:63 warDefenders 참조
- runtime/world.js:71 abductFamily 참조
- runtime/npc.js:2 npc 객체 키
- runtime/npc.js:24 renderResidentMenu 참조
- runtime/npc.js:26 renderResidentMenu 참조
- runtime/family.js:7 inheritedPotential 참조
- runtime/family.js:15 heirLabel 참조
- runtime/turns.js:41 captiveFamilyEvent 참조
- runtime/actions.js:11 marriagePolicy 참조
- runtime/actions.js:18 openMatchChild 참조
- runtime/actions.js:19 familyMarriageButtons 참조
- runtime/ui.js:10 renderStats 참조
- runtime/ui.js:36 residentIdentity 참조
- runtime/ui.js:45 render 참조
- runtime/ui.js:60 render 참조
- runtime/ui.js:65 render 참조
- runtime/ui.js:67 tab 참조
- runtime/graphics.js:33 human 참조
- runtime/graphics.js:64 draw 참조
- runtime/graphics.js:67 draw 참조
- runtime/graphics.js:68 draw 참조
- runtime/graphics.js:69 draw 참조
- runtime/graphics.js:70 draw 참조
- runtime/editor.js:11 editorSpawnEvent 참조
- runtime/editor.js:22 appendLifeEditor 참조
- runtime/doctrine.js:5 genderDoctrineOptions 참조
- runtime/doctrine.js:10 genderEligible 참조
- runtime/life.js:21 autonomousFamilyBirths 참조
- runtime/life.js:23 familyCardClass 참조
- runtime/life.js:52 lifeInit 참조
- runtime/life.js:63 advanceLife 참조
- runtime/life.js:65 canBirthPair 참조
- runtime/life.js:66 inheritLife 참조
- runtime/life.js:67 makeLifeChildren 참조
- runtime/life.js:67 makeLifeChildren 객체 키
- runtime/life.js:69 adoptPerson 참조
- runtime/life.js:70 adoptionButton 참조
- runtime/extensions.js:14 startRoulette 참조
- runtime/extensions.js:23 specialCaptiveHeir 참조

## speech

- runtime/state.js:5 fresh 객체 키
- runtime/info.js:21 proposalProbability 참조
- runtime/world.js:10 normalizeWorld 대입
- runtime/npc.js:2 npc 객체 키
- runtime/turns.js:28 snapshotStats 객체 키
- runtime/turns.js:28 snapshotStats 참조
- runtime/turns.js:29 deltaLog 객체 키
- runtime/ui.js:3 residentStats 참조
- runtime/ui.js:6 renderStats 객체 키
- runtime/ui.js:9 renderStats 참조
- runtime/ui.js:12 renderStats 객체 키
- runtime/ui.js:12 renderStats 참조
- runtime/ui.js:49 render 참조
- runtime/ui.js:60 render 참조
- runtime/ui.js:61 render 참조
- runtime/life.js:31 top 객체 키

## spouse

- game-data.js:11 legacyIds 참조
- game-data.js:14 attach 참조
- game-data.js:34 addChar 참조
- game-data.js:34 addChar 대입
- game-data.js:43 attach 참조
- game-data.js:43 attach 대입
- game-data.js:44 attach 대입
- game-data.js:44 attach 참조
- game-data.js:45 attach 참조
- game-data.js:86 snapshot 객체 키
- game-data.js:88 snapshot 참조
- game-data.js:101 decode 대입
- game-data.js:104 decode 객체 키
- runtime/state.js:5 fresh 객체 키
- runtime/info.js:6 familyGraph 참조
- runtime/info.js:8 familyGraph 참조
- runtime/info.js:36 knownPeople 참조
- runtime/world.js:9 syncFamilyGraves 참조
- runtime/world.js:10 normalizeWorld 참조
- runtime/world.js:16 normalizeLuck 참조
- runtime/npc.js:10 normalizePartners 참조
- runtime/npc.js:10 normalizePartners 대입
- runtime/family.js:19 formerLeaderPartner 참조
- runtime/family.js:24 collateralHeir 객체 키
- runtime/family.js:24 collateralHeir 참조
- runtime/family.js:24 collateralHeir 대입
- runtime/family.js:34 chooseHeir 참조
- runtime/family.js:34 chooseHeir 객체 키
- runtime/family.js:34 chooseHeir 대입
- runtime/turns.js:20 raidDiagnostics 참조
- runtime/turns.js:20 raidDiagnostics 객체 키
- runtime/actions.js:9 actualMarriagePairs 참조
- runtime/actions.js:22 divorcePartner 대입
- runtime/actions.js:24 marry 대입
- runtime/ui.js:67 tab 참조
- runtime/editor.js:13 raidDiagnosticLines 참조
- runtime/life.js:71 ancestorBirthButtons 참조
- runtime/extensions.js:23 specialCaptiveHeir 객체 키
- runtime/extensions.js:23 specialCaptiveHeir 참조
- runtime/extensions.js:23 specialCaptiveHeir 대입

## spouseId

- game-data.js:86 snapshot 객체 키
- game-data.js:88 snapshot 객체 키
- game-data.js:99 decode 객체 키
- game-data.js:101 decode 참조
- game-data.js:104 decode 참조

## successionResolved

- runtime/world.js:10 normalizeWorld 참조
- runtime/family.js:24 collateralHeir 객체 키
- runtime/family.js:34 chooseHeir 객체 키
- runtime/extensions.js:23 specialCaptiveHeir 객체 키

## taken

- game-data.js:81 isResident 참조
- runtime/info.js:18 marriageCandidate 참조
- runtime/world.js:46 homeAlive 참조
- runtime/family.js:14 heirCandidates 참조
- runtime/turns.js:42 captiveFamilyEvent 참조
- runtime/actions.js:11 marriagePolicy 참조
- runtime/actions.js:27 loseChief 참조
- runtime/actions.js:27 loseChief 대입
- runtime/life.js:11 giftAllowed 참조
- runtime/life.js:20 householdIds 참조
- runtime/extensions.js:20 captiveHeirCandidates 참조
- runtime/extensions.js:32 supportFather 참조

## title

- runtime/info.js:35 personDetails 참조
- runtime/info.js:40 peopleView 참조
- runtime/world.js:82 decorateSkull 참조
- runtime/world.js:82 decorateSkull 대입
- runtime/ui.js:9 renderStats 참조
- runtime/editor.js:21 editorResultCards 객체 키
- runtime/editor.js:22 appendLifeEditor 객체 키
- runtime/life.js:12 givePreferredGift 객체 키
- runtime/life.js:100 queueItemAward 객체 키
- runtime/life.js:102 lineResult 객체 키
- runtime/life.js:103 flushResultCards 참조
- runtime/life.js:103 flushResultCards 대입
- runtime/life.js:103 flushResultCards 객체 키
- runtime/life.js:107 showResultCards 참조
- runtime/extensions.js:5 playerStatusLabels 참조
- runtime/extensions.js:6 syncStatusCards 객체 키
- runtime/startup.js:44 equipmentTile 대입
- runtime/startup.js:48 gearTabs 대입

## trait

- runtime/npc.js:2 npc 객체 키
- runtime/ui.js:60 render 참조
- runtime/life.js:101 resultIcon 객체 키

## traits

- runtime/family.js:7 inheritedPotential 참조
- runtime/graphics.js:36 human 참조
- runtime/era.js:8 top 대입
- runtime/editor.js:17 editorToggleTrait 참조
- runtime/editor.js:22 appendLifeEditor 참조
- runtime/life.js:21 autonomousFamilyBirths 참조
- runtime/life.js:52 lifeInit 대입
- runtime/life.js:52 lifeInit 참조
- runtime/life.js:53 lifeLabels 참조
- runtime/life.js:54 lifeReduction 참조
- runtime/life.js:57 naturalDeathChance 참조
- runtime/life.js:58 mergeLifeCopies 대입
- runtime/life.js:58 mergeLifeCopies 참조
- runtime/life.js:62 lifeGain 참조
- runtime/life.js:63 advanceLife 참조
- runtime/life.js:65 canBirthPair 참조
- runtime/life.js:66 inheritLife 참조
- runtime/life.js:67 makeLifeChildren 참조
- runtime/life.js:67 makeLifeChildren 객체 키
- runtime/life.js:71 ancestorBirthButtons 참조
- runtime/life.js:76 tryLongevityFood 참조

## villageAbsent

- runtime/world.js:47 homeFamily 참조
- runtime/family.js:22 reclassifyVillageMembership 삭제
- runtime/family.js:22 reclassifyVillageMembership 대입
- runtime/turns.js:36 returnFromCaptivity 삭제
- runtime/actions.js:24 marry 삭제
- runtime/life.js:69 adoptPerson 삭제
