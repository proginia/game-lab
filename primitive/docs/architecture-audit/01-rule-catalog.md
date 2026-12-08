# 규칙 목록

## ID-01 등록과 식별

생성·로드 때 FID로 원본 통합, NPC 수치 ID는 별도. 역할 배열 프록시가 동일 객체 참조.

- 구현 위치 `primitive/game-data.js:12: function attach`, `primitive/game-data.js:18:  function addChar`, `primitive/game-data.js:73: function nextNpcId`, `primitive/runtime/life.js:6:function personByFid`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## ID-02 기초 생성과 성인 성장

새 게임·NPC 생성·노화에서 성별/이름/능력치 초기화와 성장. 18세 성인. 시대별 기본 상한과 장비 보정 분리.

- 구현 위치 `primitive/runtime/state.js:5:function fresh`, `primitive/runtime/npc.js:2:function npc`, `primitive/runtime/family.js:6:function potential`, `primitive/runtime/family.js:8:function grow`, `primitive/runtime/extensions.js:3:function basicStatCap`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## ID-03 유전

출산 시 동성 부모 기준 능력치 ±1. 양부모 9+면 하락 0, 낮은 상대이면 원시 10은 8%, 9는 15% 하락. 잠재 특성 유전 판정 70%; 다산 발현은 여성.

- 구현 위치 `primitive/runtime/family.js:7:function inheritedPotential`, `primitive/runtime/life.js:66:function inheritLife`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## ID-04 노화·폐경·자연사

연간 생존 원본별 처리. 폐경은 연도 플래그로 중복 억제. 200세 자연사 경로 및 불멸 예외. 사망은 원본 보존, 노동 해제.

- 구현 위치 `primitive/runtime/life.js:63:function advanceLife`, `primitive/runtime/life.js:60:function normalizeLife`, `primitive/runtime/life.js:64:function applyLifeAgeDamage`, `primitive/runtime/life.js:56:function menopauseChance`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## ID-05 체력·특성·운

전투/연간/소비 시 체력 및 상태 변화. 잠재·발현 특성 별도. 운 범위 0~100. 장비와 유물에 따른 유효치 사용.

- 구현 위치 `primitive/runtime/life.js:52:function lifeInit`, `primitive/runtime/startup.js:9:function damagePlayer`, `primitive/runtime/world.js:44:function recoverNpcHealth`, `primitive/runtime/life.js:62:function lifeGain`, `primitive/runtime/world.js:21:function effectiveLuck`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## REL-01 혈연 탐색 및 가계도

부모 FID 기준 친/이복, 직계·방계. 입양 링크 별도. 그래프는 관계 및 역대 주인공을 투영.

- 구현 위치 `primitive/runtime/family.js:13:function bloodRelation`, `primitive/runtime/info.js:6:function familyGraph`, `primitive/runtime/info.js:17:function familyTree`, `primitive/runtime/world.js:47:function homeFamily`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## REL-02 입양

입양 부모 FID를 별도 기록. 친부모 링크 유지. 일반 계승에서 입양 자녀 경로 제공.

- 구현 위치 `primitive/runtime/life.js:70:function adoptionButton`, `primitive/runtime/family.js:14:function heirCandidates`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## REL-03 정착과 가족 재분류

현재 주인공과 실제 거주를 기준으로 가족/주민 재분류. 가족 복권 시 주민 직업 해제. 외부·사망 인물 제외.

- 구현 위치 `primitive/runtime/family.js:22:function reclassifyVillageMembership`, `primitive/runtime/family.js:21:function familyRelationHere`, `primitive/runtime/family.js:20:function villageMembers`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## REL-04 가구 독립

가족 독립은 혼인·자녀 재귀와 보호 집합 사용. 주민 독립은 선대 호감 기반 R(1,200)≤100−호감. 특수 아버지 독립은 18세부터.

- 구현 위치 `primitive/runtime/life.js:22:function independentFamily`, `primitive/runtime/family.js:30:function successionResidentDeparture`, `primitive/runtime/extensions.js:25:function independenceFromFather`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## REL-05 호감 및 선물

FID 쌍 호감. 연간 일반 주민 +3. 선물 취향 및 물품 소비 경로. 표시용 기존 호감 필드와 호환.

- 구현 위치 `primitive/runtime/life.js:27:function affinity`, `primitive/runtime/life.js:28:function setAffinity`, `primitive/runtime/life.js:30:function normalizeAffinity`, `primitive/runtime/life.js:9:function desiredGift`, `primitive/runtime/life.js:13:function giftWidget`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## REL-06 원수와 복수

습격 패배·가해·포획 등에서 원수 기록. 세대 전환 시 세계 관계 유지. 복수는 강제 습격으로 연결.

- 구현 위치 `primitive/runtime/npc.js:3:function enemy`, `primitive/runtime/npc.js:13:function raidLoss`, `primitive/runtime/turns.js:13:function registerCaptorEnemy`, `primitive/runtime/info.js:34:function revengeButton`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## MAR-01 구혼과 중매

성별·나이·혼인 교리·관계 가드. 기본 성공치에 외모·화술·명성·호감·외모차, 운·장비 및 귀중품 보정.

- 구현 위치 `primitive/runtime/actions.js:11:function marriagePolicy`, `primitive/runtime/actions.js:12:function canMarry`, `primitive/runtime/info.js:21:function proposalProbability`, `primitive/runtime/life.js:72:function proposalFinal`, `primitive/runtime/info.js:22:function submitProposal`, `primitive/runtime/actions.js:16:function canMatchChild`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## MAR-02 외부 청혼

청혼 이력 및 대기 상태 저장. 표시 시 자격과 실제 수락 콜백 검증 범위 따로 추적.

- 구현 위치 `primitive/runtime/life.js:14:function proposalRecord`, `primitive/runtime/life.js:18:function showPendingProposal`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## MAR-03 혼인·첩·종료

쌍 FID에 관계 유형·활성 여부·성립/종료 연도. 현재 가구 배우자 목록 별도. 종료 원인과 화면 표시가 별도로 관리됨.

- 구현 위치 `primitive/runtime/actions.js:24:function marry`, `primitive/runtime/npc.js:8:function rememberFamilyUnion`, `primitive/runtime/actions.js:13:function divorceAllowed`, `primitive/runtime/actions.js:14:function endMarriage`, `primitive/runtime/turns.js:6:function marriageRelationship`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## MAR-04 일반 및 자율 출산

연령·폐경·부모 생존 확인 후 출생. 자율 출산은 비주인공 쌍, 모친 1년 1판정. 다산 확률 분기. 외부 출생은 가구 소속 분리.

- 구현 위치 `primitive/runtime/life.js:65:function canBirthPair`, `primitive/runtime/life.js:21:function autonomousFamilyBirths`, `primitive/runtime/life.js:67:function makeLifeChildren`, `primitive/runtime/family.js:27:function legitimateChild`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## MAR-05 포로 생활 혼인·출산

기존 혼인 유지 중 별도 납치혼 허용. 출생 자녀에 부모·포로 회차·가구 기록. 조건 충족 후 출산 R≤15, 출산마다 탈출 보정 +10.

- 구현 위치 `primitive/runtime/turns.js:33:function capturePlayer`, `primitive/runtime/turns.js:41:function captiveFamilyEvent`, `primitive/runtime/turns.js:9:function syncCaptiveUnion`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## BAT-01 사냥·결투·일반 전투

이벤트 선택으로 해결, 능력·장비·운 보정 적용. 사망은 연간 처리 없이도 계승으로 연결.

