# 보존할 구조

- GameData.attach의 FID 원본과 역할별 참조, Map, 활성/역사 분리, 부모별 자녀 인덱스.
- itemTable, 고유 ID, transfer, 스냅샷의 소유권 중복 검사 및 inspect.
- schemaVersion 2, 레거시 decode, IndexedDB와 localStorage 대체, 백업·복구, 리비전 비교.
- index.html 기준 game-definitions, game-data, game-store와 runtime/state, info, token, world, npc, family, turns, actions, ui, graphics, cloud, era, editor, customs, doctrine, life, extensions, startup. HTML과 style.css는 진입 및 UI 근거다.
- 기존 QA tests/qa-stage1.md(v0.140), Node 회귀 및 브라우저 스모크. 후속 변경 비교 기준은 습격, 납치혼, 마을 재분류, 습격자 사망 해방 경로다.

역할 배열 보정과 혼인 목록 조회, 역사 로그의 중복 표현이 개선 후보로 남는다.

공통 통치권 판정은 향후 확장 지점이다. FID, 실제 부모·입양 링크, 활성 혼인 쌍을 이미 보유하므로 관계 원본을 신규로 중복 등록할 필요가 없다.
