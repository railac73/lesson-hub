---
name: lesson-refactoring
description: >-
  베이킹·요리 강의 슬라이드 웹페이지(`slides.html` 및 개별 `01-*.html`~`NN-*.html`), 단일 공통 CSS(`common/css/style_NN.css`),
  레슨 이미지 자산을 Impeccable 디자인 정밀도, Astryx 모듈화 HTML, 구글 모던 웹 가이던스(CWV·A11y·반응형), unslop 에디토리얼 원칙,
  나노 바나나 3(Nano Banana 3) 이미지 보정으로 전면 개선하는 표준 워크플로.
  '레슨 리팩토링', '강의 슬라이드 개선', '슬라이드 전면 개편', '레슨 디자인 고도화' 요청 시 반드시 활성화한다.
---

# Lesson Refactoring Skill (강의 슬라이드 전면 리팩토링)

이 스킬은 `lessons/<NN_레슨명>/` 구조의 강의 슬라이드(`slides.html`, 개별 슬라이드 HTML), 단일 공통 CSS(`common/css/style_NN.css`), 이미지 자산(`images/`)을 일관된 아티장 베이킹북 수준의 웹 교안으로 리팩토링하는 절차다.

---

## 핵심 불변 원칙

1. **백업 우선**: 어떤 파일도 수정하기 전에 원본 이미지를 `images_backup/`에, 원본 `slides.html`과 `common/css/style_NN.css`를 `backup_files/`에 먼저 백업한다.
2. **단일 공통 CSS 유지**: 레슨 폴더에 새 CSS 파일을 만들거나 HTML 내부에 `<style>` 블록을 넣지 않고, 기존 `../../common/css/style_NN.css`만 직접 수정·확장한다.
3. **보안 스크립트 보존**: `<head>` 최상단의 `<script src="../../common/js/lesson-guard.js"></script>`는 절대 제거하거나 우회하지 않는다.
4. **unslop 에디토리얼 기준**: 그라데이션(`gradient`), 글래스모피즘(`backdrop-filter`), 떠다니는 장식 도형, 과장된 호버 줌(`scale`)·바운스, 장식용 이모지·홍보성 수식어를 전면 배제한다.

---

## 단계별 실행 절차

### 1단계: 대상 레슨 조사 및 백업
1. 대상 레슨 폴더(`lessons/<NN_레슨명>/`)의 `slides.html`, `script.md`, 참조 중인 `common/css/style_NN.css`, `images/*` 목록과 각 이미지의 픽셀 해상도를 확인한다.
2. `read_file`로 모든 기존 이미지를 시각적으로 검수하여 조명 편차, 배경 잡동사니, 워터마크, 불필요한 텍스트, 분할 콜라주 여부를 파악한다.
3. 백업을 수행한다:
   - `images/*` → `lessons/<NN_레슨명>/images_backup/`
   - `slides.html` 및 `common/css/style_NN.css` → `lessons/<NN_레슨명>/backup_files/`

### 2단계: 기존 이미지 자산 보정 (Nano Banana 3)
1. **파일명·경로 유지**: 기존 사진을 임의로 폐기하지 않고 `images_backup/<파일명>`을 입력으로 `image-generator` 서브에이전트에 보정을 요청한다.
2. **통일된 촬영 톤 가이드**:
   - **조명**: 밝고 부드러운 오전 자연광 베이킹 스튜디오 톤(어두운 그림자·과도한 황변 제거)
   - **배경**: 조리대 주변 잡다한 소품·간판·가전 정리 및 자연스러운 아웃포커싱(따뜻한 크림 톤 스튜디오)
   - **구도**: 가로 `4:3` 단일 프레임(분할 콜라주·워터마크·불필요한 인쇄 텍스트 제거)
   - **질감**: 주재료의 자연 발색과 바삭·촉촉한 질감을 과장된 필터 없이 선명하게 표현
3. **인물 사진 보호**: 강사 프로필(`instructor.png`) 등 실존 인물 사진은 얼굴 동일성 훼손을 막기 위해 품질이 양호하면 원본을 유지한다.
4. **배치 실행 및 검수**: 서버 503/할당량 오류를 피하기 위해 `image-generator`는 4~5개씩 나누어 호출한다. 생성된 아티팩트 이미지를 `read_file`로 전량 시각 검수한 뒤 원본 파일명으로 `images/`에 복사하고, 실제 픽셀 `width`/`height`를 기록한다.

### 3단계: 단일 공통 CSS 고도화 (`common/css/style_NN.css`)
기존 `common/css/style_NN.css`를 아래 디자인 시스템으로 전면 개편한다.

