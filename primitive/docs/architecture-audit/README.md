# 태초의 혈통 구조 조사

빌드 0.145, 기준 커밋 `ec47bff8d98d7b76b115bb16a2b9745e54ef8cbe`. 범위는 로드되는 JS 21개(런타임 18개), HTML·CSS, 테스트 6개, QA 문서 1개다.

규칙 묶음 43개를 등록했다. 경로 차이 및 충돌 후보 2묶음(SUC-03, REL-04), 기획 범위 확인 2묶음(ID-03, BAT-04)이고 나머지 39는 이 분류에서 별도 판정을 붙이지 않았다. 39개 전체 정상 작동을 의미하지 않는다.

- [규칙 목록](01-rule-catalog.md)
- [인물 데이터](02-character-data-schema.md)
- [관계와 상태](03-relationship-and-state.md)
- [실행 순서](04-rule-dependencies.md)
- [충돌 및 누락 재검증](05-conflict-and-missing-rules.md)
- [성능과 세이브](06-performance-and-save-audit.md)
- [보존할 구조](07-existing-architecture.md)
- [외형·유전·시대·이식](08-future-extension.md)
- [회귀 검증](09-regression-test-plan.md)

개별 이벤트·선택지의 수치와 예외, 인물 동적 키 전수 대조, 규칙별 모든 필드의 상세 명세는 잔여 작업이다. 소스 변경 없이 조사 문서만 작성했다.
