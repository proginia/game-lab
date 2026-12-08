# 교리·시대·관계 참조

- doctrine.js의 doctrineUnlocks는 비어 있다. hiddenDoctrines는 succession, authority, property, captives, theft, slavery, departure, murder, clergy, head, pilgrimage, sameSex, deviancy, witchcraft, clericalFunction, appointment, monasticism, sacraments를 잠근다. 저장값이 존재해도 doctrineValue가 null을 반환한다.
- customs.js setCustom은 home의 대족장·왕·황제, 허용 옵션, doctrineEditable을 요구한다. 변경 시 기존 값과 역사 기록을 남긴다. 성별 옵션은 birthTraits의 동성 우월주의 특성으로 개방된다. genderEligible은 통치, 계승, 군사, 세속직에만 적용 가능하며 실제 호출 유무가 적용 범위를 결정한다. warDefenders의 정규 편성은 genderEligible을 호출하지 않는다.
- tenet은 3칸, 빈 값 또는 정의된 원리, 동일 원리 중복 금지. 기존 혼인 일괄 해소는 setCustom에서 수행하지 않는다. 혼인 정책은 행동 시행 시 확인한다. 종교 성직자/종교 수장/순례의 정책 반환 함수는 존재하며 잠긴 교리의 실제 시행과 구분한다.
- era.js foundDynasty는 원시 대족장의 건국 게이트 뒤 문화를 선택한다. 지역이 다르면 아이템 최대 R(1,3), 주민 최대 R(1,3), 식량 20~40%, 재산 10~30%, 가축 종류별 20~40% 손실(자원은 내림). 시설 제거, 창고 잔여 가방 이전, 주민 직업 food. 같은 지역이면 이동 손실 없음. 고대·왕 플래그, 왕조 개창자 FID, 적대 문명, 시대 이력 기록. 왕·황제 계승 기획은 미설정.

| 외부 구조 | 키와 함께 변경되는 상태 |
|---|---|
| familyUnions, relationshipAffinity | 혼인 쌍 FID와 활성/종료 메타데이터. 호감은 FID 쌍, 레거시 affection 보정과 별도 |
| enemies | NPC ID, 습격 패배·가해·포로·복수 경로, 인물 FID와 별개의 키 공간 |
| people, partners, kids, relatives | 현재 역할 배열. attach가 동일 인물 원본 연결, reclassifyVillageMembership이 resident/job과 재구성 |
| ancestors, familyArchive, controlledPeriods | 역대 인물, 아카이브 역할과 플레이 기간. 사후 원본 FID 보존 |
| playerCaptivity, captivityHistory | 습격자 수치 ID 및 회차, 부모 FID, 자녀 소속과 union 종료가 함께 변함 |
| fatherLineage | FID와 독립·우호, 특수 계승 및 전투 지원 |
| pendingIncomingProposal, incomingProposalHistory | 대상·주인공 FID 및 응답 이력, 수락 시 자격 재검증 |
| event의 id/fid/ids/proxyFid/supportFid | 조우와 편성에 혼합 ID 참조. 생존 확인 및 지원 판정 유지 |
| characterItems, 시설 workers | 소유 인물 및 노동자 참조. snapshot에서 원본과 분리 |
| activeCharacterIds, historicalCharacterIds, births | 활성/역사 분리와 부모별 인덱스. 활성 집계에서 사망 제외, 역사 원본 유지 |
| warFactions, dynasty | 납치 파벌 귀환 필터 및 왕조 개창자 FID |

## 정의 옵션과 직접 참조

| 키 | 옵션 | 런타임 문자열 직접 참조 후보 |
|---|---|---|
| gender | 남성 우위, 동등, 여성 우위 | doctrine.js:6, doctrine.js:9, doctrine.js:10 |
| theism | 다신교, 일신교, 비신론 | doctrine.js:12 |
| attitude | 근본주의, 정의주의, 다원주의 | doctrine.js:12, doctrine.js:13 |
| clergy | 신정주의, 평신도 성직 | doctrine.js:4, doctrine.js:12, doctrine.js:15 |
| head | 없음, 영성주의, 세속주의 | doctrine.js:4, doctrine.js:12, doctrine.js:16 |
| pilgrimage | 금지, 권장, 의무 | doctrine.js:4, doctrine.js:12, doctrine.js:18 |
| marriage | 일부일처, 복혼 허용, 첩 제도 | actions.js:11, npc.js:20, npc.js:23, npc.js:24, npc.js:25 |
| divorce | 당사자 결정, 지도자 승인, 금지 | actions.js:13, actions.js:14, npc.js:23, npc.js:25 |
| bastardry | 구분 없음, 정통화 가능, 정통화 불가 | family.js:27, family.js:28, ui.js:27 |
| kinship | 혈족혼 금지, 사촌혼 허용, 방계 혈족혼 허용, 제한 없음 | actions.js:7 |
| sameSex | 허용, 기피, 범죄 | doctrine.js:4 |
| maleAdultery | 허용, 기피, 범죄 | 공통 설정 경로만 확인 |
| femaleAdultery | 허용, 기피, 범죄 | 공통 설정 경로만 확인 |
| deviancy | 허용, 기피, 범죄 | doctrine.js:4 |
| witchcraft | 허용, 기피, 범죄 | doctrine.js:4 |
| kinslaying | 허용, 기피, 직계 친족 살해 금지, 가까운 친족 살해 금지, 가문 구성원 살해 금지 | 공통 설정 경로만 확인 |
| clericalFunction | 통제, 구호와 평화, 군사 | doctrine.js:4 |
| clericalGender | 남성만, 여성만, 모두 | 공통 설정 경로만 확인 |
| clericalMarriage | 허용, 금지 | 공통 설정 경로만 확인 |
| appointment | 세속 임명·해임 가능, 세속 임명·종신, 종교 임명·해임 가능, 종교 임명·종신 | doctrine.js:4 |
| monasticism | 없음, 허용, 권장, 금지 | doctrine.js:4 |
| sacraments | 없음, 중심 교리 | doctrine.js:4 |
| funeral | 매장, 화장, 풍장, 수장 | 공통 설정 경로만 확인 |
| coronation | 없음, 종교적 승인 | 공통 설정 경로만 확인 |
| succession | 부족 선출, 혈통 계승 | doctrine.js:4 |
| authority | 부족 회의, 지도자 중심 | doctrine.js:4 |
| property | 개인 소유, 공동 소유 | actions.js:19, doctrine.js:4, editor.js:8, editor.js:10, editor.js:14, graphics.js:33, graphics.js:68, info.js:19, info.js:32, life.js:11, life.js:18, life.js:71, startup.js:19, startup.js:103, turns.js:21, turns.js:23, turns.js:24, turns.js:30, ui.js:44, ui.js:51, ui.js:53, ui.js:54, ui.js:66 |
| captives | 석방 우선, 노동 편입, 부족 편입 | doctrine.js:4 |
| theft | 배상, 추방 | doctrine.js:4 |
| slavery | 허용, 금지 | doctrine.js:4 |
| departure | 자유, 승인 필요 | doctrine.js:4 |
| murder | 배상, 추방, 사형 | doctrine.js:4 |