- 구현 위치 `primitive/runtime/turns.js:30:function finish`, `primitive/runtime/startup.js:9:function damagePlayer`, `primitive/runtime/startup.js:8:function equipmentChanceBonus`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## BAT-02 습격 빈도와 유예

행동 귀환 후 연도별 1회. 발생 연도와 판정 연도 별도. 유예 0,0,25,50,75,100% 순. 납치범 재습격 별도.

- 구현 위치 `primitive/runtime/turns.js:21:function raid`, `primitive/runtime/turns.js:20:function raidDiagnostics`, `primitive/runtime/turns.js:19:function raidRecovery`, `primitive/runtime/turns.js:16:function returningCaptorRaid`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## BAT-03 습격 참여자

미성년 동거 부모의 대리전 및 독립 아버지 지원. 실제 전투자와 장비 이용. 경비 및 개 보정은 별도.

- 구현 위치 `primitive/runtime/extensions.js:30:function raidProxy`, `primitive/runtime/extensions.js:33:function prepareCombatParticipants`, `primitive/runtime/world.js:48:function guardFight`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## BAT-04 패배·약탈·사상

유물과 착용 장비 제외, 창고지기 창고 보호, 가능하면 최고 등급에서 선택. 약탈 15/운계수, 노예 강탈 10/운계수, 살해 8/운계수. 사상 우선순위 경비→주민/가족→자녀→배우자.

- 구현 위치 `primitive/runtime/npc.js:13:function raidLoss`, `primitive/runtime/npc.js:11:function kill`, `primitive/runtime/family.js:10:function applyDeathInventoryLoss`, `primitive/runtime/family.js:11:function restoreFatalRaidEquipment`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## BAT-05 전쟁·탈환

전쟁 예약과 만기 실행 분리. 참여자·전력·사상 대상 구분. 파벌/피랍 연결 유지, 탈환 시 귀환.

- 구현 위치 `primitive/runtime/world.js:68:function scheduleWar`, `primitive/runtime/world.js:69:function launchScheduledWar`, `primitive/runtime/world.js:63:function warDefenders`, `primitive/runtime/world.js:64:function warEnemies`, `primitive/runtime/world.js:66:function warSummary`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## BAT-06 포획·노예화·해방

이벤트 선택에 따라 포로, 노예, 주민, 외부로 전환. 거주 판정이 노동·식량에 전달. 포로/피랍 링크는 별도.

- 구현 위치 `primitive/runtime/world.js:46:function homeAlive`, `primitive/runtime/world.js:35:function residentWorker`, `primitive/runtime/npc.js:13:function raidLoss`, `primitive/runtime/ui.js:44:function render`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## BAT-07 포로 턴·귀환

연간 턴에서 자연사 후 해방, 양측 사망은 계승. 구세이브는 정규화 중 해방. 자녀 귀환과 혼인 종료, 회차 이력 기록. 탈출과 사망 종료 사유 구분.

- 구현 위치 `primitive/runtime/turns.js:38:function captiveTurn`, `primitive/runtime/turns.js:37:function resolveDeadCaptor`, `primitive/runtime/turns.js:36:function returnFromCaptivity`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## SUC-01 후계 자격

일반은 생존 혈족·입양 후보, 직계 조상 제외. 독립·피랍 등 선택 제한과 혈연 자격 분리. 포로 사망은 자녀 경로만.

- 구현 위치 `primitive/runtime/family.js:14:function heirCandidates`, `primitive/runtime/extensions.js:20:function captiveHeirCandidates`, `primitive/runtime/extensions.js:19:function captiveHeirRoute`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## SUC-02 일반·방계 계승

동일 FID 주인공으로 전환, 세대/가족/소지품 재구성. 명성 내림 70%. 주민 재분류 뒤 독립 판정.

- 구현 위치 `primitive/runtime/family.js:34:function chooseHeir`, `primitive/runtime/family.js:24:function collateralHeir`, `primitive/runtime/family.js:32:function rememberControlledPeriod`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## SUC-03 통치권 계승

일반 족장 성인 65%, 미성년 15%, 실패 시 분쟁. 포로 사망 기존 가정은 선택 이벤트. 왕/황제 처리 분기 차이 별도 조사.

- 구현 위치 `primitive/runtime/family.js:34:function chooseHeir`, `primitive/runtime/family.js:18:function inheritChiefTitle`, `primitive/runtime/extensions.js:22:function resolveInheritedTitle`, `primitive/runtime/doctrine.js:10:function genderEligible`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## SUC-04 포로 사망 특수 계승

출생 근거로 기존 가정/포로 가구 분기. 포로 가구는 시설·경제 초기화, 착용품만 후계자, 나머지는 실제 습격자. 기존 가정 창고 유지.

- 구현 위치 `primitive/runtime/extensions.js:23:function specialCaptiveHeir`, `primitive/runtime/extensions.js:21:function prepareExistingHomeHeir`, `primitive/runtime/extensions.js:17:function archiveDepartedVillage`, `primitive/runtime/extensions.js:18:function resetHouseholdBase`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## SUC-05 사망과 게임오버

사인 및 가해자 기록, 장소 기준 소지품 처리. 유효 후보 없으면 종료. 계승 직전 복구점 경로 존재.

- 구현 위치 `primitive/runtime/family.js:25:function succession`, `primitive/runtime/family.js:26:function endLine`, `primitive/runtime/family.js:9:function deathLocation`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## ECO-01 연간 생산 및 소비

식량 노동 1~3, 밭 3배. 노예 25% 실패. 재료 수집 20% 재산 1~2. 생존 개 각 1 식량. 예측치는 기대치.

- 구현 위치 `primitive/runtime/turns.js:2:function tick`, `primitive/runtime/world.js:42:function annualEconomyEstimate`, `primitive/runtime/world.js:41:function annualFoodConsumption`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## ECO-02 시설·배치

건설 제한과 시설 용량, 거주/신분 권한 및 교체. 창고·작업장 각각 1개 제한.

- 구현 위치 `primitive/runtime/world.js:31:function facilityBuildReason`, `primitive/runtime/world.js:50:function jobCapacity`, `primitive/runtime/world.js:52:function canSwapJob`, `primitive/runtime/world.js:53:function assignFacilityJob`, `primitive/runtime/world.js:54:function facilityRecommendations`, `primitive/runtime/world.js:59:function enforceFacilityCapacity`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## ECO-03 가축 및 교환

가축 종류별 정의의 생산율, 우리 담당자 조건. 시장 식량→재산 1:1 및 분할 선택.

- 구현 위치 `primitive/runtime/turns.js:2:function tick`, `primitive/runtime/world.js:36:function facilityWorkers`, `primitive/runtime/ui.js:44:function render`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## ITM-01 아이템 원본·소유

고유 ID 단일 원본. 소지품·창고·인물·보존 마을 소유 참조. 이동은 동일 ID와 이력 유지.

- 구현 위치 `primitive/game-data.js:12: function attach`, `primitive/game-data.js:74: function transfer`, `primitive/game-data.js:108: function inspect`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## ITM-02 장비와 제작

슬롯 참조와 실제 인벤토리 연결. 재료·등급·작업장 조건으로 제작. 착용과 이동 시 참조 정합성 필요.

- 구현 위치 `primitive/runtime/startup.js:6:function equippedItem`, `primitive/runtime/startup.js:5:function normalizeEquipment`, `primitive/runtime/startup.js:8:function equipmentChanceBonus`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## ITM-03 유물과 이력

18세 미만 집 주변 탐색 경로. 고유 발견 및 보정 효과. 기본 능력 상한과 별도. 신의 돌판은 finish에서 명성 증가분 추가.

