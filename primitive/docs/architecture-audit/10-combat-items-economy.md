# 전투·아이템·경제 분기 보충

| 규칙 | 소스 위치·조건 | 판정과 변경 |
|---|---|---|
| BAT-03 습격 전력 | extensions.js raidProbability | 20+실제 전투자 전투력×3+마을 생존 개당 5−(적 힘−5)×5. 지원 아버지는 전투력×1.5와 장비 전투 보정×0.5. 주인공은 luckChance, 대리자는 자신의 운 및 장비로 반올림·clamp |
| BAT-03 경비 흡수 | world.js guardFight, 마을만 | 승리 R(10,30), 패배 10+4×(적 힘−1)+R(0,4). 경비 순서대로 현재 HP까지 흡수. 대리·지원 중복 배제. 잔여 피해는 실제 전투자, 대리자 방어구 적용 |
| BAT-03 지원 피해 | world.js guardFight | 지원자 별도 R(5,18/35) 방어구 감소. 적 HP는 실제 공격력×3/1 감소, 최저 1. 마을 개 피해 각각 R(0,18/42), HP0 사망 |
| BAT-05 예약 | world.js scheduleWar/launchScheduledWar | 기존 예약 있으면 중복 금지. 만기 +R(1,2)년. 왕은 적대 문명 후보 사용. 생존·비포로에서 만기 시작 |
| BAT-05 편성 | world.js warDefenders/warEnemies/warSummary | 성인 유효 주민, 성인 남성 가족, 지원자 FID 중복 제거. 미성년 자녀 피해 전용. 전력은 주인공 힘+아군 힘 합과 적 생존 힘 합. round(100×아군/max(1,양측합)+전투 장비), 5~95 |
| BAT-05 피해 | world.js resolveWar | R(1,100)≤승률. 아군·피해 전용 R(0,18/42), 적 R(0,45/18), 주인공 R(5,20/65), 승리/패배 순. 치명상에 상대 가해자, 아군 사망 시 적 원수 등록 |
| BAT-05 후속 | world.js resolveWar | 승리 warWins+1·명성+5, 탈환이면 해당 파벌 구출. 패배 재산 최대 −5, 비탈환만 납치. home→사망 시 계승→렌더→가능하면 건국 선택 |
| BAT-05 납치·탈환 | world.js abductFamily/rescueFamily | 동거 성인 여성, 배우자 또는 비폐경, 각 R≤min(100,30+7×외모). 기존 주민 여부 보관, resident false. 해당 파벌 승리 시 abducted 및 파벌 해제와 이전 거주 복구. 직업을 따로 복원하지 않음 |
| ITM-02 장착·효과 | startup.js equippedItem/equipmentEffect/equipmentChanceBonus | 손·몸·장식 각 1개, 현재 가방 내 ID·슬롯 일치 필요. 일반/황금/무지개 등급 배열의 합. 이주는 장비 보정 0, 사냥 hunt, 전투 combat, 설득 persuade |
| ITM-02 제작 | startup.js craftMaterials/craftMakers/craftEquipment | 유효 장소, 가방·창고 재료, 직접 허용 일반품 또는 작업장 배치 인원. 힘 상한 적용 후 일반 45+5×(힘−1), 황금 15+5×(힘−1), 무지개 3+3×(힘−1), 노예 ×0.8 반올림. R≤확률이면 재료 소모 및 같은 등급 새 ID·제작자·재료 이력, 실패 시 R≤30 소멸. 연도 추가 없음 |
| ITM-03 발견 | world.js discoverArtifact | 18세 미만 home 주변 탐색 경로. 발견 이력·가방·창고·보존 마을·전체 인물 소유에서 제외한 후보, random <0.025×운계수, 균등 선택. 유물 등급, 고유 ID, 최초 발견 이력 |
| ITM-03 붉은 보석 | game-definitions.js artifacts | 가방 보유 힘 +3 |
| ITM-03 푸른 보석 | 같은 정의 | 지략 +3 |
| ITM-03 녹색 보석 | 같은 정의 | 외모 +3 |
| ITM-03 신의 돌판 | game-definitions.js, turns.js finish | 화술 +3, finish에서 양의 명성 증가분 한 번 추가 |
| ITM-03 투명한 보석 그릇 | game-definitions.js, ui.js trade | 운 +20 유효 운 상한 적용, 조우 교역 수익 4→6 |
| ITM-03 유물 보호 경계 | npc.js raidLoss, era.js foundDynasty | 일반 습격 약탈 후보에서 제외. 문명 이동 손실 풀은 가방·창고를 합치며 유물 필터가 없다. 포로 자산 이전과 습격 약탈은 별도 |
| ECO-02 공통 건설 | ui.js openBuildChoices, world.js facilityBuildReason/jobCapacity | 장소에 맞는 시설, 재산≥4, 비용 4. 직업별 건물당 1자리. 거주 및 족장·왕·노예 작업 권한 검사 |
| ECO-02 창고 | property, warehouse | 단일. 배치자가 마을 약탈 시 창고 보호. 가방/창고 이동은 원본 ID 보존 |
| ECO-02 밭 | foodArea, farm | 첫 건설 반환이 씨앗 검사보다 앞섬. 추가 시설은 씨앗, 기존 자리 충원, 추가 인원 필요. 노동 R(1,3)×3 |
| ECO-02 가축우리 | foodArea, livestock | 추가 시설은 보유 가축·기존 자리 충원·추가 인원 필요. 품종 용량 닭3/돼지2/소1, 생산 계수 1.5/2/5. 실제 생산은 첫 담당자 분기 |
| ECO-02 작업장 | property, workshop | 단일. 유효 배치자가 제작자 후보 |
| ECO-02 경비초소 | property, guard | 수량 제한 없음. 경비 피해 흡수에 연결 |

최초 밭·우리 조건 우회, 문명 이동 시 유물 손실, 전쟁의 군사 교리 적용 범위는 현재 코드의 관찰점이다. 확정 기획 위반 여부는 별도 판단한다.
