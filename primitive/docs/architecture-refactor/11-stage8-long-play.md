# 8단계 2차 장기 플레이 검증

기준 v0.160 · `ef0c9b60f4111766f79961ee82a52d4a550b98f3` · `main`

최대 도달 연도 **10,000년**. 1,000년 목표의 0년 시작 실행은 **27건, 고유 시드 24개**, 그중 **13건**이 1,000년에 도달했다. 이 실행들이 완료한 계승은 **410회**다. 연도가 실제로 진행된 실행 42건에서 중간 세이브로 시작한 구간의 선행 연수를 제외한 누적 진행은 **38,546년**이다. 정상 게임오버 **15건**, 동일 연도 재계승 반복 관측 **3건**을 별도로 남겼다.

## 실행 환경과 정책

- 로컬 HTTP와 격리된 Headless Chromium 158.0.8127.0 테스트 프로필을 사용했다. 최초 시작 화면과 룰렛을 실제로 열었다. [기존 회귀 테스트 12개](stage8-round2-data/regression-suite.json)가 모두 통과했다. 테스트가 게임 결과를 직접 수정하지 않았다.
- 기본 실행은 현재 화면의 가용 행동을 선택한다. 탐험 진입에는 동일한 도착 콜백 `exploreArrival()`을 호출한다. 결과 카드 표시 시간을 건너뛰고, 전투 애니메이션 타이머를 단축했다. 주인공은 `fresh()`에서 생성한다.
- 자녀 목표 2명 또는 4명, 주민 목표 0·3·8명, 습격 재물 지급 또는 전투 우선 정책을 시드별로 달리했다. 체력이 낮으면 휴식하고, 성인 후계자가 있으면 은퇴를 시도한다. 보충 실행은 기회가 있을 때 입양과 알려진 지인 청혼을 사용했다. 극한 재시도에는 자동 정책에서 역대 주인공을 다시 선택하는 행동을 피하는 옵션을 사용했다. 이 옵션은 게임의 실제 후보 목록과 규칙을 변경하지 않는다.
- 시설·생산 정책은 식량과 여유 재산으로 시설을 건설하고 실제 직업 배치, 대족장 선언 및 교리 설정을 호출한다. 시설 시드 3은 대족장 선언 뒤 혼인 형태·적서 제도·혼인 범위 교리 3개를 변경했다.
- 반복 계승 극한 실행 두 건에서 5,000년 체크포인트를 확보했다. 시드 211은 183대, 시드 219는 182대였다. 두 실행은 목표 10,000년의 비교 후보 중 5,000년 다세대 검증을 마쳤고, 10,000년은 별도 불멸 실행이 담당했다.
- 불멸 장기 Node 실행은 0년 새 게임에서 시작해 탐험으로 불로장생을 얻고 실제 연령 규칙으로 불멸에 도달했다. 불멸 이후 12년 중 11년은 휴식을 선택하고 정기적으로 탐험했다. 이 실행의 낮은 동거·활동 인원과 한 세대 구조는 일반 계승 장기 실행의 인물 규모와 다르다.
- 샘플에서 장수·불멸 특성 보유자는 `longevity`에 합산했다. 장수 보유자의 존재와 불멸 획득·유지를 각각 동일한 검증으로 보지 않는다.
- 극한 가속 프로필은 저장을 10년 간격과 주요 변화 시점의 실제 `GameStore` 호출로 수행한다. Node 보충 프로필은 분리 DOM과 메모리 기반 localStorage를 사용한다. 실제 브라우저 렌더링, 디스크 저장, 저장 용량 제한을 대체하지 않는다.
- 초기 실행에서 제작 창에 머문 정체는 자동 정책이 메뉴에서 복귀하지 않아 발생했다. 이후 정책에서 복귀 및 연도당 제작 횟수를 보완했다.
- 시드는 난수 초기화를 통제한다. 초기 룰렛 및 브라우저 실행 타이밍이 개입한 반복에서는 같은 시드가 동일한 이력을 보장하지 않았다. 재계승 사례는 저장 상태에서 재현했다.

