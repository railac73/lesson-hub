# Lesson 08 : 곰돌이 마들렌 케이크 강의 슬라이드 생성 지침서 (Vanilla + Astryx CSS 테마 최종본)

본 문서는 **Anti-Gravity 로컬 AI 에이전트**가 `ws_han`("Railac의 맛있는 자료 홈") 프로젝트 내 **Lesson 08(산곡초등학교 특강: 귀여운 곰돌이 마들렌 케이크)** 슬라이드 페이지를 기존 1~7강의 **Vanilla HTML/CSS/JS + Hub View 구조**로 통일하고, **Meta Astryx Chocolate 테마 CSS(CDN)**와 **Google Modern Web Guidance**를 적용해 생성하도록 안내하는 스펙 문서입니다.

---

## 1. 프로젝트 개요 & 아키텍처

* **강의 번호 & 식별자:** `Lesson 08`
  * 슬라이드 HTML: `lessons/08_곰돌이_마들렌_케이크/slides.html`
  * 전용 스타일시트: `common/css/style_08.css`
  * 이미지 에셋:
    * `lessons/08_곰돌이_마들렌_케이크/images/instructor.png` (강사 프로필 사진)
    * `lessons/08_곰돌이_마들렌_케이크/images/sample_cake.jpg` (곰돌이 마들렌 케이크 완성 샘플 사진)
    * *(1강 공정 사진은 사용하지 않음)*
* **강의 제목:** 귀여운 곰돌이 마들렌 케이크
* **대상 / 강사:** 산곡초등학교 특강 (초등학생 및 학부모 대상) / 한혜숙 강사 (라일락의 작업실 대표)
* **총 슬라이드 수:** **19 슬라이드** (강사 소개 2장 + 본 강의 17장)
* **아키텍처 방식:** **Vanilla HTML/CSS/JS (기존 1~7강 통일) + Astryx Theme CSS CDN**
  * **React / JSX / 빌드 도구 / Import Map 미사용** — 로컬(`file://`) 및 오프라인 교실 환경에서도 안정 실행
  * 기존 `#hub-view` / `#slide-view` + `slidesData` + `sectionMap` 구조 준수
  * **디자인 시스템:** Meta Astryx CSS (`@astryxdesign/core`, `@astryxdesign/theme-chocolate`) CDN 연동 + `color-scheme: light` 고정 + 오프라인 OKLCH 폴백 내장
  * **아이콘:** `lucide@latest`
  * **웹 표준:** Google Modern Web Guidance (순차 페이드 View Transitions, Container Queries, Subgrid, Native HTML Popover + Anchor Positioning, Fluid Type, OKLCH, WCAG AA)

---

## 2. 디자인 및 기술 규격

### A. Meta Astryx Chocolate CSS 테마 적용 규격 (No-React)
1. **CSS CDN 로드 및 다크모드 시인성 보호:**
   * `<html lang="ko" data-astryx-theme="chocolate">` 및 `<body data-astryx-theme="chocolate">` 명시
   * jsDelivr에서 `reset.css` → `astryx.css` → `theme.css` 로드 후 `../../common/css/style_08.css` 오버라이드
   * OS 다크모드에서 Astryx `light-dark()` 텍스트가 밝게 변하는 것을 막기 위해 `color-scheme: light;` 및 `--color-text-primary: var(--choco-ink);` 고정
2. **컬러 배지 & WCAG AA 대비 토큰:**
   * **마들렌 베이스 (버터 옐로우):** 배경 `--accent-madeleine: oklch(0.84 0.14 78)`, 전경 텍스트 `--accent-madeleine-ink: oklch(0.32 0.08 68)`
   * **초코 데코 / 무스띠 (딥 초코):** `--accent-choco: oklch(0.42 0.11 40)`
   * **파티 데코 (핑크 체크/리본 포인트):** `--accent-berry: oklch(0.58 0.14 12)`, 연한 배경 `--accent-berry-soft: oklch(0.96 0.025 12)`
3. **타이포그래피:**
   * 본문/UI: `Pretendard` (`'Noto Sans KR', sans-serif` 폴백)
   * 타이틀/오프닝: `Nanum Myeongjo` 또는 `Gowun Batang`

### B. Google Modern Web Guidance 적용 규격
1. **View Transitions API (잔상·위치 점프 방지):**
   * `.container` 상단 고정(`justify-content: flex-start`)으로 슬라이드 전환 시 제목 위치 고정
   * `::view-transition-group(*)` 모핑 비활성화 + 이전 슬라이드 페이드아웃(`75ms`) 후 새 슬라이드 순차 페이드인(`150ms`) 적용, `prefers-reduced-motion` 자동 대응
2. **Container Queries & Subgrid:**
   * Step 9(식히기 vs 초코펜 얼굴 그리기) 2단 카드의 행 높이 자동 정렬 및 반응형 전환
3. **Native HTML Popover API & Anchor Positioning (단일 표준):**
   * 5개 핵심 용어 Zero-JS `popover` 해설 구현:
     * **`체치기`** (Slide 08) · **`중탕`** (Slide 09) · **`글루텐`** (Slide 11) · **`휴지`** (Slide 13) · **`무스띠`** (Slide 17)