- **`:root` 디자인 토큰**:
  - 배경 `#FAF6F0`, 카드 서피스 `#FFFFFF`, 보조 페이퍼 `#F4EDE3` / `#FDF8EF`, 헤어라인 보더 `#EAE0D5` (`1px solid`)
  - 본문 텍스트 `#2C221E`(에스프레소 브라운), 보조 텍스트 `#6E5D54`
  - 포인트 컬러: 레슨 주제에 맞는 메인·서브 포인트(예: 보우짱 골드 `#E59A24` / 서브 오렌지 `#C86D1F`) + **WCAG AA(4.5:1 이상)를 보장하는 텍스트 전용 `--accent-ink`(예: `#9A4E0F`)** 분리 정의
  - 8pt 그리드 여백 토큰 `--space-1: 8px` ~ `--space-8: 64px`
- **타이포그래피·프레임·인터랙션**:
  - `Pretendard Variable` 기반, `line-height: 1.65`, `word-break: keep-all`, 숫자열 `font-variant-numeric: tabular-nums`
  - 모든 사진 프레임 `.media-frame`에 `aspect-ratio: 4 / 3`, `img`에 `object-fit: cover` 고정(CLS 차단)
  - 상단 진행률 바(`.slide-progress-track` / `.slide-progress-fill`), 하단 고정 내비게이션(`.slide-nav`), `:focus-visible` 포커스 링
  - `clamp()` 유동 타이포그래피, `1024px` / `820px` / `540px` 반응형 브레이크포인트, `@media (prefers-reduced-motion: reduce)`

### 4단계: Astryx 모듈형 HTML 리팩토링 (`slides.html` + 개별 HTML)
단일 데이터 소스(스크래치 빌드 스크립트 활용 권장)로 `slides.html`(목차 허브 + SPA 뷰)과 개별 슬라이드 파일(`01-*.html` ~ `NN-*.html`)을 100% 동기화하여 생성한다.

- **공통 모듈 블록**:
  - `.slide-progress-track` (`role="progressbar"`, `aria-valuenow`)
  - `.slide-header` (섹션 eyebrow + `<h1>` 제목 + `NN / Total` 카운터)
  - `.content-panel` (본문 카드)
  - `.media-stage` (`.media-frame` + `<figcaption class="media-caption">`)
  - `.tip-callout` (실패 방지 베이킹 포인트 박스)
  - `.slide-nav` (`이전 / NN / Total / 다음`, `aria-label`, `aria-disabled`, 키보드 `ArrowLeft`/`ArrowRight`/`Escape`)
- **구간별 표준 레이아웃**:
  - **강사 소개 / 이력**: `.layout-profile` / `.layout-career` (2단 에디토리얼)
  - **레슨 소개**: `.layout-showcase` (완성작 히어로 + 핵심 포인트 + 분량/온도/시간 스펙)
  - **준비물 안내**: `.layout-ingredients` (계량 단위 `g` 및 전처리 메모 포함 `.spec-grid` + 재료 사진)
  - **만드는 순서 (전 단계 통일)**: `.layout-step` — 좌측 45%(`[STEP 배지 + 핵심 동작 제목 + 상세 설명 + 실패 방지 포인트]`) / 우측 55%(`[4:3 보정 사진 + 캡션]`)
- **마이크로카피 & CWV/A11y**:
  - 군더더기 없는 베이킹 현장 용어로 정제(이모지·감탄사 남발 제거)
  - `<meta name="viewport" content="width=device-width, initial-scale=1.0">`
  - 모든 `<img>`에 실제 픽셀 `width`/`height`와 구체적인 한국어 `alt`(15자 이상) 지정
  - 1번 슬라이드 LCP 이미지는 `fetchpriority="high"`(lazy 금지), 이후 슬라이드 이미지는 `loading="lazy" decoding="async"`

### 5단계: 자동 전수 검증
내장 검증 스크립트를 실행해 0건의 오류가 나올 때까지 수정한다:

```powershell
node ".agents/skills/lesson-refactoring/scripts/audit_lesson.js" --lesson "lessons/<NN_레슨명>" --css "common/css/style_<NN>.css"
```

검증 항목:
- 백업 폴더 존재 및 중복 CSS 파일 0건
- 모든 HTML의 단일 CSS 연결, `lesson-guard.js` 보존, 반응형 `viewport`, 인라인 `<style>` 0건, 이모지 0건
- CSS 디자인 토큰(`--space-1`~`--space-8`, `line-height: 1.65`, `aspect-ratio: 4 / 3`, `clamp()`, `:focus-visible`, `prefers-reduced-motion`), unslop 금지 패턴(그라데이션/`backdrop-filter`/`scale`) 0건
- `:root` 색상 조합 WCAG AA(4.5:1 이상) 명도 대비 수학 검증
- 모든 `<img>` 경로 존재, `width`/`height`, 한국어 `alt`, LCP/lazy 규칙, `slides.html` 인라인 JS 구문 검증

### 6단계: 결과 보고 및 Git 푸시 규칙
- 수정된 공통 CSS 경로, 백업 경로, 보정된 이미지 목록, 4대 기준 적용 내역, 검증 결과를 간결하게 보고한다.
- 사용자가 Git 푸시를 요청하면 **`backup_files/`와 `images_backup/`은 스테이징에서 제외**하고(로컬에만 보존), 수정된 CSS·HTML·보정 이미지만 커밋 후 푸시한다.
