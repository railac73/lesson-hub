# Lesson 07 : 유기농 식빵 & 소보로빵 강의 슬라이드 생성 지침서 (Vanilla + Astryx CSS 테마 최종본)

본 문서는 **Anti-Gravity 로컬 AI 에이전트**가 `ws_han`("Railac의 맛있는 자료 홈") 프로젝트 내 **Lesson 07(하남경영고 학부모 특강: 유기농 식빵 & 소보로빵)** 슬라이드 페이지를 기존 1~6강의 **Vanilla HTML/CSS/JS + Hub View 구조**로 통일하되, **Meta Astryx Chocolate 테마 CSS(CDN)**와 **Google Modern Web Guidance**를 적용해 단일 실행으로 정확하게 생성하도록 안내하는 스펙 문서입니다.

---

## 1. 프로젝트 개요 & 아키텍처

* **강의 번호 & 식별자:** `Lesson 07`
  * 슬라이드 HTML: `lessons/07_유기농_식빵_소보로빵/slides.html`
  * 전용 스타일시트: `common/css/style_07.css`
  * 강사 프로필 이미지: `lessons/07_유기농_식빵_소보로빵/images/instructor.png` (기존 `lessons/06_고구마_크럼블 머핀/images/instructor.png` 복사 재사용)
* **강의 제목:** 엄마 손으로 만드는 유기농 식빵 & 소보로빵
* **대상 / 강사:** 하남경영고 학부모 특강 / 한혜숙 강사 (라일락의 작업실 대표)
* **총 슬라이드 수:** **20 슬라이드** (강사 소개 2장 + 본 강의 18장)
* **아키텍처 방식:** **Vanilla HTML/CSS/JS (기존 1~6강 통일) + Astryx Theme CSS CDN**
  * **React / JSX / 빌드 도구 / Import Map 미사용** — 브라우저 로컬(`file://`) 및 오프라인 교실 환경에서도 오류 없이 즉시 실행 가능
  * 기존 공통 네비게이션 스크립트(`../../common/js/slides.js`)와 `#hub-view` / `#slide-view` + `slidesData` + `sectionMap` 패턴을 그대로 준수
  * **디자인 시스템:** Meta Astryx CSS (`@astryxdesign/core`, `@astryxdesign/theme-chocolate`) CDN 연동 + 오프라인 대비 로컬 CSS 변수 폴백 내장
  * **아이콘:** 기존 1~6강과 동일하게 `lucide@latest` 사용
  * **웹 표준:** Google Modern Web Guidance (View Transitions, Container Queries, Subgrid, Native HTML Popover + Anchor Positioning, Fluid Type, OKLCH, WCAG AA)

---

## 2. 디자인 시스템 및 웹 가이던스 적용 규칙

### A. Meta Astryx Chocolate CSS 테마 적용 규격 (No-React)
1. **CSS CDN 로드 및 캐스케이드 레이어 순서 (`<head>`):**
   * `<html lang="ko" data-astryx-theme="chocolate">` 및 `<body data-astryx-theme="chocolate">` 선언
   * jsDelivr CDN에서 Astryx 사전 컴파일 CSS를 레이어 순서대로 로드한 뒤 `../../common/css/style_07.css`로 오버라이드:
     ```html
     <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@astryxdesign/core/src/reset.css" />
     <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@astryxdesign/core/dist/astryx.css" />
     <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@astryxdesign/theme-chocolate/dist/theme.css" />
     <link rel="stylesheet" href="../../common/css/style_07.css" />
     ```
   * **오프라인 폴백 필수:** 학교 강의실 네트워크 단절 시에도 Chocolate 테마가 유지되도록 `style_07.css` 최상단 `:root`에 초콜릿 배경·텍스트·보더·강조색의 `oklch()` 폴백 변수를 함께 정의