- 구현 위치 `primitive/runtime/world.js:24:function discoverArtifact`, `primitive/runtime/world.js:19:function hasArtifact`, `primitive/runtime/family.js:10:function applyDeathInventoryLoss`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## EVT-01 탐험·연간 처리

11세 이하 일반 탐험 제한, 12~17세 양쪽, 성인 주변 탐색 제한. 탐험 도착 및 주변 탐색 각 1년. 해결·습격 추가 연도 없음.

- 구현 위치 `primitive/runtime/turns.js:27:function exploreArrival`, `primitive/runtime/world.js:25:function nearbyExplore`, `primitive/runtime/turns.js:30:function finish`, `primitive/runtime/turns.js:2:function tick`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## EVT-02 탐험 테이블 및 강제 이벤트

채집·사냥·가축·조우·무역·시장·족장·유적·구출·위험·라이벌. 이벤트별 테이블·예외 조건·편집기 진입 가드.

- 구현 위치 `primitive/runtime/turns.js:27:function exploreArrival`, `primitive/runtime/editor.js:11:function editorSpawnEvent`, `primitive/runtime/editor.js:10:function editorEventAllowed`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## ERA-01 시대·통치 확대

원시 기본, 대족장·건국 및 문화/이주 경로 존재. 상한 정의와 실제 콘텐츠 구현 범위 분리.

- 구현 위치 `primitive/runtime/era.js:5:function normalizeEra`, `primitive/runtime/world.js:62:function canDeclareHighChief`, `primitive/runtime/era.js:9:function canFoundDynasty`, `primitive/runtime/era.js:13:function foundDynasty`, `primitive/runtime/family.js:31:function currentControlledRank`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## ERA-02 교리와 관습

혼인·통치·군사·직위·종교별 진입 지점에서 제한. 성별 제한은 해당 역할 목록에만 적용.

- 구현 위치 `primitive/runtime/doctrine.js:9:function doctrineValue`, `primitive/runtime/doctrine.js:10:function genderEligible`, `primitive/runtime/actions.js:11:function marriagePolicy`, `primitive/runtime/customs.js:11:function canSetCustoms`, `primitive/runtime/doctrine.js:17:function canHoldFaithHead`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## SAVE-01 직렬화·마이그레이션

스키마 2, 레거시 변환, 원본·참조 분리, 무결성 오류 수집, 저장 ID와 리비전 비교.

- 구현 위치 `primitive/game-data.js:84: function snapshot`, `primitive/game-data.js:94: function decode`, `primitive/game-data.js:108: function inspect`, `primitive/game-data.js:115: function compare`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## SAVE-02 로컬 저장·복구

IndexedDB 기본, localStorage 대체. 현재/백업 및 계승 복구 슬롯. 직렬화 후 큐 실행.

- 구현 위치 `primitive/game-store.js:17: function save`, `primitive/game-store.js:18: function flush`, `primitive/game-store.js:11: function commit`, `primitive/game-store.js:19: function exportSave`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## SAVE-03 외부 저장

GitHub 외부 저장/불러오기 및 충돌 판정. 원격 계정 쓰기 검증 미실시.

- 구현 위치 `runtime/cloud.js`, `primitive/game-store.js:19: function exportSave`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## LOG-01 행동·역사·사인

일반 로그·주요 역사·개인 이력 병존. 선대 연대기는 분류 및 중복 표시 제거.

- 구현 위치 `primitive/runtime/world.js:7:function log`, `primitive/runtime/npc.js:4:function record`, `primitive/runtime/info.js:29:function chronicleEvent`, `primitive/runtime/info.js:30:function controlledLifeEvents`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## UI-01 렌더링·카드·시작

시작 화면, 신규 초기 결과, 상태 카드, 정보 탭, 픽셀 장면. 저장 상태 및 시각 연출 분리.

- 구현 위치 `primitive/runtime/ui.js:44:function render`, `startGame`, `primitive/runtime/extensions.js:6:function syncStatusCards`
- 검증 [회귀 계획](09-regression-test-plan.md). 기획 차이는 [재검증](05-conflict-and-missing-rules.md) 참조.

## 수치 및 분기 보충

| 규칙 | 입력과 경계 | 결과 및 변경 |
|---|---|---|
| EVT-02 초기 탐험 | 행동 시작 year<10, R(1,100) 1~40 / 41~70 / 71~95 / 96~100 | 채집 / 사냥 / 조우 / 기타 8종 균등. 연간 처리 뒤 사망·전쟁·재습격 우선 |
| EVT-02 일반 탐험 | 기본 12칸 중 meeting 2칸. 운 대체 확률 abs(운−50)×0.4% | 고운 채집·무역·시장·유적, 저운 위험·라이벌. 족장 불가면 무역 대체. 재조우 R<30 |
| BAT-02 | clamp(7+원한×3+재산×0.7+배우자 외모+비일반 인벤토리 수×7+족장 10, 7,75) | 운 계수로 나누어 100 상한, 회복 비율 곱. 정수 난수이므로 표시 51.84%는 실제 51% |
| MAR-01 | 15+외모×3+명성×3+화술×2+호감/4+외모차×7 | 운·장비 적용, 반올림 후 0~75. 황금 +15, 무지개 +25, 총 100 상한. 거절 이력 별도 |
| MAR-04 | 양쪽 18세 이상, 이성, 생존, 피랍 아님, 모친 폐경 시 불로장생 예외 | 자율 출산 15%, 다산 25%. 모친 판정 연도 기록. 기존 대화의 출산 가능 15세와 현재 canBirthPair 가드 차이 확인 필요 |
| REL-05 | 일반/황금/무지개 기본 선물 보정 | +10/+20/+35, 외부 청혼 거절 −20 |
| ID-02 | 원시·고대·중세·근세·산업·현대·미래 | 기본 상한 10/20/30/40/50/60/70 |

## 함수 선언 색인