| 실행 | 시드 | 시작 인물 | 실제 연도 / 목표 | 마지막 세대 | 완료한 계승 | 결과 | 원본 |
|---|---:|---|---|---:|---:|---|---|
| 초기 기동 | 132 | 남 | 0 → 0 / 100 | 1 | 0 | 도구 중단 | [원본](stage8-round2-data/pilot-seed-132.json) |
| 초기 기동 | 31 | 남 | 0 → 0 / 100 | 1 | 0 | 도구 중단 | [원본](stage8-round2-data/pilot-seed-31.json) |
| 초기 기동 | 71 | 남 | 0 → 0 / 100 | 1 | 0 | 도구 중단 | [원본](stage8-round2-data/pilot-seed-71.json) |
| 기동·정체 점검 | 132 | 여 | 0 → 1 / 100 | 1 | 0 | 도구 중단 | [원본](stage8-round2-data/pilot2-seed-132.json) |
| 기동·정체 점검 | 31 | 남 | 0 → 1 / 100 | 1 | 0 | 도구 중단 | [원본](stage8-round2-data/pilot2-seed-31.json) |
| 기동·정체 점검 | 71 | 여 | 0 → 1 / 100 | 1 | 0 | 도구 중단 | [원본](stage8-round2-data/pilot2-seed-71.json) |
| 100년 예비 | 132 | 여 | 0 → 100 / 100 | 2 | 1 | 도달 | [원본](stage8-round2-data/pilot3-seed-132.json) |
| 100년 예비 | 31 | 남 | 0 → 100 / 100 | 3 | 2 | 도달 | [원본](stage8-round2-data/pilot3-seed-31.json) |
| 100년 예비 | 71 | 여 | 0 → 100 / 100 | 2 | 1 | 도달 | [원본](stage8-round2-data/pilot3-seed-71.json) |
| 초기 장기 | 101 | 남 | 0 → 254 / 1,000 | 4 | 3 | 정상 게임오버 · 자연사 | [원본](stage8-round2-data/long-seed-101.json) |
| 초기 장기 | 118 | 남 | 0 → 1,000 / 1,000 | 28 | 27 | 도달 | [원본](stage8-round2-data/long-seed-118.json) |
| 초기 장기 | 132 | 여 | 0 → 204 / 1,000 | 3 | 2 | 정상 게임오버 · 자연사 | [원본](stage8-round2-data/long-seed-132.json) |
| 초기 장기 | 19 | 여 | 0 → 302 / 1,000 | 4 | 3 | 정상 게임오버 · 자연사 | [원본](stage8-round2-data/long-seed-19.json) |
| 초기 장기 | 25 | 여 | 0 → 149 / 1,000 | 4 | 3 | 정상 게임오버 · 탈출 중 부상 | [원본](stage8-round2-data/long-seed-25.json) |
| 초기 장기 | 31 | 남 | 0 → 1,000 / 1,000 | 28 | 27 | 도달 | [원본](stage8-round2-data/long-seed-31.json) |
| 초기 장기 | 40 | 여 | 0 → 122 / 1,000 | 3 | 2 | 정상 게임오버 · 노화 | [원본](stage8-round2-data/long-seed-40.json) |
| 초기 장기 | 51 | 남 | 0 → 1,000 / 1,000 | 31 | 30 | 도달 | [원본](stage8-round2-data/long-seed-51.json) |
| 초기 장기 | 62 | 남 | 0 → 546 / 1,000 | 8 | 7 | 정상 게임오버 · 자연사 | [원본](stage8-round2-data/long-seed-62.json) |
| 초기 장기 | 71 | 여 | 0 → 35 / 1,000 | 2 | 0 | 도구 중단 | [원본](stage8-round2-data/long-seed-71.json) |
| 초기 장기 | 83 | 남 | 0 → 1,000 / 1,000 | 23 | 22 | 도달 | [원본](stage8-round2-data/long-seed-83.json) |
| 초기 장기 | 94 | 남 | 0 → 1,000 / 1,000 | 28 | 27 | 도달 | [원본](stage8-round2-data/long-seed-94.json) |
| 1,000년 본검증 | 1 | 남 | 0 → 1,000 / 1,000 | 29 | 28 | 도달 | [원본](stage8-round2-data/final-seed-1.json) |
| 1,000년 본검증 | 10 | 여 | 0 → 48 / 1,000 | 2 | 1 | 정상 게임오버 · 탈출 중 부상 | [원본](stage8-round2-data/final-seed-10.json) |
| 1,000년 본검증 | 11 | 여 | 0 → 930 / 1,000 | 20 | 19 | 정상 게임오버 · 자연사 | [원본](stage8-round2-data/final-seed-11.json) |
| 1,000년 본검증 | 12 | 여 | 0 → 724 / 1,000 | 18 | 17 | 정상 게임오버 · 자연사 | [원본](stage8-round2-data/final-seed-12.json) |
| 1,000년 본검증 | 2 | 여 | 0 → 1,000 / 1,000 | 24 | 23 | 도달 | [원본](stage8-round2-data/final-seed-2.json) |
| 1,000년 본검증 | 3 | 여 | 0 → 1,000 / 1,000 | 33 | 32 | 도달 | [원본](stage8-round2-data/final-seed-3.json) |
| 1,000년 본검증 | 4 | 남 | 0 → 404 / 1,000 | 6 | 5 | 정상 게임오버 · 자연사 | [원본](stage8-round2-data/final-seed-4.json) |
| 1,000년 본검증 | 5 | 여 | 0 → 81 / 1,000 | 2 | 1 | 정상 게임오버 · 탈출 중 부상 | [원본](stage8-round2-data/final-seed-5.json) |
| 1,000년 본검증 | 6 | 여 | 0 → 242 / 1,000 | 4 | 3 | 정상 게임오버 · 자연사 | [원본](stage8-round2-data/final-seed-6.json) |
| 1,000년 본검증 | 7 | 여 | 0 → 1,000 / 1,000 | 21 | 20 | 도달 | [원본](stage8-round2-data/final-seed-7.json) |
| 1,000년 본검증 | 8 | 여 | 0 → 1,000 / 1,000 | 27 | 26 | 도달 | [원본](stage8-round2-data/final-seed-8.json) |
| 1,000년 본검증 | 9 | 남 | 0 → 1,000 / 1,000 | 24 | 23 | 도달 | [원본](stage8-round2-data/final-seed-9.json) |
| 시설·교리 | 1 | 남 | 0 → 1,000 / 1,000 | 33 | 32 | 도달 | [원본](stage8-round2-data/economy-seed-1.json) |
| 시설·교리 | 3 | 여 | 0 → 1,000 / 1,000 | 27 | 26 | 도달 | [원본](stage8-round2-data/economy-seed-3.json) |
| 극한 시도 1 | 2 | 여 | 0 → 644 / 10,000 | 12 | 11 | 정상 게임오버 · 자연사 | [원본](stage8-round2-data/stretch-seed-2.json) |
| 극한 시도 2 | 208 | 여 | 1,000 → 1,044 / 10,000 | 24 | 0 | 정상 게임오버 · 자연사 | [원본](stage8-round2-data/stretch2-seed-208.json) |
| 극한 브라우저 211 | 211 | 여 | 1,000 → 5,051 / 10,000 | 185 | 156 | 5,000년 측정 완료 | [원본](stage8-round2-data/extreme1-seed-211.json) |
| 극한 브라우저 213 | 213 | 남 | 1,000 → 1,512 / 10,000 | 481 | 448 | 재계승 반복 | [원본](stage8-round2-data/extreme3-seed-213.json) |
| 극한 브라우저 214 | 214 | 남 | 1,000 → 1,584 / 10,000 | 496 | 463 | 재계승 반복 | [원본](stage8-round2-data/extreme-lean-seed-214.json) |
| 극한 재계승 회피 | 219 | 여 | 1,000 → 5,099 / 10,000 | 186 | 157 | 5,000년 측정 완료 | [원본](stage8-round2-data/extreme-guarded-seed-219.json) |
| 극한 Node | 305 | 남 | 1,000 → 1,302 / 10,000 | 370 | 337 | 재계승 반복 | [원본](stage8-round2-data/node-seed-305.json) |
| 재계승 추가 추적 | 214 | 남 | 1,000 → 1,918 / 2,500 | 67 | 34 | 목적 달성 후 중단 | [원본](stage8-round2-data/repro-seed-214.json) |
| 저장 비교 재검증 | 10 | 여 | 0 → 48 / 1,000 | 2 | 1 | 정상 게임오버 · 탈출 중 부상 | [원본](stage8-round2-data/save-normalized-seed-10.json) |
| 불멸 장기 Node | 1 | 남 | 0 → 10,000 / 10,000 | 1 | 0 | 도달 | [원본](stage8-round2-data/longevity-seed-1.json) |