2. **2종 품목 배지/토큰 확장 (WCAG AA 명도 대비 준수):**
   * **식빵 (Bread — 버터 골드):**
     * 표면/배지 배경: `--accent-bread: oklch(0.85 0.14 85)`
     * 전경 텍스트/아이콘(라이트 배경 대비용): `--accent-bread-ink: oklch(0.32 0.08 75)` (명도 대비 4.5:1 이상 확보)
   * **소보로 (Soboro — 크럼블 브라운):**
     * 포인트/배지: `--accent-soboro: oklch(0.55 0.12 55)`
     * 연한 배경(Surface): `--accent-soboro-soft: oklch(0.95 0.03 65)`
3. **타이포그래피:**
   * UI/본문: `Pretendard` (CDN 로드 + `'Noto Sans KR', sans-serif` 폴백)
   * 감성 타이틀/표지: `Nanum Myeongjo` 또는 `Gowun Batang` (Google Fonts 로드)
4. **Vanilla 시맨틱 UI 패턴 매핑 (Astryx 토큰 기반 스타일링):**
   * 진행 상황 / 내비게이션: 기존 `.slide-nav` + 상단 진행률 바(`<progress>`), `[목차]`, `[홈으로]` (`../../index.html`)
   * 속도·온도·시간 강조: `.badge`, `.tag` (`span`)
   * 배합표: 시맨틱 `<table>` + 순수 Vanilla JS 탭 전환 (`role="tablist"` / `role="tab"` / `role="tabpanel"`)
   * 2종 비교 카드: `.compare-grid` + `.card`
   * 실습 주의사항 / 팁: `.callout`, `.banner` (`aside` / `role="note"`)
   * 제빵 용어 풀이: **Native HTML `popover` API**로 일원화 (아래 B-3 참조)

### B. Google Modern Web Guidance 적용 규격
1. **View Transitions API (점진적 향상):**
   * 기존 `common/js/slides.js`의 `showSlide` / `showHub` 전환을 `document.startViewTransition()`으로 감싸(미지원 브라우저 자동 폴백) 무결점 크로스페이드 전환 제공
   * 키보드(`←`, `→`, `↑`, `↓`, `Space`, `Esc`) 및 모바일/태블릿 좌우 터치 스와이프 지원
   * `@media (prefers-reduced-motion: reduce)` 감지 시 전환 애니메이션 자동 비활성화
2. **CSS Container Queries & Subgrid:**
   * 비교 카드 래퍼에 `container-type: inline-size`를 지정해 화면 폭에 유연하게 대응
   * `grid-template-rows: subgrid`로 좌(식빵)/우(소보로) 카드의 제목·배지·본문 영역 높이 자동 정렬
3. **Native HTML Popover API & Anchor Positioning (용어 풀이 단일 표준):**
   * 별도 JS 라이브러리 없이 `popovertarget` + `popover` 속성으로 5개 핵심 용어 해설 구현:
     * **`풀리쉬`** (Slide 05) · **`T65`** (Slide 05) · **`윈도우 테스트`** (Slide 12) · **`둥글리기`** (Slide 15) · **`타공팬`** (Slide 19)
   * `anchor-name` / `position-anchor` 적용 및 CSS Anchor 미지원 브라우저용 중앙 정렬 폴백 스타일 포함
4. **Fluid Typography & Line Wrapping:**
   * 원거리 프로젝터 시인성 확보를 위한 `clamp()` 유동 타이포그래피 적용 (예: 본문 `clamp(1rem, 1.5vw, 1.35rem)`, 핵심 수치 `clamp(2rem, 3.8vw, 3.2rem)`)
   * 헤딩 `text-wrap: balance`, 본문 `text-wrap: pretty`, 한국어 어절 보호 `word-break: keep-all`
5. **Color & Accessibility:**
   * `oklch()` 색상 체계 및 WCAG AA(4.5:1 이상) 명도 대비 준수
   * 슬라이드 제목 영역 `aria-live="polite"` 적용 및 키보드 포커스 링(`:focus-visible`) 명시