- `primitive/game-store.js:7: function open`
- `primitive/game-store.js:8: function withTimeout`
- `primitive/game-store.js:9: function readSlot`
- `primitive/game-store.js:10: function writeSlot`
- `primitive/game-store.js:11: function commit`
- `primitive/game-store.js:17: function save`
- `primitive/game-store.js:18: function flush`
- `primitive/game-store.js:19: function exportSave`
- `primitive/game-store.js:23: function allowNewGame`
- `primitive/game-store.js:24: function status`
- `primitive/game-data.js:10: function basic`
- `primitive/game-data.js:11: function legacyIds`
- `primitive/game-data.js:12: function attach`
- `primitive/game-data.js:16:  function conflict`
- `primitive/game-data.js:17:  function noteBirth`
- `primitive/game-data.js:18:  function addChar`
- `primitive/game-data.js:47:  function uniqueRole`
- `primitive/game-data.js:48:  function roleArray`
- `primitive/game-data.js:57:  function addItem`
- `primitive/game-data.js:60:  function itemArray`
- `primitive/game-data.js:61:  function installItems`
- `primitive/game-data.js:68: function context`
- `primitive/game-data.js:69: function records`
- `primitive/game-data.js:70: function groups`
- `primitive/game-data.js:71: function active`
- `primitive/game-data.js:72: function byId`
- `primitive/game-data.js:73: function nextNpcId`
- `primitive/game-data.js:74: function transfer`
- `primitive/game-data.js:75: function relationId`
- `primitive/game-data.js:76: function addFacility`
- `primitive/game-data.js:77: function clearFacilities`
- `primitive/game-data.js:78: function historyPush`
- `primitive/game-data.js:79: function historyRemove`
- `primitive/game-data.js:80: function itemKind`
- `primitive/game-data.js:81: function isResident`
- `primitive/game-data.js:82: function syncFacilities`
- `primitive/game-data.js:83: function syncHistory`
- `primitive/game-data.js:84: function snapshot`
- `primitive/game-data.js:94: function decode`
- `primitive/game-data.js:108: function inspect`
- `primitive/game-data.js:115: function compare`
- `primitive/runtime/npc.js:2:function npc`
- `primitive/runtime/npc.js:3:function enemy`
- `primitive/runtime/npc.js:4:function record`
- `primitive/runtime/npc.js:5:function release`
- `primitive/runtime/npc.js:6:function samePartnerPerson`
- `primitive/runtime/npc.js:7:function partnerIsAlive`
- `primitive/runtime/npc.js:8:function rememberFamilyUnion`
- `primitive/runtime/npc.js:9:function familyOnlyPartner`
- `primitive/runtime/npc.js:10:function normalizePartners`
- `primitive/runtime/npc.js:11:function kill`
- `primitive/runtime/npc.js:12:function duel`
- `primitive/runtime/npc.js:13:function raidLoss`
- `primitive/runtime/npc.js:15:function residentManagementAvailable`
- `primitive/runtime/npc.js:16:function residentMarriageChoices`
- `primitive/runtime/npc.js:17:function residentDivorce`
- `primitive/runtime/npc.js:18:function residentFacilityChoices`
- `primitive/runtime/npc.js:19:function renderResidentMenu`
- `primitive/runtime/npc.js:30:function residentActions`
- `primitive/runtime/npc.js:33:function person`
- `primitive/runtime/npc.js:34:function item`
- `primitive/runtime/graphics.js:3:function walkAcross`
- `primitive/runtime/graphics.js:4:function advanceTravel`
- `primitive/runtime/graphics.js:5:function homeHutLayout`
- `primitive/runtime/graphics.js:6:function gravePacking`
- `primitive/runtime/graphics.js:7:function chiefSpeaker`
- `primitive/runtime/graphics.js:8:function draw`
- `primitive/runtime/graphics.js:11:function r`
- `primitive/runtime/graphics.js:12:function poly`
- `primitive/runtime/graphics.js:13:function l`
- `primitive/runtime/graphics.js:19:function ridge`
- `primitive/runtime/graphics.js:22:function pine`
- `primitive/runtime/graphics.js:23:function broad`
- `primitive/runtime/graphics.js:29:function hut`
- `primitive/runtime/graphics.js:30:function headdress`
- `primitive/runtime/graphics.js:32:function human`
- `primitive/runtime/graphics.js:45:function animalSprite`
- `primitive/runtime/graphics.js:61:function stoneGrave`
- `primitive/runtime/graphics.js:62:function drawFamilyGraves`
- `primitive/runtime/graphics.js:63:function rock`
- `primitive/runtime/graphics.js:65:function puff`
- `primitive/runtime/graphics.js:66:function cloud`
- `primitive/runtime/graphics.js:81:function drawSkull`
- `primitive/runtime/editor.js:4:function editorEnabled`
- `primitive/runtime/editor.js:5:function editorBuild`
- `primitive/runtime/editor.js:6:function editorResident`
- `primitive/runtime/editor.js:7:function editorAssign`
- `primitive/runtime/editor.js:8:function editorRun`
- `primitive/runtime/editor.js:10:function editorEventAllowed`
- `primitive/runtime/editor.js:11:function editorSpawnEvent`
- `primitive/runtime/editor.js:12:function openEditorEvents`
- `primitive/runtime/editor.js:13:function raidDiagnosticLines`
- `primitive/runtime/editor.js:14:function openEditor`
- `primitive/runtime/editor.js:17:function editorToggleTrait`
- `primitive/runtime/editor.js:18:function editorToggleLatent`
- `primitive/runtime/editor.js:19:function editorArtifactExists`
- `primitive/runtime/editor.js:20:function editorToggleArtifact`
- `primitive/runtime/editor.js:21:function editorResultCards`
- `primitive/runtime/editor.js:22:function appendLifeEditor`
- `primitive/runtime/doctrine.js:5:function genderDoctrineOptions`
- `primitive/runtime/doctrine.js:6:function doctrineEditable`
- `primitive/runtime/doctrine.js:8:function doctrineUnlocked`
- `primitive/runtime/doctrine.js:9:function doctrineValue`
- `primitive/runtime/doctrine.js:10:function genderEligible`
- `primitive/runtime/doctrine.js:11:function normalizeFaith`
- `primitive/runtime/doctrine.js:12:function faithProfile`
- `primitive/runtime/doctrine.js:13:function faithHostility`
- `primitive/runtime/doctrine.js:14:function faithConversionPolicy`
- `primitive/runtime/doctrine.js:15:function templeAuthority`
- `primitive/runtime/doctrine.js:16:function faithHeadPolicy`
- `primitive/runtime/doctrine.js:17:function canHoldFaithHead`
- `primitive/runtime/doctrine.js:18:function pilgrimagePolicy`
- `primitive/runtime/info.js:3:function openInfo`
- `primitive/runtime/info.js:4:function refreshInfo`
- `primitive/runtime/info.js:5:function familyPairKey`
- `primitive/runtime/info.js:6:function familyGraph`
- `primitive/runtime/info.js:7:function union`
- `primitive/runtime/info.js:17:function familyTree`
- `primitive/runtime/info.js:18:function marriageCandidate`
- `primitive/runtime/info.js:19:function proposalAvailable`
- `primitive/runtime/info.js:20:function proposalLabel`
- `primitive/runtime/info.js:21:function proposalProbability`
- `primitive/runtime/info.js:22:function submitProposal`
- `primitive/runtime/info.js:23:function proposalButton`
- `primitive/runtime/info.js:24:function eventDeathCause`
- `primitive/runtime/info.js:25:function markDeathCause`
- `primitive/runtime/info.js:26:function markPlayerFatal`
- `primitive/runtime/info.js:27:function personKiller`
- `primitive/runtime/info.js:28:function personDeathCause`
- `primitive/runtime/info.js:29:function chronicleEvent`
- `primitive/runtime/info.js:30:function controlledLifeEvents`
- `primitive/runtime/info.js:31:function revengeTarget`
- `primitive/runtime/info.js:32:function canStartRevenge`
- `primitive/runtime/info.js:33:function startRevenge`
- `primitive/runtime/info.js:34:function revengeButton`
- `primitive/runtime/info.js:35:function personDetails`
- `primitive/runtime/info.js:36:function knownPeople`
- `primitive/runtime/info.js:38:function selectFilter`
- `primitive/runtime/info.js:39:function personMatchesFilter`
- `primitive/runtime/info.js:40:function peopleView`
- `primitive/runtime/info.js:42:function refreshLog`
- `primitive/runtime/info.js:43:function openSettings`
- `primitive/runtime/info.js:44:function closeModal`
- `primitive/runtime/info.js:46:function itemDetailLines`
- `primitive/runtime/info.js:47:function openItemDetails`
- `primitive/runtime/info.js:48:function inventoryView`
- `primitive/runtime/info.js:50:function toggleLog`
- `primitive/runtime/extensions.js:3:function basicStatCap`
- `primitive/runtime/extensions.js:5:function playerStatusLabels`
- `primitive/runtime/extensions.js:6:function syncStatusCards`
- `primitive/runtime/extensions.js:7:function appendStatusPills`
- `primitive/runtime/extensions.js:9:function resetRuntimeTransition`
- `primitive/runtime/extensions.js:10:function drawTitlePixel`
- `primitive/runtime/extensions.js:11:function titleScreen`
- `primitive/runtime/extensions.js:12:function maskNewGame`
- `primitive/runtime/extensions.js:17:function archiveDepartedVillage`
- `primitive/runtime/extensions.js:18:function resetHouseholdBase`
- `primitive/runtime/extensions.js:19:function captiveHeirRoute`
- `primitive/runtime/extensions.js:20:function captiveHeirCandidates`
- `primitive/runtime/extensions.js:21:function prepareExistingHomeHeir`
- `primitive/runtime/extensions.js:22:function resolveInheritedTitle`
- `primitive/runtime/extensions.js:23:function specialCaptiveHeir`
- `primitive/runtime/extensions.js:24:function fatherIndependenceButton`
- `primitive/runtime/extensions.js:25:function independenceFromFather`
- `primitive/runtime/extensions.js:28:function combatPower`
- `primitive/runtime/extensions.js:29:function combatReady`
- `primitive/runtime/extensions.js:30:function raidProxy`
- `primitive/runtime/extensions.js:31:function npcGearEffect`
- `primitive/runtime/extensions.js:32:function supportFather`
- `primitive/runtime/extensions.js:33:function prepareCombatParticipants`
- `primitive/runtime/extensions.js:34:function raidActor`
- `primitive/runtime/extensions.js:35:function battleSupport`
- `primitive/runtime/extensions.js:36:function raidProbability`
- `primitive/runtime/extensions.js:38:function statusDescription`
- `primitive/runtime/family.js:4:function weightedStat`
- `primitive/runtime/family.js:5:function existingBase`
- `primitive/runtime/family.js:6:function potential`
- `primitive/runtime/family.js:7:function inheritedPotential`
- `primitive/runtime/family.js:8:function grow`
- `primitive/runtime/family.js:9:function deathLocation`
- `primitive/runtime/family.js:10:function applyDeathInventoryLoss`
- `primitive/runtime/family.js:11:function restoreFatalRaidEquipment`
- `primitive/runtime/family.js:12:function bloodAncestors`
- `primitive/runtime/family.js:13:function bloodRelation`
- `primitive/runtime/family.js:14:function heirCandidates`
- `primitive/runtime/family.js:15:function heirLabel`
- `primitive/runtime/family.js:18:function inheritChiefTitle`
- `primitive/runtime/family.js:19:function formerLeaderPartner`
- `primitive/runtime/family.js:20:function villageMembers`
- `primitive/runtime/family.js:21:function familyRelationHere`
- `primitive/runtime/family.js:22:function reclassifyVillageMembership`
- `primitive/runtime/family.js:23:function reclassifyCollateralSiblings`
- `primitive/runtime/family.js:24:function collateralHeir`
- `primitive/runtime/family.js:25:function succession`
- `primitive/runtime/family.js:26:function endLine`
- `primitive/runtime/family.js:27:function legitimateChild`
- `primitive/runtime/family.js:28:function legitimizeChild`
- `primitive/runtime/family.js:29:function hasInheritableTitle`
- `primitive/runtime/family.js:30:function successionResidentDeparture`
- `primitive/runtime/family.js:31:function currentControlledRank`
- `primitive/runtime/family.js:32:function rememberControlledPeriod`
- `primitive/runtime/family.js:33:function controlledAncestorMeta`
- `primitive/runtime/family.js:34:function chooseHeir`
- `primitive/runtime/era.js:4:function recommendedCulture`
- `primitive/runtime/era.js:5:function normalizeEra`
- `primitive/runtime/era.js:9:function canFoundDynasty`
- `primitive/runtime/era.js:10:function migrationResidents`
- `primitive/runtime/era.js:11:function migrationRange`
- `primitive/runtime/era.js:12:function migrationLossText`
- `primitive/runtime/era.js:13:function foundDynasty`
- `primitive/runtime/era.js:14:function openDynasty`
- `primitive/runtime/actions.js:2:function button`
- `primitive/runtime/actions.js:3:function opt`
- `primitive/runtime/actions.js:4:function action`
- `primitive/runtime/actions.js:5:function set`
- `primitive/runtime/actions.js:6:function kinshipDistances`
- `primitive/runtime/actions.js:7:function kinshipAllowed`
- `primitive/runtime/actions.js:9:function actualMarriagePairs`
- `primitive/runtime/actions.js:10:function marriagePairsFor`
- `primitive/runtime/actions.js:11:function marriagePolicy`
- `primitive/runtime/actions.js:12:function canMarry`
- `primitive/runtime/actions.js:13:function divorceAllowed`
- `primitive/runtime/actions.js:14:function endMarriage`
- `primitive/runtime/actions.js:15:function knownMatchCandidate`
- `primitive/runtime/actions.js:16:function canMatchChild`
- `primitive/runtime/actions.js:17:function matchChild`
- `primitive/runtime/actions.js:18:function openMatchChild`
- `primitive/runtime/actions.js:19:function familyMarriageButtons`
- `primitive/runtime/actions.js:21:function royalMarriage`
- `primitive/runtime/actions.js:22:function divorcePartner`
- `primitive/runtime/actions.js:23:function registerExistingPerson`
- `primitive/runtime/actions.js:24:function marry`
- `primitive/runtime/actions.js:25:function canCaptiveConcubine`
- `primitive/runtime/actions.js:26:function convertCaptiveConcubine`
- `primitive/runtime/actions.js:27:function loseChief`
- `primitive/runtime/actions.js:28:function rareIndex`
- `primitive/runtime/state.js:4:function newName`
- `primitive/runtime/state.js:5:function fresh`
- `primitive/runtime/state.js:7:function josa`
- `primitive/runtime/ui.js:3:function residentStats`
- `primitive/runtime/ui.js:4:function renderStats`
- `primitive/runtime/ui.js:7: function icon`
- `primitive/runtime/ui.js:8: function cell`
- `primitive/runtime/ui.js:14:function heirStats`
- `primitive/runtime/ui.js:17:function showSceneNotice`
- `primitive/runtime/ui.js:18:function homePanel`
- `primitive/runtime/ui.js:19:function homeSubButton`
- `primitive/runtime/ui.js:20:function homeBack`
- `primitive/runtime/ui.js:21:function homeDevelopmentStage`
- `primitive/runtime/ui.js:22:function developmentMissing`
- `primitive/runtime/ui.js:23:function developmentNotice`
- `primitive/runtime/ui.js:24:function openHomeDevelopment`
- `primitive/runtime/ui.js:25:function openHomePartners`
- `primitive/runtime/ui.js:26:function openHomePartner`
- `primitive/runtime/ui.js:27:function openHomeSuccession`
- `primitive/runtime/ui.js:28:function openDogManagement`
- `primitive/runtime/ui.js:29:function renderHomeMenu`
- `primitive/runtime/ui.js:31:function annotateChoice`
- `primitive/runtime/ui.js:32:function encounterEffect`
- `primitive/runtime/ui.js:33:function facilityEffect`
- `primitive/runtime/ui.js:34:function residentStatGrid`
- `primitive/runtime/ui.js:35:function residentCard`
- `primitive/runtime/ui.js:36:function residentIdentity`
- `primitive/runtime/ui.js:37:function residentJobLabel`
- `primitive/runtime/ui.js:38:function groupEncounterChoices`
- `primitive/runtime/ui.js:39:function openBuildChoices`
- `primitive/runtime/ui.js:40:function openWarInfo`
- `primitive/runtime/ui.js:42:function sortedResidents`
- `primitive/runtime/ui.js:43:function residentSortControls`
- `primitive/runtime/ui.js:44:function render`
- `primitive/runtime/ui.js:67:function tab`
- `primitive/runtime/startup.js:5:function normalizeEquipment`
- `primitive/runtime/startup.js:6:function equippedItem`
- `primitive/runtime/startup.js:7:function equipmentEffect`
- `primitive/runtime/startup.js:8:function equipmentChanceBonus`
- `primitive/runtime/startup.js:9:function damagePlayer`
- `primitive/runtime/startup.js:10:function chiefRareIndex`
- `primitive/runtime/startup.js:11:function materialRank`
- `primitive/runtime/startup.js:12:function awardMaterial`
- `primitive/runtime/startup.js:13:function huntingByproducts`
- `primitive/runtime/startup.js:14:function materialMatches`
- `primitive/runtime/startup.js:15:function craftMaterials`
- `primitive/runtime/startup.js:16:function craftMakers`
- `primitive/runtime/startup.js:17:function craftingChance`
- `primitive/runtime/startup.js:18:function gearActionAllowed`
- `primitive/runtime/startup.js:19:function craftAllowed`
- `primitive/runtime/startup.js:20:function craftEquipment`
- `primitive/runtime/startup.js:21:function setEquipment`
- `primitive/runtime/startup.js:22:function gearColor`
- `primitive/runtime/startup.js:38:function drawGearIcon`
- `primitive/runtime/startup.js:39:function gearIcon`
- `primitive/runtime/startup.js:40:function equipmentItemText`
- `primitive/runtime/startup.js:41:function gearModal`
- `primitive/runtime/startup.js:42:function gearButton`
- `primitive/runtime/startup.js:43:function equipmentPanel`
- `primitive/runtime/startup.js:44:function equipmentTile`
- `primitive/runtime/startup.js:46:function materialIcon`
- `primitive/runtime/startup.js:47:function gearSection`
- `primitive/runtime/startup.js:48:function gearTabs`
- `primitive/runtime/startup.js:49:function openEquipment`
- `primitive/runtime/startup.js:50:function openCrafting`
- `primitive/runtime/startup.js:52:function paged`
- `primitive/runtime/startup.js:57:function earlyExploreType`
- `primitive/runtime/startup.js:62:function syncGameViewport`
- `primitive/runtime/startup.js:63:function queueGameViewport`
- `primitive/runtime/startup.js:64:function resetGameViewport`
- `primitive/runtime/startup.js:111:function musicNote`
- `primitive/runtime/startup.js:112:function musicSchedule`
- `primitive/runtime/startup.js:113:function startMusic`
- `primitive/runtime/startup.js:114:function changeMusic`
- `primitive/runtime/startup.js:119:function warCrowdBurst`
- `primitive/runtime/startup.js:120:function syncWarSound`
- `primitive/runtime/startup.js:121:function unlockWarSound`
- `primitive/runtime/startup.js:129:function scheduleChoiceLayout`
- `primitive/runtime/startup.js:130:function bindChoiceDrag`
- `primitive/runtime/startup.js:131:function applyChoiceLayout`
- `primitive/runtime/startup.js:136:function integrityReport`
- `primitive/runtime/turns.js:2:function tick`
- `primitive/runtime/turns.js:3:function captorPersonId`
- `primitive/runtime/turns.js:4:function captorArchiveMatch`
- `primitive/runtime/turns.js:5:function isKnownCaptor`
- `primitive/runtime/turns.js:6:function marriageRelationship`
- `primitive/runtime/turns.js:7:function relationshipEntriesFor`
- `primitive/runtime/turns.js:8:function captorRelationLabel`
- `primitive/runtime/turns.js:9:function syncCaptiveUnion`
- `primitive/runtime/turns.js:11:function recoverLegacyCaptors`
- `primitive/runtime/turns.js:12:function captivityHistoryFor`
- `primitive/runtime/turns.js:13:function registerCaptorEnemy`
- `primitive/runtime/turns.js:14:function syncCaptivityHistory`
- `primitive/runtime/turns.js:15:function isReturningCaptor`
- `primitive/runtime/turns.js:16:function returningCaptorRaid`
- `primitive/runtime/turns.js:17:function captivityChildren`
- `primitive/runtime/turns.js:19:function raidRecovery`
- `primitive/runtime/turns.js:20:function raidDiagnostics`
- `primitive/runtime/turns.js:21:function raid`
- `primitive/runtime/turns.js:22:function moveScene`
- `primitive/runtime/turns.js:23:function home`
- `primitive/runtime/turns.js:24:function explore`
- `primitive/runtime/turns.js:25:function marketAmount`
- `primitive/runtime/turns.js:26:function marketExchange`
- `primitive/runtime/turns.js:27:function exploreArrival`
- `primitive/runtime/turns.js:28:function snapshotStats`
- `primitive/runtime/turns.js:29:function deltaLog`
- `primitive/runtime/turns.js:30:function finish`
- `primitive/runtime/turns.js:31:function chance`
- `primitive/runtime/turns.js:33:function capturePlayer`
- `primitive/runtime/turns.js:34:function captiveEscapeBonus`
- `primitive/runtime/turns.js:35:function addCaptiveEscapeBonus`
- `primitive/runtime/turns.js:36:function returnFromCaptivity`
- `primitive/runtime/turns.js:37:function resolveDeadCaptor`
- `primitive/runtime/turns.js:38:function captiveTurn`
- `primitive/runtime/turns.js:39:function escapeChance`
- `primitive/runtime/turns.js:41:function captiveFamilyEvent`
- `primitive/runtime/world.js:2:function majorEvent`
- `primitive/runtime/world.js:3:function initLogs`
- `primitive/runtime/world.js:5:function primaryActionNotice`
- `primitive/runtime/world.js:6:function queueActionNotice`
- `primitive/runtime/world.js:7:function log`
- `primitive/runtime/world.js:8:function save`
- `primitive/runtime/world.js:9:function syncFamilyGraves`
- `primitive/runtime/world.js:10:function normalizeWorld`
- `primitive/runtime/world.js:11:function giveRare`
- `primitive/runtime/world.js:12:function transferRare`
- `primitive/runtime/world.js:14:function distinguishNames`
- `primitive/runtime/world.js:16:function normalizeLuck`
- `primitive/runtime/world.js:19:function hasArtifact`
- `primitive/runtime/world.js:20:function artifactBonus`
- `primitive/runtime/world.js:21:function effectiveLuck`
- `primitive/runtime/world.js:22:function luckFactor`
- `primitive/runtime/world.js:23:function luckChance`
- `primitive/runtime/world.js:24:function discoverArtifact`
- `primitive/runtime/world.js:25:function nearbyExplore`
- `primitive/runtime/world.js:31:function facilityBuildReason`
- `primitive/runtime/world.js:32:function buildingCount`
- `primitive/runtime/world.js:33:function animalSpace`
- `primitive/runtime/world.js:34:function jobs`
- `primitive/runtime/world.js:35:function residentWorker`
- `primitive/runtime/world.js:36:function facilityWorkers`
- `primitive/runtime/world.js:37:function npcHealth`
- `primitive/runtime/world.js:38:function syncNpcHealth`
- `primitive/runtime/world.js:39:function normalizeNpcHealth`
- `primitive/runtime/world.js:40:function hurtNpc`
- `primitive/runtime/world.js:41:function annualFoodConsumption`
- `primitive/runtime/world.js:42:function annualEconomyEstimate`
- `primitive/runtime/world.js:43:function livingDogs`
- `primitive/runtime/world.js:44:function recoverNpcHealth`
- `primitive/runtime/world.js:45:function uniquePeople`
- `primitive/runtime/world.js:46:function homeAlive`
- `primitive/runtime/world.js:47:function homeFamily`
- `primitive/runtime/world.js:48:function guardFight`
- `primitive/runtime/world.js:50:function jobCapacity`
- `primitive/runtime/world.js:51:function canAssign`
- `primitive/runtime/world.js:52:function canSwapJob`
- `primitive/runtime/world.js:53:function assignFacilityJob`
- `primitive/runtime/world.js:54:function facilityRecommendations`
- `primitive/runtime/world.js:55:function openFacilityAssign`
- `primitive/runtime/world.js:57:function focusScene`
- `primitive/runtime/world.js:58:function clearSceneFocus`
- `primitive/runtime/world.js:59:function enforceFacilityCapacity`
- `primitive/runtime/world.js:61:function residentTitle`
- `primitive/runtime/world.js:62:function canDeclareHighChief`
- `primitive/runtime/world.js:63:function warDefenders`
- `primitive/runtime/world.js:64:function warEnemies`
- `primitive/runtime/world.js:65:function warPower`
- `primitive/runtime/world.js:66:function warSummary`
- `primitive/runtime/world.js:67:function warChance`
- `primitive/runtime/world.js:68:function scheduleWar`
- `primitive/runtime/world.js:69:function launchScheduledWar`
- `primitive/runtime/world.js:70:function startWar`
- `primitive/runtime/world.js:71:function abductFamily`
- `primitive/runtime/world.js:72:function abductedFamily`
- `primitive/runtime/world.js:73:function rescueFamily`
- `primitive/runtime/world.js:74:function rescueMenu`
- `primitive/runtime/world.js:75:function resolveWar`
- `primitive/runtime/world.js:78:function currentBeast`
- `primitive/runtime/world.js:79:function skullItems`
- `primitive/runtime/world.js:80:function awardSkull`
- `primitive/runtime/world.js:81:function displayedSkull`
- `primitive/runtime/world.js:82:function decorateSkull`
- `primitive/runtime/world.js:83:function openSkullDecor`
- `primitive/runtime/life.js:5:function increaseMutualAffinity`
- `primitive/runtime/life.js:6:function personByFid`
- `primitive/runtime/life.js:7:function giftMaterials`
- `primitive/runtime/life.js:8:function newGiftPreference`
- `primitive/runtime/life.js:9:function desiredGift`
- `primitive/runtime/life.js:10:function matchingGifts`
- `primitive/runtime/life.js:11:function giftAllowed`
- `primitive/runtime/life.js:12:function givePreferredGift`
- `primitive/runtime/life.js:13:function giftWidget`
- `primitive/runtime/life.js:14:function proposalRecord`
- `primitive/runtime/life.js:15:function markProposalRecord`
- `primitive/runtime/life.js:16:function incomingCandidate`
- `primitive/runtime/life.js:17:function rollIncomingProposal`
- `primitive/runtime/life.js:18:function showPendingProposal`
- `primitive/runtime/life.js:19:function answerIncomingProposal`
- `primitive/runtime/life.js:20:function householdIds`
- `primitive/runtime/life.js:21:function autonomousFamilyBirths`
- `primitive/runtime/life.js:22:function independentFamily`
- `primitive/runtime/life.js:23:function familyCardClass`
- `primitive/runtime/life.js:26:function affinityKey`
- `primitive/runtime/life.js:27:function affinity`
- `primitive/runtime/life.js:28:function setAffinity`
- `primitive/runtime/life.js:29:function initParentAffinity`
- `primitive/runtime/life.js:30:function normalizeAffinity`
- `primitive/runtime/life.js:32:function affinityText`
- `primitive/runtime/life.js:34:function rememberScroll`
- `primitive/runtime/life.js:35:function scrollRestore`
- `primitive/runtime/life.js:36:function rememberChoices`
- `primitive/runtime/life.js:37:function restoreChoices`
- `primitive/runtime/life.js:38:function resetNewGame`
- `primitive/runtime/life.js:39:function leaveEquipment`
- `primitive/runtime/life.js:40:function finishWithoutYear`
- `primitive/runtime/life.js:47:function lifeEraAllowed`
- `primitive/runtime/life.js:48:function nextNpcId`
- `primitive/runtime/life.js:49:function lifeRecords`
- `primitive/runtime/life.js:50:function lifeGroups`
- `primitive/runtime/life.js:51:function lifeAge`
- `primitive/runtime/life.js:52:function lifeInit`
- `primitive/runtime/life.js:53:function lifeLabels`
- `primitive/runtime/life.js:54:function lifeReduction`
- `primitive/runtime/life.js:55:function restGain`
- `primitive/runtime/life.js:56:function menopauseChance`
- `primitive/runtime/life.js:57:function naturalDeathChance`
- `primitive/runtime/life.js:58:function mergeLifeCopies`
- `primitive/runtime/life.js:59:function syncLifeCopies`
- `primitive/runtime/life.js:60:function normalizeLife`
- `primitive/runtime/life.js:61:function traitRecord`
- `primitive/runtime/life.js:62:function lifeGain`
- `primitive/runtime/life.js:63:function advanceLife`
- `primitive/runtime/life.js:64:function applyLifeAgeDamage`
- `primitive/runtime/life.js:65:function canBirthPair`
- `primitive/runtime/life.js:66:function inheritLife`
- `primitive/runtime/life.js:67:function makeLifeChildren`
- `primitive/runtime/life.js:68:function canAdopt`
- `primitive/runtime/life.js:69:function adoptPerson`
- `primitive/runtime/life.js:70:function adoptionButton`
- `primitive/runtime/life.js:71:function ancestorBirthButtons`
- `primitive/runtime/life.js:72:function proposalFinal`
- `primitive/runtime/life.js:73:function giftRank`
- `primitive/runtime/life.js:74:function encounterProposal`
- `primitive/runtime/life.js:75:function recoverEnemyItems`
- `primitive/runtime/life.js:76:function tryLongevityFood`
- `primitive/runtime/life.js:77:function regionSeed`
- `primitive/runtime/life.js:78:function seedIcon`
- `primitive/runtime/life.js:79:function showSeedIcons`
- `primitive/runtime/life.js:81:function drawArtifactPixel`
- `primitive/runtime/life.js:88:function awardIcon`
- `primitive/runtime/life.js:89:function negativeCardSound`
- `primitive/runtime/life.js:90:function awardSound`
- `primitive/runtime/life.js:96:function resultBusy`
- `primitive/runtime/life.js:97:function setResultSpeed`
- `primitive/runtime/life.js:98:function scheduleResults`
- `primitive/runtime/life.js:99:function queueResultStats`
- `primitive/runtime/life.js:100:function queueItemAward`
- `primitive/runtime/life.js:101:function resultIcon`
- `primitive/runtime/life.js:102:function lineResult`
- `primitive/runtime/life.js:103:function flushResultCards`
- `primitive/runtime/life.js:104:function resultDelay`
- `primitive/runtime/life.js:105:function cancelResultCards`
- `primitive/runtime/life.js:106:function skipResultCards`
- `primitive/runtime/life.js:107:function showResultCards`
- `primitive/runtime/customs.js:8:function doctrineLabel`
- `primitive/runtime/customs.js:11:function canSetCustoms`
- `primitive/runtime/customs.js:12:function recordDoctrineChange`
- `primitive/runtime/customs.js:13:function setCustom`
- `primitive/runtime/customs.js:14:function applyCulturePreset`
- `primitive/runtime/customs.js:15:function setTenet`
- `primitive/runtime/customs.js:16:function openCustoms`
- `primitive/runtime/token.js:3:function forgetToken`

