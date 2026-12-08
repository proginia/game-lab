# 6단계 이관 목록

| 규칙 ID | 현재 경로 및 동작 | 확정 기획과 조치 | 확인 방법 |
|---|---|---|---|
| FAMILY-MARRIAGE / FAMILY-CAPTIVE-BOND | actions.js 일반 혼인과 turns.js 포로 혼인에 다른 조건 적용 | 혼인 교리 상위 원칙. 포로 생활에서 혼인 인원·교리 예외의 범위 결정 필요 | 일부일처·첩·혈족 교리와 기존 배우자가 있는 포로 비교 |
| FAMILY-DIVORCE | actions.js 및 rules.js 지도자 승인은 왕 또는 대족장만 허용 | 일반 족장 포함 여부 미확정. 조건표 승인 뒤 조치 | 동일 혼인에서 부족민·족장·대족장·왕 |
| FAMILY-BIRTH | life.js/rules.js 양쪽 18세 | 앞선 기획의 부부 15세 이상과 차이. 기준과 적용 경로 확인 필요 | 14/15/17/18세, 자율·일반·포로 출산 |
| TITLE-GENDER | world.js warDefenders는 역할별 genderEligible 경로를 직접 호출하지 않음 | 군사 교리 적용 대상·시대 확정 필요 | 동일 가족과 주민으로 전투 편성 비교 |
| SUCCESSION-HEIR / TITLE-GENDER | family.js, extensions.js 혈통 후보와 직책 분기, 관계별 새 확률 미적용 | 직계·입양·형제자매 등 차등 원칙 검증. 왕·황제 수치는 미설정 | 일반·포로·방계의 후보와 지위 결과를 따로 검증 |
| SOCIAL-MIGRATION / 주민 이탈 | family.js successionResidentDeparture가 과거 가족·혼인 참조로 현재 주민을 제외 | 현재 주민이면 주민 규칙 적용. 이력은 보존 | 재분류된 선대 배우자와 일반 주민의 이탈 메뉴·확률 비교 |

피해 없는 패배의 원수 등록, 미착용 장비 약탈 및 착용 장비·유물 보호는 확정된 기존 규칙으로 수정 대상에서 제외한다.