### C. 기존 1~6강 구조 통일 규격
* **Hub View (`#hub-view`):** 섹션별 카드 그리드(`section-intro`, `section-1`, `section-2`, `section-3`, `section-outro`) + 상단 `[← 강의 목록 홈으로]` (`../../index.html`) 링크 제공
* **Slide View (`#slide-view`):** 기존 1~6강과 동일한 하단 내비게이션(`이전` / `01 / 20` 목차 이동 / `다음`) 유지 + `Esc` 키로 즉시 허브 뷰 복귀
* **해시 라우팅:** `#slide-1` ~ `#slide-20` URL 해시 동기화 (`common/js/slides.js` 호환)

---

## 3. 계량 배합표 및 별도 준비물

### [기본 반죽 계량표 (총 반죽 중량 1,440g)]
| 구분 | 재료명 | 분량 | 비고 / 역할 |
| :--- | :--- | :--- | :--- |
| **가루류** | 유기농 강력분 | 540g | 쫄깃한 식감 및 골격 형성 |
| **가루류** | T65 트레디션 | 60g | 프랑스 전통 밀가루 (구수한 풍미) |
| **가루류** | 이스트 (인스턴트) | 10g | 발효 팽창제 (소금·설탕과 분리 투입) |
| **가루류** | 소금 | 10g | 글루텐 강화 및 간 맞춤 |
| **당류/액체** | 비정제원당 | 80g | 은은한 단맛과 촉촉함 유지 |
| **당류/액체** | 우유 | 180g | 부드러운 수분 공급 |
| **당류/액체** | 얼음 | 180g | 반죽 마찰열 억제 (반죽 온도 제어) |
| **사전반죽** | 풀리쉬 (Pre-ferment) | 200g | 풍미 극대화 및 소화 개선 (강사 사전 준비) |
| **유지/부재료** | 무염 버터 | 80g | 볼륨감 및 결 개선 |
| **유지/부재료** | 생크림 | 50g | 퐁신하고 고소한 식감 추가 |
| **유지/부재료** | 연유 | 50g | 밀크 풍미 향상 |

### [별도 준비물 (실습용 사전 준비)]
| 구분 | 품목 | 비고 / 사용 시점 |
| :--- | :--- | :--- |
| **별도 준비** | 소보로 토핑 | 성형 단계(Step 8, Slide 15)에서 빵 표면에 묻힘용 |
| **별도 준비** | 소보로 묻힘용 우유 | 성형 단계(Step 8, Slide 15)에서 소보로 접착력 강화용 |
| **도구/틀** | 식빵 틀 & 타공팬 | 성형(Step 8~9) 및 오븐 굽기/식히기(Step 11~13)용 |

* **반죽 중량 및 분할 사양:**
  * 총 반죽량: **1,440g** (`540+60+10+10+80+180+180+200+80+50+50 = 1,440g`)
  * 식빵용: **300g × 4개** (= 1,200g)
  * 소보로용: **60g × 4개** (= 240g)

---

## 4. 슬라이드 상세 구성 (20 Slide Storyboard)

### Section Intro (01–02) : 강사 소개
| No | 슬라이드 구분 | 제목 | 상세 구성 및 구현 지침 |
| :-: | :--- | :--- | :--- |
| **01** | Instructor | 강사 소개: 한혜숙 | 기존 1~6강 레이아웃 통일 (`images/instructor.png` 프로필 사진 + "라일락의 작업실 대표", 30년 홈베이킹 소개, 전문 분야 3가지) |
| **02** | Career | 강사 이력 및 수상 경력 | 주요 강의 이력(2023~2026, 하남경영고 학부모 특강 포함), 자격 및 수료(천연발효빵 마스터·제빵기능사 등), 수상/활동 이력 2단 카드 |