## 확정 기획과 제안값

족장·대족장의 직계 후손은 가장 높은 확률을 받는다. 친형제자매와 공식 입양 자녀는 같은 기본 확률을 받는다. 이복형제자매, 조카, 기타 방계도 자격 대상이다. 혼인만으로 연결된 비혈연 가족은 자격이 없다. 미성년은 성인보다 낮고, 남녀 기본 확률은 동일하며, 시대·교리의 제한은 별도 적용한다.

| 관계 | 성인 제안 | 미성년 제안 |
|---|---:|---:|
| 직계 후손 | 65% | 15% |
| 친형제자매·입양 자녀 | 50% | 10% |
| 이복형제자매 | 40% | 8% |
| 조카 | 35% | 5% |
| 기타 방계 | 25% | 3% |
| 혼인만으로 연결된 비혈연 | 자격 없음 | 자격 없음 |

확률 수치는 미확정이다. 왕위·황제위는 기획 미설정이다. 현재 실행값은 SUC-03 및 04 문서를 참조한다.

### ID-03 현재 유전 확률표

x는 동성 부모, y는 다른 부모의 기본 능력이다. 각 능력별 독립 정수 난수 1~100을 사용한다.

| 입력 | 하락 | 상승 |
|---|---|---|
| x=y | x≥9면 0, 그 외 10% | 상한 0, 그 외 30% |
| y<x | x=시대 상한이면 8%, 그 외 x=9이면 15%, 나머지 min(70,30+5(x−y))% | 상한 0, 그 외 5% |
| y>x | x≥9면 0, 그 외 5% | min(75,30+5(y−x)+(y≥9이면 10))% |

