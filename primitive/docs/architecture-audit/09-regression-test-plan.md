# 회귀 검증

Node의 data, captive-release, raid, relations, village 파일 5개 실행 완료. raid C는 실제 세이브 복사본 부재로 SKIP. browser-smoke는 Playwright Chromium 실행 파일 부재로 시나리오 진입 전 중단. 모바일, 실제 IndexedDB, 클라우드 저장 검증은 미실시.

| 연결 ID | 기존 증거 | 추가 시나리오 |
|---|---|---|
| ID-01~05 | data | FID 중복·노화 및 동년 사망/출산·유전 난수 경계·장기 생존 |
| REL-01~06 | data, relations, village | 이복/입양·가구 독립 경계·선대 배우자 주민 이탈·원수 전승 |
| MAR-01~05 | relations, data | 청혼 대기 이후 자격 변경·교리 변경·포로와 일반 출산 |
| BAT-01~07 | raid, data, captive-release | 사냥 승패·전쟁/귀환 충돌·약탈 장비 범위·탈환 후 직업 |
| SUC-01~05 | data, village, relations | 직계/방계/종전 가정/포로 가구 × 통치권·백업에서 양갈래 |
| ECO-01~03 | data, village | 노예 판정 경계·소비 제외·시장·시설 교체 |
| ITM-01~03 | data | 장착·약탈·사망·양도 이후 유일 소유자·최초 발견자 |
| EVT-01~02 | raid, data | 초기 이벤트 난수 구간·연도 경계·강제/예약 충돌 |
| ERA-01~02 | data의 상한 | 시대 이동·군사·통치 교리 행렬 |
| SAVE-01~03 | data, captive-release | 구세이브·IndexedDB·충돌·복구·장기 기록 |
| LOG-01 / UI-01 | relations | 동일 사건 투영·모바일·카드 중 새로고침 |

고정 난수로 성공·실패·경계와 호출 순서를 검증한다. 100·1000·10000년 장기 테스트는 정상 게임오버와 무결성 오류를 분리한다.