### Section 1 (03–07) : 강의 소개 · 재료의 비밀 · 계량표
| No | 슬라이드 구분 | 제목 | 상세 구성 및 구현 지침 |
| :-: | :--- | :--- | :--- |
| **03** | Cover | 엄마 손으로 만드는 유기농 식빵 & 소보로빵 | `Nanum Myeongjo` 대형 타이틀, `하남경영고 학부모 특강` · `한혜숙 강사` 배지, 식빵(버터 골드)·소보로(크럼블 브라운) 듀얼 포인트 |
| **04** | Intro | 오늘의 베이킹 인사말 | "화이트리에보다 더 맛있고 소화도 잘 되는 식빵으로 가족들과 즐거운 시간을 만들어 볼까요~" 감성 메시지 카드 |
| **05** | Secret 1 | 소화가 잘 되는 비밀 ① — 밀가루 & 풀리쉬 | `유기농 강력분 540g + T65 60g` 및 사전 준비된 `풀리쉬(200g)` 설명. **`[풀리쉬]`**, **`[T65]`** HTML Popover 용어 해설 버튼 포함 |
| **06** | Secret 2 | 깊은 맛의 비밀 ② — 건강한 단맛 & 유제품 | `비정제원당 80g`, `버터 80g·생크림 50g·연유 50g`, `우유 180g + 얼음 180g` 반죽 온도 제어 도식화 |
| **07** | Recipe | 한눈에 보는 재료 계량표 & 별도 준비물 | 시맨틱 `<table>` + Vanilla 탭 전환(`기본 반죽 1,440g` / `별도 준비물`). `[별도 준비물: 소보로 토핑 & 묻힘용 우유]` 강조 `.callout` |

### Section 2 (08–14) : 믹싱 · 1차 발효 · 분할
| No | 슬라이드 구분 | 제목 | 상세 구성 및 구현 지침 |
| :-: | :--- | :--- | :--- |
| **08** | Roadmap | 오늘의 작업 로드맵 | 믹싱(4단계) → 1차발효 → 분할·중간발효 → 성형(소보로/식빵 분기) → 2차발효 → 굽기 → 식히기·포장 시각 타임라인 |
| **09** | Mixing 1 | Step 1. 액체 & 풀리쉬 풀기 | `.badge`(`1단계 · 3분`). 우유 180g + 얼음 180g + 풀리쉬 200g 투입 및 균일 혼합 안내 |
| **10** | Mixing 2 | Step 2. 가루류 1차 믹싱 | `.badge`(`1단계 · 5분`). 강력분·T65·비정제원당·소금·이스트 투입. **소금·이스트 분리 배치** 주의 `.callout` |
| **11** | Mixing 3 | Step 3. 유지류 투입 & 혼합 | `.badge`(`1단계 · 5분`). 무염 버터 80g, 연유 50g, 생크림 50g 투입 및 반죽 흡수 믹싱 |
| **12** | Mixing 4 | Step 4. 글루텐 잡기 | `.badge`(`2단계 · 고속`). 반죽 탄력 확인 및 **`[윈도우 테스트]`** HTML Popover (지문 비침 얇은 막 체크포인트) |
| **13** | Ferment 1 | Step 5. 1차 발효 | 대형 수치 카드 `30°C` / `습도 90%` / `부피 2~2.5배 (약 40~60분)`. 볼에 담아 발효기 입고 안내 |
| **14** | Divide | Step 6~7. 분할 및 중간 발효 | Subgrid 비교 카드: `식빵 300g × 4개 (1,200g)` vs `소보로 60g × 4개 (240g)` (총 1,440g). `10분 중간 발효` 안내 |

### Section 3 (15–19) : 성형 · 2차 발효 · 굽기 · 식히기
| No | 슬라이드 구분 | 제목 | 상세 구성 및 구현 지침 |
| :-: | :--- | :--- | :--- |
| **15** | Mold A | Step 8. 소보로빵 성형 & 팬닝 | 소보로 브라운 톤 강조. **`[둥글리기]`** HTML Popover(가스 제거) → **`[별도 준비]` 묻힘용 우유**에 살짝 담그기 → **`[별도 준비]` 소보로 토핑** 골고루 묻혀 팬닝 |
| **16** | Mold B | Step 9. 식빵 성형 & 팬닝 | 버터 골드 톤 강조. 손바닥 가스 제거 → 롤 성형 → 식빵틀 팬닝 (이음매 바닥 배치 및 현장 틀 규격별 팬닝 팁) |
| **17** | Ferment 2 | Step 10. 2차 발효 | 2종 완료 기준 시각화: **식빵** `틀 높이 80~90% 도달` / **소보로** `부피 1.8~2배 도달` (발효실 `30~35°C`, 습도 유지 체크포인트) |
| **18** | Bake | Step 11~12. 오븐 굽기 (시간차 주의!) | `180°C` 동일 온도. Container Queries 2단 비교 카드: `소보로 15~20분` vs `식빵 30~35분` 시간차 경고 배너 및 타이머 비주얼 |
| **19** | Cool/Pack | Step 13~14. 식히기 & 포장 | **`[타공팬]`** HTML Popover. 식힘망/타공팬에서 완전히 식힌 뒤 포장하는 수분·결로 관리 팁 |