4. **Fluid Typography:** 교실 뒷자리에서도 한눈에 읽히는 `clamp()` 유동 타이포그래피 (`text-wrap: balance`, `word-break: keep-all`)

---

## 3. 계량 배합표 및 별도 준비물

### [기본 마들렌 배합표 (1:1:1:1 황금 비율 · 총 813g)]
| 구분 | 재료명 | 분량 | 비고 / 역할 |
| :--- | :--- | :--- | :--- |
| **가루류** | 유기농 박력분 | 200g | 부드럽고 가벼운 식감 |
| **유지류** | 우유버터 | 200g | 중탕으로 녹여 사용 (깊은 버터 풍미) |
| **당류** | 비정제 원당 | 200g | 거품 내지 않고 달걀에 녹이기 |
| **액체류** | 무항생제 달걀 | 200g | 약 4개 분량 (실온 상태 권장) |
| **팽창/간** | 베이킹 파우더 | 4g | 마들렌의 볼록한 배꼽 형성 |
| **팽창/간** | 소금 | 1g | 단맛을 깔끔하게 끌어올리는 역할 |
| **풍미** | 커피 파우더 | 8g | 은은한 커피 향과 그윽한 곰돌이 색감 |

### [별도 준비물 (꾸미기 및 케이크 조립용)]
| 구분 | 품목 | 비고 / 사용 시점 |
| :--- | :--- | :--- |
| **도구/틀** | 곰돌이 마들렌 틀 & 짤주머니 & 틀용 버터 | Step 6~7: 짤주머니 휴지 및 틀 버터칠·팬닝용 |
| **데코 재료** | 초코펜 (다크 · 화이트 · 핑크 등) | Step 9: 따뜻한 물에 녹여 눈·코·하트 볼터치 그리기 |
| **케이크 틀** | 투명 무스띠 & 케이크 판 | Step 10: 둥근 케이크 틀 만들기용 |
| **장식 소품** | 체크 리본 · 고깔모자 · 케이크 토퍼 · 장식 픽 & 스티커 | Step 10~11: 무스띠 리본 매듭 및 나만의 케이크 완성 꾸미기 |

---

## 4. 슬라이드 상세 스토리보드 (19 Slide Storyboard)

### Section Intro (01–02) : 강사 소개
| No | 슬라이드 구분 | 제목 | 상세 내용 및 구현 지침 |
| :-: | :--- | :--- | :--- |
| **01** | Instructor | 강사 소개: 한혜숙 | 기존 1~7강 통일 (`images/instructor.png`, 라일락의 작업실 대표, 전문 분야) |
| **02** | Career | 강사 이력 및 수상 경력 | 주요 강의 이력(2023~2026 산곡초 교육 포함), 자격·수료, 수상·대표 활동 |

### Section 1 (03–07) : 강의 소개 · 1:1:1:1 비율 · 계량표 · 로드맵
| No | 슬라이드 구분 | 제목 | 상세 내용 및 구현 지침 |
| :-: | :--- | :--- | :--- |
| **03** | Cover | 귀여운 곰돌이 마들렌 케이크 | `Nanum Myeongjo` 타이틀, `산곡초등학교 특강` · `한혜숙 강사` 배지, 완성 샘플 사진(`images/sample_cake.jpg`) 배치 |
| **04** | Intro | 오프닝 인사말 | "귀여운 곰돌이 얼굴에 은은한 커피향이 나는 마들렌을 아시나요? 오늘 그 곰돌이 얼굴에 초코펜으로 다양한 얼굴을 그려주고 나만의 케이크를 만들어 볼까요~" |
| **05** | Point | 마들렌의 비밀 — 1:1:1:1 황금 비율 | 유기농 박력분 · 우유버터 · 비정제 원당 · 무항생제 달걀이 각 `200g`씩 동량으로 들어가는 프랑스 대표 구움과자 소개 |
| **06** | Recipe | 한눈에 보는 재료 계량표 & 별도 준비물 | 시맨틱 `<table>` + Vanilla 탭 전환(`기본 마들렌 반죽 813g` / `꾸미기 & 케이크 조립 준비물`) |
| **07** | Roadmap | 오늘의 작업 로드맵 | 체치기 → 중탕 → 달걀+원당 → 가루혼합 → 버터혼합 → 짤주머니 휴지 → 팬닝·굽기 → 초코펜 데코 → 케이크 완성 |

