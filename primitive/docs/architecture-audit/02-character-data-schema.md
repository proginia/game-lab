# 인물 데이터

| 분류 | 저장 필드 | 생성·변경·사용 | 보존 판단 |
|---|---|---|---|
| 식별 | fid, id, npcId, name, sex | attach, legacyIds, npc, distinguishNames | FID 원본 키, 수치 NPC ID 호환. 이름 변경 가능 |
| 출생 | born, father, mother, adoptiveParent, captiveBirth, birthHousehold | makeLifeChildren, captiveFamilyEvent, captiveHeirRoute | 원본 및 사후 관계 보존. birthHouseholdCurrent는 가변 |
| 능력 | base, power, speech, cunning, beauty, luck | potential, inheritedPotential, grow, effectiveLuck | base와 파생 능력 병존. 레거시 재계산 검증 필요 |
| 생애 | age, alive, hp, traits, latentTraits, menopause, birthCount, lastMenopauseYear, lastAutoBirthYear | lifeInit, advanceLife, normalizeLife | born 있는 age는 파생. 연도별 중복 방지 키 유지 |
| 소속·직업 | resident, independent, job, enslaved, captor, taken, abducted, abductionFaction, abductionWasResident, captiveAt, villageAbsent | homeAlive, residentWorker, independentFamily, returnFromCaptivity | 현재 상태. 피랍과 포로에 별도 키 공간 |
| 관계 | concubine, relation, spouse, formerPartnerIds, affection | marriageRelationship, familyRelationHere, affinity | familyUnions·부모 링크와 투영 필드 병존 |
| 이력 | history, title, deathCause, deathYear, deathAge, killerFid, killerName, finalRank, generation, successionResolved | record, kill, rememberControlledPeriod, chooseHeir | 사후 보존. 현 통치권은 s의 별도 플래그 |
| 소유 | items, 장착 참조 | GameData.transfer, equippedItem | 본문은 itemTable, 인물은 characterItems |
| 임시 | entities/groups/active/births Map, 캐시, 장면 및 카드 | GameData.context, render | 비직렬화. 진행 중 이벤트는 저장 |

snapshot은 characters에서 items와 spouse를 분리하고 나머지 열거 가능 키를 보존한다. 프로젝트별 동적 키의 전수 대조와 키별 전체 읽기·쓰기 위치는 후속 상세화 대상이다.

## 동적 필드 보충

기존 표와 아래 색인의 고유 키는 68개다. 이 숫자는 확인용 필드 목록이며 모든 동적 별칭을 포괄한다는 의미가 아니다. spouseId는 저장 표현, items는 소유 참조로 분리된다.

| 필드 | 형식·부재 기본 | 초기화·변경·조회 | 보존 |
|---|---|---|---|
| captiveAt / captiveBirth | 수치 NPC ID / 회차·부모 FID·연도 객체, 부재 가능 | captiveFamilyEvent 기록, returnFromCaptivity에서 captiveAt 삭제, captiveHeirRoute 출생 기록 읽기 | 현재 상태와 출생 이력 분리, 출생 원본 사후 보존 |
| birthHousehold / birthHouseholdCurrent | 문자열, 부재 가능 | captiveFamilyEvent 생성, returnFromCaptivity 귀환 후 현재값 home | 출생 당시 값은 보존, 현재값은 소속 |
| abductionFaction / abductionWasResident | 파벌 참조 / 불리언, 부재 가능 | 전쟁/탈환 처리에서 현재 파벌과 이전 주민 여부 | 구조 중 전이 정보 |
| lastAutoBirthYear / lastMenopauseYear | 연도 수치, 부재 가능 | autonomousFamilyBirths / advanceLife의 동일 연도 중복 방지 | 저장 유지, 사후에는 역사 분석 외 실행 의존 없음 |
| metCount / rareRolled | 수치 / 불리언, 부재 가능 | exploreArrival에서 증가·설정, 최초 희귀품 재판정 차단 | 재조우 진행 상태 |
| joinedByMigration / released | 불리언, 부재 가능 | 이주 성공 / npc.js release에서 기록, 현 주민 여부와 별도 | 과거 이주·해방 표식 |
| villageAbsent | 불리언, 부재 가능 | reclassifyVillageMembership 설정·삭제, homeFamily 필터, 귀환 시 삭제 | 현재 소속 파생/보정용 |
| successionResolved / formerPartnerIds | 불리언 / FID 배열 | 계승 시 설정, 레거시 부모 추정 가드 및 actualMarriagePairs 참조 | 마이그레이션·과거 관계 유지 |

추적 키: `id`, `fid`, `npcId`, `name`, `sex`, `born`, `age`, `hp`, `alive`, `base`, `power`, `speech`, `cunning`, `beauty`, `luck`, `affection`, `trait`, `title`, `traits`, `latentTraits`, `items`, `equipment`, `history`, `father`, `mother`, `adoptiveParent`, `legitimate`, `birthCount`, `menopause`, `lastMenopauseYear`, `lastAutoBirthYear`, `desiredGift`, `resident`, `independent`, `job`, `enslaved`, `captor`, `taken`, `abducted`, `abductionFaction`, `abductionWasResident`, `captiveAt`, `captiveBirth`, `birthHousehold`, `birthHouseholdCurrent`, `villageAbsent`, `concubine`, `relation`, `spouse`, `spouseId`, `formerPartnerIds`, `chief`, `highChief`, `king`, `emperor`, `generation`, `finalRank`, `successionResolved`, `deathCause`, `deathYear`, `deathAge`, `killerFid`, `killerName`, `raider`, `rareRolled`, `metCount`, `joinedByMigration`, `released`.

속성별 정적 대입·삭제·참조 후보는 [AST 교차 참조](12-character-ast-references.md), 인물 외부 구조는 [관계 참조](13-doctrine-and-references.md)를 참조한다.