양부모가 모두 9 이상이거나 x=1이면 하락 0. 기본 상한 미만에서 다산인 모친이 있으면 상승에 최대 10%p 추가하되 하락과 합계 100% 이내. 하락/상승 결과는 각각 −1/+1, 나머지는 유지. 확정 원칙은 동성 부모 중심, 높은 구간의 낮은 하락률, 낮은 배우자와 반복 혼인 시 하락 가능성, 10의 희소성이다. 전체 부모 조합과 장기 세대 분포는 실행 검증 필요다.

### BAT-02 습격자 선택

turns.js raid는 일반 판정 성공 뒤 대족장이면 전쟁 예약으로 분기한다. 일반 경로에서는 생존·비거주·미구금·현재 배우자 아님·raider 표시 보유인 기존 NPC를 선별한다. 보호되는 독립 아버지 관계는 제외한다. 기존 후보가 있으면 40%로 그중 하나를 재사용하고, 그 외에는 npc('raid')를 생성한다. 이 함수의 일반 후보 추출은 raider가 없는 외부 인물을 즉석 전환하지 않는다. 강제 복수 및 기존 납치범 재습격은 별도 진입 경로다. 앞으로의 습격자 선정 기획은 보류한다.

### 이벤트 선택지 25개 상세 색인

값은 opt 기본값이다. world.js luckChance에서 운 및 장비를 더하고 반올림·clamp한다. 전투·대화 계열 운 최대 5%p, 사냥·청혼·이주·선거 지지 등 최대 10%p, 채집 최대 15%p. 탐험 이벤트 해결의 연간 처리 및 귀환은 EVT-01 참조.

