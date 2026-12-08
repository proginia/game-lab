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