## 행동과 무결성

- 게임 이벤트 화면 관측 합계 home 41,585회 · raid 7,899회 · heir 2,020회 · meeting 1,795회 · trade 1,755회 · rival 1,127회 · gather 1,056회 · danger 1,052회 · ruin 976회 · market 975회 · hunt 905회 · animal 879회 · rescue 856회 · war 280회 · dispute 226회 · chief 174회 · incomingProposal 139회 · enslavedPlayer 75회 · property 38회 · foodArea 14회 · captive 5회. 화면 처리 반복과 실제 사건 발생 횟수는 다를 수 있다. 개별 행동 빈도는 원본 `result.actions`에 있다.
- 본검증 시드 1의 1,000년 역사에 독립 16건과 귀환 44건, 시설 시드 3에 독립 23건과 귀환 18건이 남았다.
- 실제 계승 완료 횟수는 실행별 `heirs`에 기록했다. 시드 3 시설·교리 실행은 직위 세습 성공 16회를 기록했다. 이전 정책은 일반 계승의 직위 성공을 동일하게 집계하지 않았으므로 전 실행 합산을 생략했다.
- 턴 및 행동 뒤 `GameData.inspect`를 사용했다. 고유 ID, 부모·혼인·원수·피랍 관계 참조, 인물 활동 분류, 장비·아이템·시설 중복과 경제값을 대조했다. 보완 정책에서는 이전 인물 ID의 보존, 포획자 참조, 작업 가능 상태·정원, 카운터와 혈통 순환을 추가 확인했다. 검사가 게임 데이터를 수정하지 않는다.
- 역대 주인공의 재계승은 가계도 순환이나 중복 캐릭터 레코드와 별개로 발생했다. 정상 자연사 및 탈출 부상은 유효 후계자가 없어 종료된 경우로 분류했다. [발견 사항](14-stage8-findings.md)

## 재실행

저장소 루트에서 실행한다. Chromium 실행 파일은 시스템 설치 경로를 쓰고, Playwright가 자체 Chromium을 관리하면 `QA_CHROMIUM`을 생략한다.

```bash
QA_CHROMIUM=/path/to/chromium node primitive/tests/long-play.js /tmp/stage8-main 1,2,3,4,5,6,7,8,9,10,11,12 1000
QA_ECONOMY=1 QA_CHROMIUM=/path/to/chromium node primitive/tests/long-play.js /tmp/stage8-economy 1,3 1000
QA_FAST=1 QA_LINEAGE=1 QA_AVOID_REPEAT=1 QA_START_SAVE=/tmp/stage8-main/seed-1-save.json QA_CHROMIUM=/path/to/chromium node primitive/tests/long-play.js /tmp/stage8-extreme 219 10000
```

Node 보충 실행에는 `linkedom`이 필요하다. 시작 시드, 세이브 원본, 목표 연도를 결과에 함께 기록한다.

```bash
QA_LONGEVITY=1 NODE_PATH=/path/to/node_modules node primitive/tests/long-play-node.js /tmp/stage8-longevity 1 10000
```