### Section Outro (20) : 마무리
| No | 슬라이드 구분 | 제목 | 상세 구성 및 구현 지침 |
| :-: | :--- | :--- | :--- |
| **20** | Outro | 맛있게 즐기는 법 & 마무리 인사 | 보관법(슬라이스 냉동 후 에어프라이어/토스터 데우기), 한혜숙 강사 마무리 인사, `[목차로 돌아가기]` 및 `[강의 목록 홈으로]` (`../../index.html`) 버튼 |

---

## 5. Anti-Gravity 실행 프롬프트 지침

안티그래비티 로컬 에이전트 실행 시 아래 프롬프트를 입력하여 작업을 실행하십시오:

```text
@file:lessons/lesson_07.md 지침서의 내용을 바탕으로 아래 작업을 수행해줘:

1. 에셋 준비 및 전용 스타일시트 생성:
   - `lessons/06_고구마_크럼블 머핀/images/instructor.png`를 `lessons/07_유기농_식빵_소보로빵/images/instructor.png`로 복사
   - `common/css/style_07.css` 생성: Astryx Chocolate CSS 토큰 오버라이드 + 오프라인 폴백 변수, 버터 골드/크럼블 브라운 WCAG AA 대비 토큰, Container Queries, Subgrid, Native HTML Popover + Anchor Positioning(폴백 포함), Fluid Typography, View Transitions 스타일 구현

2. `lessons/07_유기농_식빵_소보로빵/slides.html` 생성 (기존 1~6강 Vanilla 방식 통일, React 미사용):
   - `<html lang="ko" data-astryx-theme="chocolate">` + jsDelivr Astryx CSS(`reset.css`, `astryx.css`, `theme.css`) + `common/css/style_07.css` + Pretendard/Nanum Myeongjo + Lucide 아이콘 로드
   - `#hub-view`(섹션별 20개 슬라이드 목차 + 상단 홈 링크) 및 `#slide-view`(기존 `common/js/slides.js` 구조 호환 + `document.startViewTransition()`, Space 키, 터치 스와이프 점진적 향상) 구현
   - 20개 슬라이드 완벽 구성 (01~02 강사 소개·이력, 03~20 본 강의, 5개 용어 Native HTML Popover, Slide 07 Vanilla 탭 계량표, Slide 14·18 Subgrid/Container Queries 비교 카드, Slide 07·15 `[별도 준비물]` 강조)

3. `index.html` (메인 강의 허브) 업데이트:
   - 상단 `.stats-bar`의 `총 6개 교육자료`를 `총 7개 교육자료`로 수정
   - 기존 1~6강 `.lesson-card` 구조를 유지하며 Lesson 07 카드(`id="lesson-07"`) 추가:
     - 링크: `lessons/07_유기농_식빵_소보로빵/slides.html`
     - 번호: `Lesson 07`
     - 제목: `유기농 식빵 &<br>소보로빵 만들기`
     - 설명: `유기농 강력분, T65, 풀리쉬 사전반죽으로 화이트리에보다 맛있고 소화가 잘 되는 수제 식빵과 바삭한 소보로빵 (하남경영고 학부모 특강)`
     - 메타: `20 슬라이드` · `약 120~150분`
```

---
*본 지침서는 기존 `ws_han` 1~6강 Vanilla 아키텍처와 Meta Astryx Chocolate CSS 테마를 결합해 로컬·오프라인 환경에서도 안정적으로 실행되도록 설계되었습니다.*