| 선택 | 조건·기본 확률 | 결과 | 위치 |
|---|---|---|---|
| EVT-02 시장 | 분모 2·3·4, 교환량 1 미만 비활성 | 식량 감소와 같은 재산 증가, 1:1 | ui.js:56 |
| EVT-02 채집 | 열매 선택, 씨앗 R≤5×운 계수 및 미보유 | 식량 +3~8, 지역 씨앗 선택 추가 | ui.js:57 |
| EVT-02 돌 조사 | 채집지 | item 호출 | ui.js:57 |
| BAT-01 개 길들이기 | 식량≥1, 생존 개<3, 40+힘×4+지략×3 | 양쪽 식량 −1. 성공 HP30·수명10~30 개, 실패 HP −26~30 | ui.js:58 |
| BAT-01 가축 포획 | 우리 여유, 40+힘×4+지략×3 | 성공 가축 +1, 실패 로그 | ui.js:58 |
| BAT-01 가축 사냥 | 45+힘×4+지략×2 | 성공 닭2/돼지5/소10 및 부산물, 실패 로그 | ui.js:58 |
| BAT-01 야생 사냥 | 35+힘×6 | 식량 +6~12, 재산 +2, 명성 +1, 부산물 / HP −18 | ui.js:59 |
| REL-05 대화 | 35+화술×6 | 상호 호감 +15, 명성 +2 및 이력 / 실패 로그 | ui.js:60 |
| REL-03 이주 | 비거주, 25+화술×5+명성×2 | resident, joinedByMigration, job food / 거절 | ui.js:60 |
| MAR-01 조우 중 청혼 | canMarry. 왕이면 왕실, 그 외 일반 및 희귀품 선택. 희귀품 미보유 시 비활성 | royalMarriage 또는 encounterProposal. 확률표와 교리 참조 | ui.js:60 |
| REL-05 구출 도움 | rescue 및 식량≥3 | 식량 −3, 명성 +4, 상호 호감 +10 | ui.js:60 |
| ECO-03 조우 교역 | trade 및 식량≥3 | 식량 −3, 재산 +4 또는 병 유물 +6 | ui.js:60 |
| ITM-01 희귀품 구매 | rare, 비유물 희귀품, 재산≥5 | 재산 −5 및 transferRare | ui.js:60 |
| BAT-01 조우 살해 | rare, 비유물 물품, 30+지략×6 | 사망·악행 +5·물품 이전, R<35 목격 시 원한 +5 / 원한 +4·HP −25 | ui.js:60 |
| ERA-01 족장 힘 | 성별 교리, 20+힘×7 | 족장·명성 +5 / HP −25·원한 +1 | ui.js:61 |
| ERA-01 족장 화술 | 성별 교리, 20+화술×7+명성×2 | 족장·명성 +5 / 원한 +1 | ui.js:61 |
| ERA-01 족장 기만 | 성별 교리, 20+지략×7 | 족장·명성 +5 / 원한 +4 | ui.js:61 |
| ERA-01 족장 헌납 | 성별 교리, 희귀 조개, 85 | 성공 시 물품 소모·족장·명성 +5 / 원한 +1 | ui.js:61 |
| ERA-01 족장 식량 | 성별 교리, 식량≥8, 75 | 양쪽 식량 −8. 족장·명성 +5 / 원한 +1 | ui.js:61 |
| EVT-02 동굴 | 45+지략×5 | 장수 식품 판정과 item(R<25×운계수) / HP −20 | ui.js:62 |
| BAT-01 맹수 전투 | 설원 외 곰 대체 25%, 25+힘×7 | 식량 +5, 명성 +1, 부산물·머리뼈 / HP −35 | ui.js:63 |
| BAT-01 맹수 도주 | 45+지략×5 | 귀환 / HP −15 | ui.js:63 |
| BAT-05 전쟁 | 일반·적국·탈환, warChance와 참전 정보 | resolveWar 호출. 내부 선택·사상 분기는 별도 상세화 필요 | ui.js:64 |
| BAT-04 습격 전투 | raidProbability, 실제 전투자·지원·집 개 5%p씩 | 승리 명성 +2, 조건부 회수, 재습격자 사살 또는 R≤40 생포. 패배 raidLoss 및 성인 여성 포획 | ui.js:65 |
| BAT-04 재산 양도 | 습격 메뉴에서 직접 선택 | 재산 최대 5 감소, 일반 귀환 | ui.js:65 |

전쟁 피해·납치와 탈환, 제작, 개별 유물과 시설은 [상세 규칙](10-combat-items-economy.md), 교리 옵션은 [교리와 참조](13-doctrine-and-references.md)를 참조한다.
