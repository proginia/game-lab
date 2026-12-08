# 성능과 세이브

N 전체 인물, A 생존 활성 인물, M 혼인 수, I 아이템 수, K 독립 탐색 방문 수, B 직렬화 바이트.

| 위치·빈도 | 비용 가설·계측 대상 |
|---|---|
| normalizeWorld, 매 렌더 | normalizeLife 전체 원본 O(N), 추가 거주/호감 보정과 혈연 탐색 분리 측정 |
| advanceLife, 매년 | A 기준. 오래 생존한 독립·선대가 A에 기여 |
| autonomousFamilyBirths, 매년 | M 순회와 부모별 출생 인덱스, 새 FID·이름 할당 비용 |
| bloodRelation/familyGraph, 재분류·표시 | 조상 반복 방문 및 DOM 구축. 그래프 규모와 호출 수 |
| independentFamily, 독립 | 방문자마다 혼인/전체 그룹 탐색, O(K(N+M)) 후보 |
| snapshot/inspect, 저장 | 원본 및 소유 참조 O(N+I) 이상. 미소유 아이템과 과거 마을 수 조사 |
| stringify/decode, 저장/로드 | O(B) 후보. 저장 요청 큐 대기 및 쓰기 별도 |
| GameStore 백업 | 현재·일반 백업·계승 복구본별 실바이트 측정 |
| chronicle, 상세 화면 | 전체 로그·역사 스캔 및 개인 이력 렌더, 동일 사건 중복 보유 |

증가 요소는 사망 인물 원본, 소유권 이력, 역할 참조, 로그·역사·개인 이력, union, 포로 회차, 보존 마을, 저장 충돌 기록이다. 시간·용량·압축률 실측은 미실시다.