### Section 2 (08–15) : 마들렌 반죽 · 휴지 · 굽기 (Step 1~8)
| No | 슬라이드 구분 | 제목 | 상세 내용 및 구현 지침 |
| :-: | :--- | :--- | :--- |
| **08** | Step 1 | Step 1. 가루 재료 체치기 | 유기농 박력분 200g, 베이킹파우더 4g, 소금 1g, 커피파우더 8g을 **2번 체치기**. **`[체치기]`** Popover |
| **09** | Step 2 | Step 2. 우유버터 녹이기 (중탕) | `.badge`(`중탕 50~60°C`). 따뜻한 물 위에서 우유버터 200g 부드럽게 녹이기. **`[중탕]`** Popover |
| **10** | Step 3 | Step 3. 달걀과 비정제 원당 섞기 | 무항생제 달걀 200g에 비정제 원당 200g 투입. `Callout`(거품 내지 않고 알뜰주걱이나 휘퍼로 원당만 녹이기!) |
| **11** | Step 4 | Step 4. 체친 가루 섞기 | 2번 체친 가루 투입. **`[글루텐]`** Popover + `Callout`(너무 오래 섞으면 질겨져요! 바닥을 긁어 위로 올리며 J자 섞기) |
| **12** | Step 5 | Step 5. 녹인 우유버터 넣고 섞기 | 미지근하게 식힌 녹인 우유버터를 나눠 넣으며 윤기 나고 매끈하게 반죽 완성 |
| **13** | Step 6 | Step 6. 짤주머니 냉장 휴지 & 틀 준비 | `.badge`(`짤주머니 · 냉장 휴지 30분`). **`[휴지]`** Popover. 반죽을 **짤주머니에 담아 30분 냉장 휴지**하는 동안 곰돌이 틀에 버터 꼼꼼히 바르기 |
| **14** | Step 7 | Step 7. 곰돌이 틀에 팬닝하기 | `.badge`(`틀의 80% 채우기`). 휴지한 짤주머니 끝을 잘라 구울 때 넘치지 않도록 80%만 채우기 |
| **15** | Step 8 | Step 8. 오븐 굽기 | 대형 수치 `180°C` / `12~15분`. 마들렌의 상징인 볼록한 배꼽이 올라오는지 관찰하기 |

### Section 3 (16–18) : 초코펜 데코 & 케이크 완성 (Step 9~11)
| No | 슬라이드 구분 | 제목 | 상세 내용 및 구현 지침 |
| :-: | :--- | :--- | :--- |
| **16** | Step 9 | Step 9. 식히기 & 초코펜 얼굴 그리기 | Container Queries + Subgrid 2단 카드: ① 마들렌 완전히 식히기 / ② 초코펜을 따뜻한 물에 너무 묽지 않게 녹여 눈·코·핑크 하트 볼터치 그리기 |
| **17** | Step 10 | Step 10. 무스띠 케이크 틀 만들기 | 케이크 판 중앙에 투명 무스띠를 둘러 둥근 틀을 만들고 바깥쪽 하단에 체크 리본 매듭 묶기. **`[무스띠]`** Popover |
| **18** | Step 11 | Step 11. 곰돌이 마들렌 케이크 완성! | 완성 샘플 사진(`images/sample_cake.jpg`) + 무스띠 틀에 곰돌이 1~2층 입체 쌓기 + 고깔모자·무지개 토퍼·풍선/깃발 픽·스티커 꾸미기 |

### Section Outro (19) : 마무리
| No | 슬라이드 구분 | 제목 | 상세 내용 및 구현 지침 |
| :-: | :--- | :--- | :--- |
| **19** | Outro | 맛있게 즐기는 법 & 마무리 인사 | 당일은 겉바속촉, 다음 날은 더욱 촉촉해지는 보관 팁 + 산곡초 특강 마무리 인사 + `[전체 목차 보기]` & `[강의 목록 홈으로]` 버튼 |

---

## 5. Anti-Gravity 실행 프롬프트 지침

```text
@file:lessons/lesson_08.md 지침서의 내용을 바탕으로 아래 작업을 수행해줘:

1. 에셋 준비 및 전용 스타일시트 생성:
   - `lessons/08_곰돌이_마들렌_케이크/images/instructor.png` 및 `sample_cake.jpg` 배치
   - `common/css/style_08.css` 생성 (7강과 동일한 Astryx Chocolate CSS + color-scheme: light + 오프라인 폴백 + 잔상 없는 순차 페이드 전환 + 마들렌 옐로우/초코/체크핑크 토큰)

2. `lessons/08_곰돌이_마들렌_케이크/slides.html` 생성 (기존 1~7강 Vanilla 구조 통일, 19 슬라이드):
   - `#hub-view` + `#slide-view` + 키보드(←, →, ↑, ↓, Space, Esc) 및 터치 스와이프 전환
   - 강사 소개 2장 + 본 강의 17장, 5개 Native HTML Popover(체치기·중탕·글루텐·휴지·무스띠), Slide 06 Vanilla 탭 계량표, Slide 16 Subgrid 비교 카드, 완성 샘플 사진 배치

3. `index.html` (메인 강의 허브) 업데이트:
   - 상단 `.stats-bar`의 `총 7개 교육자료`를 `총 8개 교육자료`로 수정
   - Lesson 08 카드(`id="lesson-08"`)를 Lesson 07 뒤에 추가
     - 제목: `귀여운 곰돌이<br>마들렌 케이크`
     - 설명: `은은한 커피향 곰돌이 마들렌에 초코펜으로 예쁜 표정을 그리고 무스띠 틀과 토퍼로 완성하는 나만의 마들렌 케이크 (산곡초등학교 특강)`
     - 링크: `lessons/08_곰돌이_마들렌_케이크/slides.html`
     - 메타: `19 슬라이드` · `약 90~120분`
```
