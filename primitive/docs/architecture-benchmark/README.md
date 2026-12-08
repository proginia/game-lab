# v0.145 구조 개선 기준점

실행 소스 기준 커밋 `ec47bff8d98d7b76b115bb16a2b9745e54ef8cbe`. 1단계 문서 기준 `da44fc573f1116344395e33dec27c35a9f52f6c6`. [기존 조사](../architecture-audit/README.md)의 병목 가설을 이 실행 결과와 비교했다.

`node primitive/tests/architecture-benchmark.js /tmp/ancestral-benchmark`

환경 v24.22.3, linux 6.18.64 x64, INTEL(R) XEON(R) PLATINUM 8573C. 원본 결과와 합성 세이브 네 개는 [테스트 데이터](../../tests/benchmark-fixtures/)에 있다. 시뮬레이션 재생 시 저장 시각·저장 ID·타이밍은 달라질 수 있다. 정확히 동일한 입력을 요구하는 마이그레이션 비교에는 체크인된 세이브를 사용한다.

- [시뮬레이션과 집계](01-simulation-results.md)
- [UTF-8 용량과 gzip](02-save-size.md)
- [함수별 반복 측정](03-performance.md)
- [개선 후보 평가](04-optimization-targets.md)

실제 사용자 데이터와 원격 저장소를 연결하지 않은 Node 환경이다. 물리적 IndexedDB, 모바일, 브라우저 화면 렌더, 네트워크는 미측정이다.
