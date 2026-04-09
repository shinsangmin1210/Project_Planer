# ProjectManager NEXUS

## 기획 · 설계 · 구현 계획서

> **문서 버전** v1.0.0
> **작성일** 2025년 03월
> **옵션** B — 모드 전환 방식 (포트폴리오 모드 ↔ 단일 프로젝트 모드)
> **기반 시스템** NEXUS PMS Admin v4.0 (it-pms-v4.html)

---

## 목차

1. [프로젝트 개요](#1-프로젝트-개요)
2. [시스템 모드 개념 설계](#2-시스템-모드-개념-설계)
3. [정보 구조 (IA)](#3-정보-구조-ia)
4. [화면별 설계 명세](#4-화면별-설계-명세)
   - 4.8 [로그인 화면](#48-로그인-화면)
   - 4.9 [팀 관리 화면](#49-팀-관리-화면)
5. [데이터 구조 설계](#5-데이터-구조-설계)
   - 5.7 [Member 엔티티](#57-member-엔티티)
   - 5.8 [역할 및 권한 설계](#58-역할-및-권한-설계)
6. [모드 전환 메커니즘](#6-모드-전환-메커니즘)
7. [기술 스택](#7-기술-스택)
8. [구현 계획 (로드맵)](#8-구현-계획-로드맵)
9. [재사용 전략](#9-재사용-전략)
10. [용어 정의](#10-용어-정의)

---

## 1. 프로젝트 개요

### 1.1 배경

IT PM이 **복수의 프로젝트를 포트폴리오 단위로 관리**하는 시스템 과 **단일 프로젝트 내부의 세부 일정을 관리** 시스템이 필요합니다.(SI 수행사의 경우 본사 관리자가 회사에서 진행중인 프로젝트들 상황을 시스템으로 관리해야하고, 프로젝트 수행팀은 내부에서 프로젝트 관리용 시스템이 필요합니다.)

두 개의 별도 시스템을 운영하는 대신, 하나의 시스템 안에서 **모드를 전환**하여 두 가지 관리 방식을 모두 지원하는 것이 이 프로젝트의 핵심 목표입니다.

### 1.2 목표

- 설정에서 모드 전환 시 메뉴·KPI·필터·데이터 단위가 자동으로 전환
- 두 모드 간 데이터 호환성 유지 (같은 DB, 같은 엔티티 구조)
- 납품 단위에 따라 단일 시스템으로 두 가지 용도를 커버

### 1.3 시스템 명칭

| 항목               | 내용                        |
| ------------------ | --------------------------- |
| 시스템명           | ProjectPlaner               |
| 약칭               | PP                          |
| 포트폴리오 모드    | MPP (Multi Project Planer)  |
| 단일 프로젝트 모드 | SPP (Single Project Planer) |

### 1.4 핵심 사용자

| 사용자                    | 모드               | 주요 목적                                   |
| ------------------------- | ------------------ | ------------------------------------------- |
| IT PM / 포트폴리오 매니저 | 포트폴리오 모드    | 여러 프로젝트 진행 상황 통합 조망 및 컨트롤 |
| 프로젝트 리더 / 팀장      | 단일 프로젝트 모드 | 하나의 프로젝트 내 마일스톤·일정·팀 관리    |
| 개발자 / 팀원             | 단일 프로젝트 모드 | 담당 일정 확인 및 상태 업데이트             |
| 경영진 / 이해관계자       | 포트폴리오 모드    | 전사 프로젝트 현황 보고서 열람              |

### 1.5 역할 정의 및 권한 매트릭스

#### 역할(Role) 정의

| Role 코드    | 명칭                  | 설명                                          |
| ------------ | --------------------- | --------------------------------------------- |
| `ADMIN`      | 시스템 관리자         | 전체 시스템 설정, 사용자 관리, 모든 데이터 접근 |
| `PM`         | 프로젝트 매니저       | 프로젝트/마일스톤 생성·수정·삭제, 팀원 배정   |
| `MEMBER`     | 팀원                  | 담당 태스크·일정 조회·상태 변경                |
| `VIEWER`     | 열람자 (경영진 등)    | 전체 읽기 전용, 보고서·대시보드 열람만 가능    |

#### 기능별 접근 권한 매트릭스

| 기능                        | ADMIN | PM  | MEMBER | VIEWER |
| --------------------------- | :---: | :-: | :----: | :----: |
| **대시보드 조회**           | ✅    | ✅  | ✅     | ✅     |
| **보고서 · 타임라인 조회**  | ✅    | ✅  | ✅     | ✅     |
| **프로젝트 목록 조회**      | ✅    | ✅  | ✅     | ✅     |
| **프로젝트 생성 · 수정**    | ✅    | ✅  | ❌     | ❌     |
| **프로젝트 삭제**           | ✅    | ❌  | ❌     | ❌     |
| **마일스톤 생성 · 수정**    | ✅    | ✅  | ❌     | ❌     |
| **태스크 / 일정 조회**      | ✅    | ✅  | ✅     | ✅     |
| **태스크 / 일정 생성**      | ✅    | ✅  | ✅     | ❌     |
| **타인 태스크 수정**        | ✅    | ✅  | ❌     | ❌     |
| **본인 태스크 상태 변경**   | ✅    | ✅  | ✅     | ❌     |
| **이슈 등록**               | ✅    | ✅  | ✅     | ❌     |
| **이슈 담당자 변경**        | ✅    | ✅  | ❌     | ❌     |
| **스프린트 관리**           | ✅    | ✅  | ❌     | ❌     |
| **팀원 초대 · 역할 변경**   | ✅    | ✅  | ❌     | ❌     |
| **팀원 삭제**               | ✅    | ❌  | ❌     | ❌     |
| **공지사항 작성**           | ✅    | ✅  | ❌     | ❌     |
| **시스템 설정 · 모드 전환** | ✅    | ✅  | ❌     | ❌     |
| **사용자 관리**             | ✅    | ❌  | ❌     | ❌     |

> **데이터 범위 원칙:** MEMBER는 자신이 배정된 프로젝트의 데이터만 접근 가능합니다. VIEWER는 포트폴리오 모드 전용이며 단일 프로젝트 모드 진입 불가.

---

## 2. 시스템 모드 개념 설계

### 2.1 두 모드의 시점 차이

```
┌─────────────────────────────────────────────────────────────┐
│  포트폴리오 모드 (Portfolio Mode)                             │
│                                                             │
│  [포트폴리오 전체]                                            │
│      ├── 프로젝트 A (메신저)   → 진행률 72%                  │
│      ├── 프로젝트 B (클라우드) → 진행률 45%                  │
│      ├── 프로젝트 C (보안)     → 진행률 88% ⚠️               │
│      └── 프로젝트 D (AI)       → 진행률 55%                  │
│                                                             │
│  시점: "여러 프로젝트가 잘 가고 있는가?"                       │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│  단일 프로젝트 모드 (Single Project Mode)                     │
│                                                             │
│  [프로젝트: 사내 메신저 시스템]                                │
│      ├── 마일스톤 1 (설계 완료)   ✅ 2025.01.15              │
│      ├── 마일스톤 2 (개발 완료)   🔵 2025.05.30              │
│      │     ├── 일정: 암호화 구현  → 진행중 72%               │
│      │     ├── 일정: 읽음 확인    → 진행중 45%               │
│      │     └── 일정: 파일 첨부    → 대기                     │
│      └── 마일스톤 3 (QA 완료)    ⏳ 2025.07.15              │
│                                                             │
│  시점: "이 프로젝트의 일정이 계획대로 가고 있는가?"             │
└─────────────────────────────────────────────────────────────┘
```

### 2.2 모드 전환 핵심 원칙

```
원칙 1. 데이터는 하나, 뷰만 달라진다
        → 같은 태스크/일정 데이터를 모드에 따라 다르게 표현

원칙 2. 전환은 설정에서 즉시 적용된다
        → 페이지 새로고침 없이 전체 UI가 전환

원칙 3. 포트폴리오 모드에서 단일 모드 진입 가능
        → 프로젝트 카드 클릭 → "이 프로젝트 집중 관리" 버튼으로 해당 프로젝트의 단일 모드 진입

원칙 4. 모드별 개념 용어 자동 치환
        → 프로젝트 → 마일스톤, 태스크 → 일정, 프로젝트 관리 → 일정 관리
```

### 2.3 모드별 개념 대응표

| 포트폴리오 모드 용어 | 단일 프로젝트 모드 용어 | 설명                |
| -------------------- | ----------------------- | ------------------- |
| 포트폴리오           | 프로젝트                | 최상위 관리 단위    |
| 프로젝트             | 마일스톤                | 중간 그룹핑 단위    |
| 태스크               | 일정                    | 최소 업무 단위      |
| 서브태스크           | 서브 일정               | 세부 작업           |
| 스프린트             | 스프린트                | 동일 (반복 주기)    |
| 프로젝트 카테고리    | 일정 카테고리           | 개발/기획/QA/디자인 |
| 프로젝트 필터        | 마일스톤 필터           | 드롭다운 필터       |
| 진행 중인 프로젝트   | 진행 중인 마일스톤      | 대시보드 패널       |

---

## 3. 정보 구조 (IA)

### 3.1 포트폴리오 모드 메뉴 구조 (현재 유지)

```
NEXUS PMS
│
├── Main
│   ├── 대시보드          전체 포트폴리오 KPI, 프로젝트 목록, 활동 피드
│   └── 공지사항          팀 공지, 카테고리 필터
│
├── Projects
│   ├── 프로젝트          프로젝트 목록 (카드/테이블), 프로젝트 상세
│   ├── 태스크            전체 프로젝트 통합 태스크
│   ├── 스프린트          전체 스프린트 칸반 보드
│   └── 이슈              프로젝트별 이슈 등록·조회·조치
│
├── Insight
│   ├── 보고서            프로젝트·태스크·팀·예산 리포트
│   └── 타임라인          6개 프로젝트 간트차트
│
└── Manage
    ├── 팀 관리           전체 팀원 관리
    └── 설정              모드 전환 포함
```

### 3.2 단일 프로젝트 모드 메뉴 구조 (신규)

```
NEXUS SPM — [프로젝트명]
│
├── Main
│   ├── 대시보드          이 프로젝트 KPI, 마일스톤 현황, 이번 주 일정
│   └── 공지사항          팀 공지 (동일)
│
├── Schedule              ← Projects에서 변경
│   ├── 마일스톤          마일스톤 목록 및 상세
│   ├── 일정 관리         전체 일정 통합 테이블 (태스크 관리 대체)
│   ├── 스프린트          이 프로젝트의 스프린트 칸반
│   └── 이슈              이 프로젝트의 이슈 등록·조회·조치
│
├── Insight
│   ├── 보고서            이 프로젝트 일정·팀·예산 리포트
│   └── 타임라인          마일스톤 기준 간트차트
│
└── Manage
    ├── 팀 관리           이 프로젝트 팀원 관리
    └── 설정              모드 전환 포함
```

### 3.3 모드 진입 경로

```
로그인
  └── 설정에서 모드 선택
        ├── 포트폴리오 모드 → NEXUS PMS 메뉴 표시
        └── 단일 프로젝트 모드
              ├── 관리할 프로젝트 선택 (최초 1회)
              └── NEXUS SPM 메뉴 표시

포트폴리오 모드에서 단일 모드 진입
  └── 프로젝트 카드 → "집중 관리" 버튼
        └── 해당 프로젝트로 단일 프로젝트 모드 자동 전환
```

---

## 4. 화면별 설계 명세

### 4.1 설정 — 모드 전환 (기존 설정 페이지 확장)

**위치:** 설정 > 시스템 섹션 상단

**UI 구성:**

```
┌────────────────────────────────────────────────────┐
│  🔄 관리 모드                                        │
│                                                    │
│  ┌──────────────────┐  ┌──────────────────────┐   │
│  │  포트폴리오 모드   │  │  단일 프로젝트 모드   │   │
│  │                  │  │                      │   │
│  │  여러 프로젝트를  │  │  하나의 프로젝트 내   │   │
│  │  동시에 관리      │  │  일정을 집중 관리     │   │
│  │                  │  │                      │   │
│  │  [현재 선택됨]    │  │  [선택]              │   │
│  └──────────────────┘  └──────────────────────┘   │
│                                                    │
│  단일 프로젝트 모드 선택 시:                          │
│  관리할 프로젝트 [드롭다운 ▼]                         │
└────────────────────────────────────────────────────┘
```

**동작:**

- 모드 전환 즉시 사이드바 메뉴, 대시보드 KPI, 필터 항목 전체 변경
- 단일 프로젝트 모드 선택 시 프로젝트 선택 드롭다운 활성화
- 선택한 프로젝트가 로고 하단에 현재 프로젝트명으로 표시

---

### 4.2 사이드바 — 모드별 변화

**포트폴리오 모드 (현재 유지)**

```
[NX] NEXUS
     Project Management

Main
  ▪ 대시보드
  ▪ 공지사항  [3]

Projects
  ▪ 프로젝트
  ▪ 태스크
  ▪ 스프린트

Insight
  ▪ 보고서
  ▪ 타임라인

Manage
  ▪ 팀 관리
  ▪ 설정
```

**단일 프로젝트 모드 (변경)**

```
[NX] NEXUS
     사내 메신저 시스템   ← 현재 프로젝트명 표시
     [프로젝트 변경 ↺]    ← 클릭 시 프로젝트 선택 드롭다운

Main
  ▪ 대시보드
  ▪ 공지사항  [3]

Schedule               ← "Projects"에서 변경
  ▪ 마일스톤            ← "프로젝트"에서 변경
  ▪ 일정 관리           ← "태스크"에서 변경
  ▪ 스프린트            ← 동일

Insight
  ▪ 보고서
  ▪ 타임라인

Manage
  ▪ 팀 관리
  ▪ 설정
```

---

### 4.3 대시보드 — 모드별 변화

**포트폴리오 모드 (현재 유지)**

```
KPI 4종:
전체 프로젝트 | 완료된 태스크 | 지연 이슈 | 팀 멤버

패널:
진행 중인 프로젝트 목록 (3건) | 최근 활동 피드
스프린트 16 현황              | 팀 온라인 현황
```

**단일 프로젝트 모드 (변경)**

```
프로젝트 배너:
[사내 메신저 시스템]  진행률 72%  마감 2025.04.30  PM: 신상민

KPI 4종:
전체 마일스톤 수 | 이번 주 완료 일정 | 마감 임박 (D-3) | 내 담당 일정

패널:
마일스톤별 진행 현황          | 최근 활동 피드
  마일스톤 1 ✅ 설계 완료
  마일스톤 2 🔵 개발 완료 72%  이번 주 마감 일정 목록
  마일스톤 3 ⏳ QA 완료 0%    스프린트 현황
```

---

### 4.4 마일스톤 목록 (단일 프로젝트 모드 신규 화면)

**현재 프로젝트 목록 화면을 대체**하는 핵심 신규 화면입니다.

**화면 구성:**

```
┌─────────────────────────────────────────────────────────────┐
│  마일스톤 관리                    [+ 마일스톤 추가]           │
│  이 프로젝트의 주요 목표 단위를 마일스톤으로 관리합니다         │
├─────────────────────────────────────────────────────────────┤
│  [전체 4개] [완료 1] [진행중 2] [예정 1]                     │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌── 마일스톤 1: 설계 완료 ───────────────────────── ✅ ──┐ │
│  │  기간: 2024.10.01 ~ 2025.01.15  진행률: 100%           │ │
│  │  일정 5건 완료  |  담당: 신상민                         │ │
│  │  [일정 보기] [편집]                                    │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                             │
│  ┌── 마일스톤 2: 개발 완료 ───────────────────────── 🔵 ──┐ │
│  │  기간: 2025.01.16 ~ 2025.05.30  진행률: 72%            │ │
│  │  ████████████░░░░░░░░  일정 12건 중 8건 완료            │ │
│  │  담당: 이민정, 박서준, 오현준                            │ │
│  │                                                        │ │
│  │  최근 일정:                                             │ │
│  │  ● 채팅 암호화 구현    [진행중 72%]  마감 03.28  KJ     │ │
│  │  ● 읽음 확인 기능      [진행중 45%]  마감 04.05  LM     │ │
│  │  ● 파일 첨부 기능      [대기]        마감 04.15  PS     │ │
│  │  [전체 일정 보기] [일정 추가] [편집]                     │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                             │
│  ┌── 마일스톤 3: QA 완료 ─────────────────────────── ⏳ ──┐ │
│  │  기간: 2025.06.01 ~ 2025.07.15  진행률: 0%             │ │
│  │  일정 0건  |  아직 일정이 없습니다                      │ │
│  │  [일정 추가] [편집]                                    │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

**마일스톤 카드 컴포넌트 구성:**

| 요소               | 내용                              |
| ------------------ | --------------------------------- |
| 마일스톤명         | 텍스트, 편집 가능                 |
| 기간               | 시작일 ~ 마감일                   |
| 진행률             | 게이지 바 + 퍼센트                |
| 상태 배지          | 완료 / 진행중 / 예정 / 지연       |
| 일정 요약          | 총 N건 중 M건 완료                |
| 담당자 아바타      | 마일스톤 참여 멤버                |
| 최근 일정 미리보기 | 상위 3건 인라인 표시              |
| 액션 버튼          | 전체 일정 보기 / 일정 추가 / 편집 |

---

### 4.5 일정 관리 (단일 프로젝트 모드 — 태스크 관리 대체)

**현재 태스크 관리 화면과 구조 동일, 다음만 변경:**

| 변경 항목              | 현재 값                           | 변경 값                                     |
| ---------------------- | --------------------------------- | ------------------------------------------- |
| 페이지 타이틀          | 태스크 관리                       | 일정 관리                                   |
| 브레드크럼             | NEXUS PMS › 태스크 관리           | NEXUS SPM › 일정 관리                       |
| 프로젝트 필터 드롭다운 | 전체 프로젝트 / 사내 메신저 / ... | 전체 마일스톤 / 설계 완료 / 개발 완료 / ... |
| 검색 플레이스홀더      | 태스크 검색...                    | 일정 검색...                                |
| KPI 카드 소제목        | 전체 태스크                       | 전체 일정                                   |
| 새 등록 버튼           | + 새 태스크                       | + 새 일정                                   |
| 모달 타이틀            | 새 태스크 등록                    | 새 일정 등록                                |
| ID 형식                | T-001                             | S-001 (설정에서 변경 가능)                  |

---

### 4.6 타임라인 — 모드별 변화

**포트폴리오 모드 (현재 유지)**

```
간트 행 단위: 프로젝트 (6개)
막대: 각 프로젝트의 전체 기간
마커: 프로젝트별 주요 마일스톤
```

**단일 프로젝트 모드 (변경)**

```
2계층 구조로 확장:

간트 행 1계층: 마일스톤 (굵은 막대)
간트 행 2계층: 마일스톤 내 일정 (세부 막대, 접기/펼치기)

┌─────────────────────────────────────────────────────────────┐
│  Jan   Feb   Mar   Apr   May   Jun   Jul   Aug              │
├──────────────────────────────────────────────────────────── │
│▼ MS1: 설계 완료  ████                                        │
│   요구사항 분석  ███                                          │
│   설계 문서 작성    █                                        │
│▼ MS2: 개발 완료       ████████████████                       │
│   채팅 암호화              ████                              │
│   읽음 확인                   ███                           │
│   파일 첨부                      ████                       │
│▶ MS3: QA 완료                              ████████         │
└─────────────────────────────────────────────────────────────┘

▼ = 펼쳐진 상태 (일정 행 표시)
▶ = 접힌 상태 (마일스톤 행만 표시)
```

---

### 4.7 보고서 — 모드별 변화

**포트폴리오 모드**

```
탭: 프로젝트 현황 | 태스크 분석 | 팀 생산성 | 예산 현황
데이터 범위: 전체 프로젝트
```

**단일 프로젝트 모드**

```
탭: 일정 현황 | 마일스톤 분석 | 팀 생산성 | 예산 현황
데이터 범위: 현재 선택된 프로젝트만

변경 내용:
- "프로젝트 현황" → "일정 현황"
  - 프로젝트별 진행률 바 → 마일스톤별 진행률 바
  - "6개 프로젝트" → "4개 마일스톤"
- "태스크 분석" → "마일스톤 분석"
  - 프로젝트×태스크 테이블 → 마일스톤×일정 테이블
  - 마일스톤별 완료율 추가
- 팀 생산성 / 예산: 범위만 현재 프로젝트로 축소, 구조 동일
```

---

### 4.8 로그인 화면

**위치:** `/login` — 비인증 사용자 전용, 인증 시 대시보드(`/dashboard`)로 리다이렉트

**UI 구성:**

```
┌────────────────────────────────────────────┐
│                                            │
│         [NX] ProjectPlaner                 │
│         Project Management System         │
│                                            │
│  이메일                                     │
│  ┌──────────────────────────────────────┐  │
│  │ example@company.com                  │  │
│  └──────────────────────────────────────┘  │
│                                            │
│  비밀번호                                   │
│  ┌──────────────────────────────────────┐  │
│  │ ••••••••••                    [👁]   │  │
│  └──────────────────────────────────────┘  │
│                                            │
│  ☐ 로그인 상태 유지                         │
│                                            │
│  ┌──────────────────────────────────────┐  │
│  │            로그인                    │  │
│  └──────────────────────────────────────┘  │
│                                            │
│  비밀번호를 잊으셨나요?                      │
│                                            │
└────────────────────────────────────────────┘
```

**동작 및 상태:**

| 상태              | 동작                                                              |
| ----------------- | ----------------------------------------------------------------- |
| 로그인 성공       | JWT `access_token` + `refresh_token` 발급, 대시보드로 이동        |
| 이메일 미입력     | "이메일을 입력해주세요" 인라인 오류                               |
| 비밀번호 오류     | "이메일 또는 비밀번호를 확인해주세요" (보안상 구체적 원인 미노출) |
| 5회 연속 실패     | 계정 30분 잠금, "잠금 해제까지 N분 남았습니다" 표시               |
| 로그인 상태 유지  | `refresh_token`을 `HttpOnly Cookie`에 저장 (7일)                  |
| 세션 만료         | API 호출 401 수신 시 토큰 자동 갱신 시도 → 실패 시 로그인 화면 이동 |

**JWT 인증 플로우:**

```
클라이언트                               서버
    │                                     │
    │── POST /api/auth/login ────────────>│
    │   { email, password }               │
    │                                     │
    │<── 200 OK ─────────────────────────│
    │   { access_token (15분),            │
    │     refresh_token (7일 HttpOnly) }  │
    │                                     │
    │── API 요청 (Authorization: Bearer) >│
    │<── 401 Unauthorized ───────────────│  ← access_token 만료
    │                                     │
    │── POST /api/auth/refresh ──────────>│  ← 자동 갱신
    │   (refresh_token via Cookie)        │
    │<── 200 OK (새 access_token) ───────│
    │                                     │
    │── 원래 API 재요청 ─────────────────>│
```

**라우트 보호:**

```typescript
// 인증 필요 라우트
<Route element={<RequireAuth />}>
  <Route path="/dashboard" element={<Dashboard />} />
  <Route path="/projects" element={<Projects />} />
  {/* ... */}
</Route>

// 역할 제한 라우트
<Route element={<RequireRole roles={['ADMIN', 'PM']} />}>
  <Route path="/settings" element={<Settings />} />
  <Route path="/team" element={<TeamManagement />} />
</Route>
```

---

### 4.9 팀 관리 화면

**위치:** Manage › 팀 관리 — PM 이상 접근 가능 (MEMBER는 읽기 전용)

**UI 구성:**

```
┌─────────────────────────────────────────────────────────────┐
│  팀 관리                              [+ 팀원 초대]           │
│  이 시스템의 팀원을 관리합니다                                 │
├─────────────────────────────────────────────────────────────┤
│  [전체 12명] [ADMIN 1] [PM 3] [MEMBER 7] [VIEWER 1]         │
│  검색: [이름 또는 이메일 검색...                    ]         │
├─────────────────────────────────────────────────────────────┤
│  이름         이메일              역할     배정 프로젝트  액션  │
├─────────────────────────────────────────────────────────────┤
│  👤 신상민   shin@company.com    [PM   ▼]  2개        [···]  │
│  👤 이민정   lee@company.com     [MEMBER▼]  1개        [···]  │
│  👤 박서준   park@company.com    [MEMBER▼]  2개        [···]  │
│  👤 오현준   oh@company.com      [VIEWER▼]  —          [···]  │
│  ...                                                        │
└─────────────────────────────────────────────────────────────┘
```

**팀원 초대 모달:**

```
┌─────────────────────────────────────────┐
│  팀원 초대                          [×] │
├─────────────────────────────────────────┤
│  이메일 *                               │
│  [invite@company.com              ]     │
│                                         │
│  역할 *                                 │
│  [MEMBER                          ▼]    │
│                                         │
│  배정 프로젝트 (선택)                   │
│  [프로젝트 선택...                ▼]    │
│                                         │
│  초대 링크가 이메일로 발송됩니다.        │
│  유효기간: 24시간                        │
│                                         │
│         [취소]  [초대 발송]             │
└─────────────────────────────────────────┘
```

**액션 메뉴 (`[···]`) 항목:**

| 항목              | ADMIN | PM (타인에게) |
| ----------------- | :---: | :-----------: |
| 역할 변경         | ✅    | ✅ (ADMIN 제외) |
| 프로젝트 배정     | ✅    | ✅            |
| 계정 비활성화     | ✅    | ❌            |
| 팀에서 제거       | ✅    | ❌            |

**단일 프로젝트 모드 차이:**

단일 프로젝트 모드에서는 현재 선택된 프로젝트에 배정된 팀원만 표시됩니다.

```
팀 관리 (사내 메신저 시스템)          [+ 멤버 추가]

현재 프로젝트에 참여 중인 팀원만 표시됩니다.
[전체 5명] [PM 1] [MEMBER 4]
```

---

## 5. 데이터 구조 설계

### 5.1 모드 설정 저장 구조

```typescript
// 모드 설정 타입
interface SystemMode {
  mode: "portfolio" | "single"; // 현재 모드
  activeProjectId: number | null; // 단일 모드 시 선택된 프로젝트 ID
  activeProjectName: string | null;
}

// Zustand 전역 상태에 저장
const useModeStore = create<SystemMode>(() => ({
  mode: "portfolio",
  activeProjectId: null,
  activeProjectName: null,
}));

// localStorage 동기화 (새로고침 후에도 유지)
// key: 'nexus_mode_config'
```

### 5.2 포트폴리오 모드 데이터 구조 (현재 유지)

```typescript
interface Project {
  id: number;
  name: string;
  description: string;
  status: "active" | "review" | "critical" | "hold" | "done";
  priority: "critical" | "high" | "medium" | "low";
  progress: number; // 0~100
  startDate: string;
  dueDate: string;
  category: string; // ERP | 인프라 | 보안 | AI
  sprint: string;
  risk: "low" | "medium" | "high";
  pm: string;
  client: string;
  team: string[];
  budget: { used: number; total: number };
  tasks: { done: number; total: number };
}

interface Task {
  id: string; // T-001
  title: string;
  description: string;
  projectId: number; // ← 프로젝트 귀속
  status: TaskStatus;
  priority: Priority;
  tag: TaskTag;
  assigneeId: number; // ← Member.id 참조 (string 대신 FK)
  startDate: string;
  dueDate: string;
  progress: number;
  subTasks: SubTask[];
}
```

### 5.3 이슈 데이터 구조 (신규)

```typescript
// 이슈 (개발물량에서 발생하는 문제·요청·개선 사항)
interface Issue {
  id: number;
  projectId: number;
  taskId?: number;          // 연관 태스크 (없으면 프로젝트 레벨 이슈)
  taskTitle?: string;
  title: string;
  description: string;
  type: 'bug' | 'feature' | 'improvement' | 'question';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  priority: 'critical' | 'high' | 'medium' | 'low';
  reporter: string;
  assignee: string;
  dueDate: string;
  resolvedAt?: string;
  comments: IssueComment[];
}

// 이슈 조치 내역
interface IssueComment {
  id: number;
  issueId: number;
  author: string;
  content: string;
  actionType: 'comment' | 'status_change' | 'reassign';
  createdAt: string;
}
```

### 5.4 단일 프로젝트 모드 데이터 구조 (신규)

```typescript
// 마일스톤 (단일 모드의 핵심 그룹핑 단위)
interface Milestone {
  id: number;
  projectId: number; // 소속 프로젝트
  name: string; // 마일스톤명
  description: string;
  status: "done" | "active" | "upcoming" | "delayed";
  startDate: string;
  dueDate: string;
  progress: number; // 0~100 (하위 일정 완료율 자동 계산)
  color: string; // 간트차트 표시 색상
  order: number; // 정렬 순서
  team: string[]; // 참여 팀원
  schedules: Schedule[]; // 하위 일정 목록
}

// 일정 (단일 모드의 Task 대체)
interface Schedule {
  id: string; // S-001
  milestoneId: number; // ← 마일스톤 귀속 (프로젝트 대신)
  title: string;
  description: string;
  category: ScheduleCategory; // 개발 | 기획 | QA | 디자인 | 인프라 | 문서
  status: TaskStatus; // 동일 enum 재사용
  priority: Priority; // 동일 enum 재사용
  assigneeId: number; // ← Member.id 참조 (string 대신 FK)
  startDate: string;
  dueDate: string;
  progress: number;
  subSchedules: SubSchedule[];
}

type ScheduleCategory = "dev" | "plan" | "qa" | "design" | "infra" | "doc";

// 태스크 공수 필드 (개발물량 일정 관리용)
interface TaskWithEffort extends Schedule {
  estimatedHours?: number;   // 예상 공수 (시간)
  actualHours?: number;      // 실제 공수 (시간)
}
```

### 5.5 두 모드의 데이터 호환 전략

```
포트폴리오 모드 Task           단일 프로젝트 모드 Schedule
─────────────────────         ──────────────────────────
projectId: 3           ←→     milestoneId: 2
tag: 'feat'            ←→     category: 'dev'
T-001                  ←→     S-001 (설정에서 포맷 선택)

변환 규칙:
- 포트폴리오의 project → 단일의 milestone (N:1 매핑)
- tag(기능/버그 등) → category(개발/기획 등) (의미 확장)
- 나머지 필드(status, priority, assignee, dates) 동일

DB에서는 단일 tasks 테이블 사용:
tasks 테이블
  - project_id (포트폴리오 모드 사용)
  - milestone_id (단일 프로젝트 모드 사용, nullable)
  - category (단일 모드 카테고리, nullable)
모드에 따라 다른 필드 활용
```

### 5.6 JPA 엔티티 변경 (백엔드)

```java
@Entity
@Table(name = "tasks")
public class Task {

    // 기존 필드 유지
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id")
    private Project project;        // 포트폴리오 모드

    // 단일 프로젝트 모드 추가 필드
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "milestone_id", nullable = true)
    private Milestone milestone;    // 단일 프로젝트 모드 (nullable)

    @Enumerated(EnumType.STRING)
    @Column(nullable = true)
    private ScheduleCategory category; // 단일 모드 카테고리

    @Column(nullable = true, length = 20)
    private String scheduleId;      // S-001 형식 (단일 모드)

    // ... 기존 필드들 유지
}

@Entity
@Table(name = "milestones")
public class Milestone {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id")
    private Project project;

    private String name;
    private String description;

    @Enumerated(EnumType.STRING)
    private MilestoneStatus status; // DONE | ACTIVE | UPCOMING | DELAYED

    private LocalDate startDate;
    private LocalDate dueDate;
    private Integer order;
    private String color;

    @OneToMany(mappedBy = "milestone")
    private List<Task> schedules;   // 단일 모드에서 일정으로 활용
}
```

### 5.7 Member 엔티티

#### 프론트엔드 타입

```typescript
// 역할 타입
type MemberRole = 'ADMIN' | 'PM' | 'MEMBER' | 'VIEWER';

// 멤버 상태
type MemberStatus = 'active' | 'inactive' | 'invited';

interface Member {
  id: number;
  email: string;
  name: string;
  role: MemberRole;
  status: MemberStatus;
  avatarUrl?: string;         // 프로필 이미지 URL (없으면 이니셜 자동 생성)
  department?: string;        // 소속 부서
  position?: string;          // 직책
  phone?: string;
  createdAt: string;
  lastLoginAt?: string;
}

// 프로젝트-멤버 배정 (다대다 중간 테이블)
interface ProjectMember {
  projectId: number;
  memberId: number;
  role: MemberRole;           // 프로젝트 내 역할 (시스템 역할과 별도 가능)
  joinedAt: string;
}

// UI 표시용 경량 타입 (assignee 표시에 사용)
interface MemberSummary {
  id: number;
  name: string;
  avatarUrl?: string;
}
```

#### 백엔드 JPA 엔티티

```java
@Entity
@Table(name = "members")
public class Member {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String email;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String passwordHash;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private MemberRole role;            // ADMIN | PM | MEMBER | VIEWER

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private MemberStatus status;        // ACTIVE | INACTIVE | INVITED

    private String avatarUrl;
    private String department;
    private String position;
    private String phone;

    private LocalDateTime createdAt;
    private LocalDateTime lastLoginAt;

    // 초대 토큰 (24시간 유효)
    private String inviteToken;
    private LocalDateTime inviteExpiresAt;

    @OneToMany(mappedBy = "member")
    private List<ProjectMember> projectMembers;
}

@Entity
@Table(name = "project_members",
       uniqueConstraints = @UniqueConstraint(columnNames = {"project_id", "member_id"}))
public class ProjectMember {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "member_id", nullable = false)
    private Member member;

    @Enumerated(EnumType.STRING)
    private MemberRole role;

    private LocalDateTime joinedAt;
}
```

#### Task / Issue의 assignee 수정

기존 `assignee: string` → `assigneeId: Long` (Member FK)로 통일합니다.

```java
// Task 엔티티 변경
@ManyToOne(fetch = FetchType.LAZY)
@JoinColumn(name = "assignee_id", nullable = true)
private Member assignee;   // string → Member FK

// Issue 엔티티 변경
@ManyToOne(fetch = FetchType.LAZY)
@JoinColumn(name = "reporter_id", nullable = false)
private Member reporter;

@ManyToOne(fetch = FetchType.LAZY)
@JoinColumn(name = "assignee_id", nullable = true)
private Member assignee;
```

---

### 5.8 역할 및 권한 설계

#### Spring Security 역할 기반 접근 제어

```java
// 역할 Enum
public enum MemberRole {
    ADMIN, PM, MEMBER, VIEWER;

    public boolean hasAtLeast(MemberRole required) {
        return this.ordinal() <= required.ordinal();
        // 순서: ADMIN(0) < PM(1) < MEMBER(2) < VIEWER(3)
    }
}

// 컨트롤러 레이어 접근 제어 예시
@RestController
@RequestMapping("/api/projects")
public class ProjectController {

    // PM 이상만 생성 가능
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'PM')")
    public ResponseEntity<?> create(@RequestBody ProjectRequest req) { ... }

    // 전체 조회 가능
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'PM', 'MEMBER', 'VIEWER')")
    public ResponseEntity<?> list() { ... }

    // ADMIN만 삭제 가능
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> delete(@PathVariable Long id) { ... }
}
```

#### 프론트엔드 권한 훅

```typescript
// 현재 사용자 역할 조회 훅
function usePermission() {
  const { member } = useAuthStore();

  const can = (action: Action): boolean => {
    const roleLevel = { ADMIN: 0, PM: 1, MEMBER: 2, VIEWER: 3 };
    const required: Record<Action, number> = {
      'project:create':  1, // PM 이상
      'project:delete':  0, // ADMIN만
      'task:create':     2, // MEMBER 이상
      'task:editOthers': 1, // PM 이상
      'member:invite':   1, // PM 이상
      'member:delete':   0, // ADMIN만
      'settings:write':  1, // PM 이상
    };
    return roleLevel[member.role] <= required[action];
  };

  return { can, role: member.role };
}

// 사용 예시
function NewTaskButton() {
  const { can } = usePermission();
  if (!can('task:create')) return null;
  return <button>+ 새 태스크</button>;
}
```

#### 데이터 범위 필터링 (서비스 레이어)

```java
// MEMBER는 자신이 배정된 프로젝트만 조회
public List<Project> getProjects(Member currentMember) {
    if (currentMember.getRole() == MemberRole.ADMIN
     || currentMember.getRole() == MemberRole.PM) {
        return projectRepository.findAll();  // 전체 접근
    }
    // MEMBER / VIEWER: 배정된 프로젝트만
    return projectRepository.findByMember(currentMember.getId());
}
```

---

## 6. 모드 전환 메커니즘

### 6.1 전환 플로우

```
사용자: 설정 → 시스템 → 관리 모드 선택
  │
  ├── 포트폴리오 모드 선택
  │     → useModeStore.setMode('portfolio')
  │     → localStorage 저장
  │     → 사이드바 메뉴 재렌더링 (Projects 섹션)
  │     → 대시보드 KPI 컴포넌트 교체
  │     → 페이지 타이틀/브레드크럼 업데이트
  │     → 필터 드롭다운 옵션 교체 (프로젝트 목록)
  │
  └── 단일 프로젝트 모드 선택
        → 프로젝트 선택 드롭다운 활성화
        → 프로젝트 선택
        → useModeStore.setMode('single', projectId, projectName)
        → localStorage 저장
        → 사이드바 메뉴 재렌더링 (Schedule 섹션)
        → 대시보드 KPI 컴포넌트 교체
        → 로고 하단에 프로젝트명 표시
        → 필터 드롭다운 옵션 교체 (마일스톤 목록)
```

### 6.2 프론트엔드 구현 전략

```typescript
// 모드 스토어
const useModeStore = create<ModeState & ModeActions>()(
  persist(
    (set) => ({
      mode: "portfolio",
      activeProjectId: null,
      activeProjectName: null,
      setMode: (mode, projectId?, projectName?) =>
        set({
          mode,
          activeProjectId: projectId ?? null,
          activeProjectName: projectName ?? null,
        }),
    }),
    { name: "nexus_mode_config" }, // localStorage 키
  ),
);

// 모드별 메뉴 설정
const MENU_CONFIG = {
  portfolio: {
    sectionLabel: "Projects",
    items: [
      { key: "projects", label: "프로젝트", icon: FolderIcon },
      { key: "tasks", label: "태스크", icon: CheckIcon },
      { key: "sprint", label: "스프린트", icon: CalendarIcon },
    ],
  },
  single: {
    sectionLabel: "Schedule",
    items: [
      { key: "milestones", label: "마일스톤", icon: FlagIcon },
      { key: "schedules", label: "일정 관리", icon: CheckIcon },
      { key: "sprint", label: "스프린트", icon: CalendarIcon },
    ],
  },
};

// 모드별 용어 설정
const TERM_CONFIG = {
  portfolio: {
    unit: "프로젝트",
    task: "태스크",
    filter: "프로젝트",
    idPrefix: "T",
    newBtn: "+ 새 태스크",
    pageTitle: "태스크 관리",
  },
  single: {
    unit: "마일스톤",
    task: "일정",
    filter: "마일스톤",
    idPrefix: "S",
    newBtn: "+ 새 일정",
    pageTitle: "일정 관리",
  },
};

// 사용 예시
const { mode } = useModeStore();
const terms = TERM_CONFIG[mode];
// → terms.task = '태스크' 또는 '일정'
// → terms.filter = '프로젝트' 또는 '마일스톤'
```

### 6.3 포트폴리오 → 단일 모드 직접 진입

```typescript
// 프로젝트 카드에 "집중 관리" 버튼 추가
function ProjectCard({ project }: { project: Project }) {
  const { setMode } = useModeStore();

  const handleFocusMode = () => {
    setMode('single', project.id, project.name);
    navigate('/dashboard');  // 단일 모드 대시보드로 이동
  };

  return (
    <div className="project-card">
      {/* 기존 카드 내용 */}
      <button onClick={handleFocusMode}>
        🎯 집중 관리
      </button>
    </div>
  );
}
```

### 6.4 백엔드 API 모드 처리

```java
// 태스크/일정 조회 API - 모드에 따라 필터 기준 변경
@GetMapping("/api/tasks")
public ResponseEntity<?> getTasks(
    @RequestParam(required = false) Long projectId,    // 포트폴리오 모드
    @RequestParam(required = false) Long milestoneId,  // 단일 프로젝트 모드
    @RequestParam(required = false) String mode,       // "portfolio" | "single"
    Pageable pageable) {

    if ("single".equals(mode) && milestoneId != null) {
        return taskService.findByMilestone(milestoneId, pageable);
    }
    return taskService.findByProject(projectId, pageable);
}

// 대시보드 요약 API - 모드에 따라 집계 단위 변경
@GetMapping("/api/dashboard/summary")
public ResponseEntity<?> getSummary(
    @RequestParam String mode,
    @RequestParam(required = false) Long projectId) {

    if ("single".equals(mode)) {
        return dashboardService.getSingleProjectSummary(projectId);
    }
    return dashboardService.getPortfolioSummary();
}
```

---

## 7. 기술 스택

### 7.1 프론트엔드

| 기술             | 버전   | 용도                       |
| ---------------- | ------ | -------------------------- |
| React            | 18.x   | UI 프레임워크              |
| TypeScript       | 5.x    | 정적 타입                  |
| ES6+             | ES2022 | 최신 JS 문법               |
| Vite             | 5.x    | 번들러                     |
| react-router-dom | v6     | 클라이언트 라우팅          |
| Tailwind CSS     | v3     | 유틸리티 CSS               |
| shadcn/ui        | latest | 컴포넌트                   |
| Radix UI         | latest | 접근성 프리미티브          |
| Zustand          | latest | 전역 상태 (모드 설정 포함) |
| TanStack Query   | v5     | 서버 상태 캐싱             |
| TanStack Table   | v8     | 태스크/일정 테이블         |
| React Hook Form  | latest | 등록 폼                    |
| Zod              | latest | 스키마 유효성              |
| Recharts         | latest | 차트 시각화                |
| Frappe Gantt     | latest | 간트차트                   |
| date-fns         | latest | 날짜 처리                  |
| @dnd-kit         | latest | 칸반 드래그&드롭           |
| Framer Motion    | latest | 애니메이션                 |
| Lucide React     | latest | 아이콘                     |
| sonner           | latest | 토스트 알림                |

### 7.2 백엔드

| 기술              | 버전   | 용도                    |
| ----------------- | ------ | ----------------------- |
| Java              | 17 LTS | 메인 언어               |
| Spring Boot       | 3.x    | 애플리케이션 프레임워크 |
| Spring Web MVC    | 3.x    | REST API                |
| Spring Security   | 6.x    | 인증 · 인가             |
| Spring Data JPA   | 3.x    | Repository 추상화       |
| Hibernate         | 6.x    | ORM                     |
| QueryDSL          | 5.x    | 동적 쿼리               |
| Flyway            | latest | DB 마이그레이션         |
| JWT (jjwt)        | latest | 토큰 인증               |
| PostgreSQL        | 15.x   | 운영 DB                 |
| Redis             | 7.x    | 세션 캐시               |
| SpringDoc OpenAPI | latest | Swagger 문서화          |
| Gradle            | 8.x    | 빌드 도구               |
| JUnit 5           | latest | 테스트                  |

---

## 8. 구현 계획 (로드맵)

### 8.1 전체 일정

```
Phase 0  기반 작업        2주   ─────────────
Phase 1  모드 전환 코어    3주         ───────────────
Phase 2  단일 모드 화면    4주                ────────────────
Phase 3  고도화 및 연동    3주                        ────────────
Phase 4  테스트 및 배포    2주                                ────────
```

---

### Phase 0 — 기반 작업 (2주)

**목표:** 기존 it-pms-v4.html을 React + TypeScript 프로젝트로 전환하고 모드 전환 기반 구조를 세팅합니다.

#### 프론트엔드

| 작업              | 세부 내용                                           | 산출물               |
| ----------------- | --------------------------------------------------- | -------------------- |
| 프로젝트 초기화   | `pnpm create vite nexus-pm --template react-ts`     | 프로젝트 구조        |
| 패키지 설치       | Tailwind, shadcn/ui, Zustand, TanStack 등 전체 설치 | `package.json`       |
| 디자인 토큰 이관  | it-pms-v4.html CSS 변수 → `tailwind.config.ts`      | 테마 설정            |
| 라우터 설정       | react-router-dom v6 기반 라우트 구성                | `router/index.tsx`   |
| 레이아웃 컴포넌트 | Sidebar, Topbar, Layout 컴포넌트화                  | `components/layout/` |
| 모드 스토어       | Zustand 모드 전환 스토어 + localStorage 연동        | `store/modeStore.ts` |
| 타입 정의         | Project, Task, Milestone, Schedule 타입             | `types/*.types.ts`   |

#### 백엔드

| 작업                  | 세부 내용                                           | 산출물                       |
| --------------------- | --------------------------------------------------- | ---------------------------- |
| 프로젝트 초기화       | Spring Boot 3 + Gradle 세팅                         | `build.gradle`               |
| DB 설계               | ERD 확정, Flyway 마이그레이션 스크립트 작성         | `V1__init.sql`               |
| 기존 엔티티 구현      | Project, Task, Member, Sprint, Budget, Risk         | `domain/*.java`              |
| Milestone 엔티티 추가 | 단일 모드용 Milestone 엔티티 및 관계 설정           | `domain/Milestone.java`      |
| Task 엔티티 확장      | `milestone_id`, `category`, `schedule_id` 필드 추가 | `domain/Task.java`           |
| Member 엔티티 구현    | Member, ProjectMember 엔티티 + 역할(Role) Enum      | `domain/Member.java`         |
| 인증 API              | POST /api/auth/login, /refresh, /logout             | `auth/AuthController.java`   |
| 팀원 초대 API         | POST /api/members/invite, PUT /api/members/{id}/role | `member/MemberController.java` |
| 보안 설정             | JWT 필터, CORS, @PreAuthorize 역할 기반 접근 제어    | `config/SecurityConfig.java` |

---

### Phase 1 — 모드 전환 코어 구현 (3주)

**목표:** 설정에서 모드를 전환하면 사이드바·대시보드·필터가 자동으로 바뀌는 핵심 메커니즘을 완성합니다.

#### Week 1 — 사이드바 동적 메뉴

| 작업                       | 세부 내용                                |
| -------------------------- | ---------------------------------------- |
| 사이드바 컴포넌트 리팩토링 | MENU_CONFIG 기반 동적 렌더링             |
| 모드별 nav 항목 전환       | portfolio ↔ single 메뉴 즉시 교체        |
| 프로젝트명 표시            | 단일 모드 시 로고 하단에 현재 프로젝트명 |
| 프로젝트 변경 드롭다운     | 단일 모드 내에서 프로젝트 변경 UI        |

#### Week 2 — 대시보드 모드 분기

| 작업                       | 세부 내용                                           |
| -------------------------- | --------------------------------------------------- |
| 대시보드 KPI 컴포넌트 분리 | `PortfolioKPI`, `SingleProjectKPI` 분리             |
| 단일 모드 KPI              | 마일스톤 수, 이번 주 완료, 마감 임박, 내 담당       |
| 단일 모드 패널             | 마일스톤 현황 패널, 이번 주 일정 패널               |
| 프로젝트 배너              | 단일 모드 상단 프로젝트 정보 배너                   |
| API 연동                   | `GET /api/dashboard/summary?mode=single&projectId=` |

#### Week 3 — 설정 모드 전환 UI + 용어 치환

| 작업                      | 세부 내용                              |
| ------------------------- | -------------------------------------- |
| 설정 모드 전환 카드 UI    | 포트폴리오 / 단일 선택 카드            |
| 프로젝트 선택 드롭다운    | 단일 모드 전환 시 프로젝트 목록 연동   |
| 용어 치환 훅              | `useTerms()` 훅으로 모드별 텍스트 반환 |
| 페이지 타이틀/브레드크럼  | 모드에 따른 자동 텍스트 변경           |
| 포트폴리오→단일 직접 진입 | 프로젝트 카드 "집중 관리" 버튼         |

---

### Phase 2 — 단일 프로젝트 모드 화면 구현 (4주)

**목표:** 단일 프로젝트 모드 전용 신규 화면을 구현합니다.

#### Week 1 — 마일스톤 목록 페이지

| 작업                   | 세부 내용                           |
| ---------------------- | ----------------------------------- |
| 마일스톤 카드 컴포넌트 | 상태 배지, 진행률 바, 일정 미리보기 |
| 마일스톤 목록 페이지   | 상태 필터 탭, 카드 그리드           |
| 마일스톤 상세 인라인   | 카드 펼치기 시 일정 목록 표시       |
| 마일스톤 등록 모달     | 이름, 기간, 담당자, 색상 입력       |
| 마일스톤 편집          | 인라인 편집 또는 모달               |
| API 연동               | `GET/POST/PUT /api/milestones`      |

#### Week 2 — 일정 관리 페이지

| 작업                          | 세부 내용                                 |
| ----------------------------- | ----------------------------------------- |
| 프로젝트 필터 → 마일스톤 필터 | 드롭다운 데이터 소스 교체                 |
| 일정 ID 형식                  | S-001 형식 적용                           |
| 카테고리 태그                 | 개발/기획/QA/디자인/인프라/문서           |
| 일정 등록 모달                | 마일스톤 선택 필드 추가                   |
| 마일스톤 귀속 표시            | 테이블 행에 마일스톤명 표시               |
| API 연동                      | `GET /api/tasks?mode=single&milestoneId=` |

#### Week 3 — 타임라인 2계층 간트

| 작업                  | 세부 내용                                  |
| --------------------- | ------------------------------------------ |
| 마일스톤 굵은 막대 행 | 1계층 마일스톤 표시                        |
| 일정 세부 막대 행     | 2계층 일정 표시                            |
| 접기/펼치기 기능      | 마일스톤 클릭 시 하위 일정 토글            |
| 포트폴리오 모드 유지  | 프로젝트 단위 막대 유지                    |
| API 연동              | `GET /api/timeline?mode=single&projectId=` |

#### Week 4 — 보고서 및 스프린트 모드 적용

| 작업                    | 세부 내용                                 |
| ----------------------- | ----------------------------------------- |
| 보고서 탭 텍스트 변경   | "프로젝트 현황" → "일정 현황"             |
| 보고서 데이터 범위 필터 | 단일 모드: 현재 프로젝트만 집계           |
| 마일스톤 분석 탭        | 마일스톤×일정 테이블, 완료율              |
| 스프린트 범위 필터      | 단일 모드: 현재 프로젝트 스프린트만       |
| API 연동                | `GET /api/reports?mode=single&projectId=` |

#### Week 5 — 이슈 관리 화면 구현

| 작업 | 세부 내용 |
| ---- | --------- |
| 이슈 목록 테이블 | 상태·타입·우선순위 필터, 연관 태스크 링크 |
| 이슈 등록 모달 | 태스크 연결(선택), 타입·우선순위·담당자 입력 |
| 이슈 상세 + 코멘트 | 조치 이력 타임라인, 코멘트/상태변경/재배정 액션 |
| Task 공수 필드 | 일정 등록·편집 모달에 예상/실제 공수(h) 추가 |
| API 연동 | `GET/POST /api/projects/{id}/issues`, 코멘트 API |

---

### Phase 3 — 고도화 및 백엔드 연동 (3주)

**목표:** 실제 백엔드 API와 프론트엔드를 완전 연동하고 기능을 고도화합니다.

#### Week 1 — 백엔드 API 완성

| 작업                   | 세부 내용                                 |
| ---------------------- | ----------------------------------------- |
| 마일스톤 CRUD API      | `MilestoneController`, `MilestoneService` |
| 일정 API 모드 분기     | `mode` 파라미터 기반 쿼리 분기            |
| 대시보드 API 모드 분기 | 포트폴리오/단일 집계 로직 분리            |
| 타임라인 API           | 2계층 데이터 응답 구조                    |
| 보고서 API 범위 필터   | 프로젝트 범위 필터 추가                   |

#### Week 2 — 프론트엔드 API 연동

| 작업                      | 세부 내용                      |
| ------------------------- | ------------------------------ |
| axios 인스턴스 + 인터셉터 | JWT 자동 첨부, 토큰 갱신       |
| TanStack Query 훅         | 화면별 useQuery/useMutation 훅 |
| 로딩/에러 상태 처리       | Skeleton, 에러 메시지          |
| 낙관적 업데이트           | 상태 변경 즉시 UI 반영         |
| 인증 플로우               | 로그인, 토큰 갱신, 로그아웃    |

#### Week 3 — 실시간 및 UX 개선

| 작업                 | 세부 내용                      |
| -------------------- | ------------------------------ |
| WebSocket (STOMP)    | 태스크 상태 변경 실시간 알림   |
| 모드 전환 애니메이션 | Framer Motion 전환 효과        |
| 드래그&드롭 칸반     | dnd-kit 기반 실제 D&D 구현     |
| 검색 디바운싱        | 텍스트 검색 300ms 디바운스     |
| 에러 바운더리        | React Error Boundary 전역 적용 |

---

### Phase 4 — 테스트 및 배포 (2주)

#### Week 1 — 테스트

| 구분                   | 작업                                  |
| ---------------------- | ------------------------------------- |
| 프론트엔드 단위 테스트 | Vitest + RTL, 모드 스토어 / 유틸 함수 |
| 프론트엔드 통합 테스트 | 모드 전환 플로우 E2E                  |
| 백엔드 단위 테스트     | JUnit5 + Mockito, Service 레이어      |
| 백엔드 통합 테스트     | @SpringBootTest, API 엔드포인트       |
| 크로스 브라우저 테스트 | Chrome, Edge, Safari, Firefox         |

#### Week 2 — 배포

| 작업                 | 세부 내용                                |
| -------------------- | ---------------------------------------- |
| CI/CD 파이프라인     | GitHub Actions 자동 빌드/배포            |
| Docker 컨테이너화    | Dockerfile, docker-compose.yml           |
| Nginx 설정           | 프론트 정적 파일 서빙, API 리버스 프록시 |
| 환경변수 관리        | `.env.production` 분리                   |
| 운영 DB 마이그레이션 | Flyway 스크립트 적용                     |
| 배포 후 검증         | 스모크 테스트, 모드 전환 동작 확인       |

---

## 9. 재사용 전략

### 9.1 재사용 가능한 컴포넌트 (변경 최소)

| 컴포넌트           | 재사용률 | 변경 내용                          |
| ------------------ | -------- | ---------------------------------- |
| 태스크/일정 테이블 | 95%      | 필터 드롭다운 데이터 소스만 교체   |
| 칸반 보드          | 90%      | 데이터 소스만 변경                 |
| 번다운 차트        | 100%     | 변경 없음                          |
| 설정 페이지        | 85%      | 모드 전환 카드 UI 추가             |
| 공지사항           | 100%     | 변경 없음                          |
| 사이드바 레이아웃  | 70%      | 메뉴 항목 동적 렌더링으로 리팩토링 |
| 탑바               | 90%      | 모드 뱃지 추가                     |
| 상태 배지          | 100%     | 변경 없음                          |
| 우선순위 칩        | 100%     | 변경 없음                          |
| KPI 카드           | 60%      | 단일 모드용 카드 데이터 교체       |
| 보고서 탭 구조     | 80%      | 텍스트 교체, 데이터 범위 필터 추가 |
| 타임라인           | 50%      | 2계층 구조 신규 구현               |

### 9.2 신규 개발 항목

| 항목                         | 설명                             |
| ---------------------------- | -------------------------------- |
| 모드 스토어 (`modeStore.ts`) | Zustand 기반 모드 전환 전역 상태 |
| `useTerms()` 훅              | 모드별 용어 반환 훅              |
| `useModeFilter()` 훅         | 모드별 필터 옵션 반환 훅         |
| 마일스톤 목록 페이지         | 단일 모드 핵심 신규 화면         |
| 마일스톤 카드 컴포넌트       | 진행률·일정 미리보기 카드        |
| 마일스톤 등록/편집 모달      | 마일스톤 CRUD UI                 |
| 타임라인 2계층 렌더러        | 마일스톤 + 일정 계층 간트        |
| 단일 모드 대시보드 KPI       | 마일스톤 기준 KPI 집계           |
| 프로젝트 배너 컴포넌트       | 단일 모드 상단 프로젝트 정보     |
| Milestone 엔티티 및 API      | 백엔드 마일스톤 CRUD             |
| Task 공수 필드 (`estimated_hours`, `actual_hours`) | 개발물량별 일정 관리 |
| 이슈 목록·상세 화면          | 이슈 등록·조회·조치 UI           |
| Issue / IssueComment 엔티티  | 백엔드 이슈 CRUD + 코멘트 API    |

---

## 10. 용어 정의

### 10.1 모드별 핵심 용어 비교

| 용어              | 포트폴리오 모드 의미                     | 단일 프로젝트 모드 의미      |
| ----------------- | ---------------------------------------- | ---------------------------- |
| **포트폴리오**    | 관리 대상 전체 집합                      | 해당 없음                    |
| **프로젝트**      | 독립적인 업무 단위 (메신저, 클라우드 등) | 시스템이 관리하는 단일 대상  |
| **마일스톤**      | 프로젝트 내 주요 일정 이벤트 (장식적)    | 일정을 그룹화하는 핵심 단위  |
| **태스크 / 일정** | 프로젝트에 귀속된 업무                   | 마일스톤에 귀속된 업무       |
| **카테고리**      | 프로젝트 분류 (ERP, 보안, AI)            | 일정 유형 (개발, 기획, QA)   |
| **스프린트**      | 전체 프로젝트 공통 반복 주기             | 해당 프로젝트의 반복 주기    |
| **대시보드**      | 포트폴리오 전체 현황                     | 해당 프로젝트 집중 현황      |
| **타임라인**      | 프로젝트 단위 막대 간트차트              | 마일스톤+일정 2계층 간트차트 |
| **보고서**        | 전사 프로젝트 비교 분석                  | 해당 프로젝트 심층 분석      |

---

### 10.2 시스템 약어

| 약어     | 풀네임                        | 설명                                               |
| -------- | ----------------------------- | -------------------------------------------------- |
| **PP**   | ProjectPlaner                 | 시스템 전체 명칭                                   |
| **MPP**  | Multi Project Planer          | 포트폴리오 모드 명칭 — 복수 프로젝트 관리          |
| **SPP**  | Single Project Planer         | 단일 프로젝트 모드 명칭 — 단일 프로젝트 집중 관리  |
| **PM**   | Project Manager               | 프로젝트 관리자                                    |
| **PMS**  | Project Management System     | 프로젝트 관리 시스템                               |
| **KPI**  | Key Performance Indicator     | 핵심 성과 지표 — 대시보드 상단에 표시되는 요약 수치 |
| **IA**   | Information Architecture      | 정보 구조 — 화면·메뉴·데이터의 계층 설계           |
| **CRUD** | Create / Read / Update / Delete | 기본 데이터 조작 4가지 작업                       |

---

### 10.3 도메인 용어

| 용어                                    | 설명                                                                              |
| --------------------------------------- | --------------------------------------------------------------------------------- |
| **기본 마일스톤** (Default Milestone)   | 포트폴리오 모드에서 프로젝트 생성 시 자동 생성되는 마일스톤. `is_default = true`로 식별되며, Task의 milestone FK를 NOT NULL로 유지하기 위한 중간 귀속 단위 |
| **서브태스크** (SubTask)                | 태스크 하위에 속하는 세부 작업 단위                                               |
| **서브일정** (SubSchedule)              | 단일 프로젝트 모드에서 일정(Schedule) 하위에 속하는 세부 작업 단위                |
| **집중 관리** (Focus Mode Entry)        | 포트폴리오 모드의 프로젝트 카드에서 해당 프로젝트를 단일 프로젝트 모드로 바로 진입하는 기능 |
| **진행률** (Progress)                   | 해당 단위의 완료 백분율 (0 ~ 100%). 상위 단위의 진행률은 하위 항목 완료율로 자동 집계 |
| **리스크** (Risk)                       | 프로젝트·태스크의 위험도. `low` / `medium` / `high` 3단계                        |
| **번다운 차트** (Burndown Chart)        | 시간 흐름에 따른 잔여 작업량 감소를 시각화한 차트. 스프린트 진행 상황 추적에 사용 |
| **칸반 보드** (Kanban Board)            | 태스크·일정을 상태별 컬럼(대기 / 진행중 / 완료 등)으로 분류하여 시각화한 보드    |
| **간트차트** (Gantt Chart)              | 시간 축을 기준으로 작업 일정을 수평 막대로 표현한 차트. 단일 모드에서는 마일스톤·일정 2계층 구조로 표시 |

---

### 10.4 기술 용어

| 용어                                      | 설명                                                                        |
| ----------------------------------------- | --------------------------------------------------------------------------- |
| **Zustand**                               | React 경량 전역 상태 관리 라이브러리. 모드 전환 상태(`modeStore`)에 사용    |
| **TanStack Query**                        | 서버 상태 캐싱 및 비동기 데이터 fetching 라이브러리 (구 React Query)        |
| **TanStack Table**                        | 정렬·필터·페이지네이션을 지원하는 헤드리스 테이블 라이브러리                |
| **shadcn/ui**                             | Radix UI 기반 접근성 우선 컴포넌트 라이브러리. 소스를 직접 복사하는 방식    |
| **Frappe Gantt**                          | 경량 간트차트 라이브러리. 타임라인 페이지에 사용                            |
| **@dnd-kit**                              | 칸반 보드의 드래그 앤 드롭 기능 구현 라이브러리                             |
| **JWT** (JSON Web Token)                  | 사용자 인증에 사용하는 토큰 형식. jjwt 라이브러리로 발급·검증               |
| **JPA** (Java Persistence API)            | 자바 ORM 표준. Spring Data JPA + Hibernate 조합으로 사용                    |
| **QueryDSL**                              | 타입 안전 동적 쿼리 생성 라이브러리. 복잡한 필터링 쿼리에 활용              |
| **Flyway**                                | DB 스키마 버전 관리 및 마이그레이션 도구. SQL 스크립트를 버전 순으로 실행   |
| **STOMP** (Simple Text Oriented Messaging Protocol) | WebSocket 위에서 동작하는 메시징 프로토콜. 실시간 태스크 상태 알림에 사용 |
| **낙관적 업데이트** (Optimistic Update)   | 서버 응답을 기다리지 않고 UI를 먼저 갱신하여 반응성을 높이는 UX 패턴        |
| **리소스 기반 라우팅**                    | REST API URL이 리소스 계층 구조를 직접 표현하는 설계 방식 (예: `/api/projects/{id}/milestones`) |
| **헤드리스 컴포넌트** (Headless Component) | 로직과 상태만 제공하고 UI 렌더링은 사용처에 위임하는 컴포넌트 패턴          |

---

_본 문서는 NEXUS PMS Admin v4.0 기반 옵션 B (모드 전환 방식) 구현을 위한 기획·설계·구현 계획서입니다._
_개발 진행에 따라 내용이 업데이트될 수 있습니다._
_© 2025 NEXUS PMS. All rights reserved._

---

## 11. 설계 수정사항

> 기존 설계(5장, 6장)의 구조적 문제를 검토 후 수정한 내용입니다.
> 기존 내용은 유지하고, 아래 수정안을 우선 적용합니다.

---

### 11.1 [수정] DB 스키마 재설계

#### 문제점 (기존 5.4 / 5.5)

기존 설계에서 `tasks` 테이블은 `project_id`와 `milestone_id`를 모두 가지며, `milestone_id`는 nullable입니다.

```
tasks
  - project_id      (포트폴리오 모드)
  - milestone_id    (단일 모드, nullable)  ← 문제
  - schedule_id     (단일 모드, nullable)  ← 문제
```

**문제 1.** `milestone_id`가 nullable이면 해당 레코드가 어느 모드에서 생성된 것인지 DB만 보고 판단할 수 없습니다. 데이터 정합성 보장이 불가능하며 쿼리 분기가 복잡해집니다.

**문제 2.** 모드가 전환되어도 기존 데이터의 소속 기준이 달라지지 않으므로, 모드별 집계 로직에서 오류가 발생할 수 있습니다.

#### 수정 방향

Milestone을 항상 존재하는 1st-class 엔티티로 올리고, Task는 항상 Milestone에 귀속시킵니다.
포트폴리오 모드에서는 Project 생성 시 **기본 Milestone이 자동 생성**됩니다.

```
[수정 전]
Project (1) ──→ (N) Task          (포트폴리오 모드)
Milestone (1) ──→ (N) Task        (단일 모드, nullable FK)

[수정 후]
Project (1) ──→ (N) Milestone
Milestone (1) ──→ (N) Task        (항상 NOT NULL)
```

포트폴리오 모드에서 Task는 Project 하위에 자동 생성된 기본 Milestone을 통해 귀속됩니다.
두 모드 모두 동일한 계층 구조를 사용하므로 nullable FK가 사라지고 데이터 일관성이 유지됩니다.

#### 수정된 JPA 엔티티

```java
@Entity
@Table(name = "milestones")
public class Milestone {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    private String name;
    private String description;

    @Enumerated(EnumType.STRING)
    private MilestoneStatus status; // DONE | ACTIVE | UPCOMING | DELAYED

    private LocalDate startDate;
    private LocalDate dueDate;
    private Integer order;
    private String color;

    // 포트폴리오 모드에서 Project 생성 시 자동 생성되는 기본 Milestone 여부
    @Column(nullable = false, columnDefinition = "boolean default false")
    private boolean isDefault;

    @OneToMany(mappedBy = "milestone", cascade = CascadeType.ALL)
    private List<Task> tasks;
}

@Entity
@Table(name = "tasks")
public class Task {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // milestone을 통해 project에 접근 (직접 project_id FK 제거)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "milestone_id", nullable = false)  // NOT NULL
    private Milestone milestone;

    private String title;
    private String description;

    @Enumerated(EnumType.STRING)
    private TaskStatus status;

    @Enumerated(EnumType.STRING)
    private Priority priority;

    // 단일 모드 카테고리 (포트폴리오 모드에서는 null 허용)
    @Enumerated(EnumType.STRING)
    @Column(nullable = true)
    private ScheduleCategory category;

    private String assignee;
    private LocalDate startDate;
    private LocalDate dueDate;
    private Integer progress;

    @OneToMany(mappedBy = "task", cascade = CascadeType.ALL)
    private List<SubTask> subTasks;

    // 편의 메서드: Task가 속한 Project 접근
    public Project getProject() {
        return this.milestone.getProject();
    }
}
```

#### 수정된 Flyway 마이그레이션

```sql
-- V2__refactor_task_milestone_relation.sql

-- tasks 테이블에서 직접 project_id FK 제거
ALTER TABLE tasks DROP CONSTRAINT fk_tasks_project;
ALTER TABLE tasks DROP COLUMN project_id;

-- milestone_id NOT NULL 제약 추가
-- (기존 nullable 레코드는 마이그레이션 전 기본 Milestone으로 귀속 처리 필요)
UPDATE tasks SET milestone_id = (
    SELECT m.id FROM milestones m
    WHERE m.project_id = tasks.legacy_project_id
      AND m.is_default = true
    LIMIT 1
) WHERE milestone_id IS NULL;

ALTER TABLE tasks ALTER COLUMN milestone_id SET NOT NULL;

-- milestones 테이블에 is_default 컬럼 추가
ALTER TABLE milestones ADD COLUMN is_default BOOLEAN NOT NULL DEFAULT false;

-- 기존 프로젝트에 기본 Milestone 자동 생성
INSERT INTO milestones (project_id, name, is_default, status, created_at)
SELECT id, '기본 마일스톤', true, 'ACTIVE', NOW()
FROM projects
WHERE id NOT IN (SELECT DISTINCT project_id FROM milestones WHERE is_default = true);
```

#### 포트폴리오 모드 Project 생성 시 기본 Milestone 자동 생성

```java
@Service
@Transactional
public class ProjectService {

    public Project createProject(ProjectCreateRequest request) {
        Project project = projectRepository.save(request.toEntity());

        // 포트폴리오 모드: Project 생성 시 기본 Milestone 자동 생성
        Milestone defaultMilestone = Milestone.builder()
            .project(project)
            .name("기본 마일스톤")
            .isDefault(true)
            .status(MilestoneStatus.ACTIVE)
            .build();
        milestoneRepository.save(defaultMilestone);

        return project;
    }
}
```

---

### 11.2 [수정] API 설계 개선

#### 문제점 (기존 6.4)

기존 API 설계는 `mode` 파라미터를 백엔드에 전달합니다.

```java
// 기존
GET /api/tasks?mode=single&milestoneId=2
GET /api/tasks?mode=portfolio&projectId=3
GET /api/dashboard/summary?mode=single&projectId=1
GET /api/timeline?mode=single&projectId=1
GET /api/reports?mode=single&projectId=1
```

**문제 1.** `mode`는 UI 레이어의 관심사입니다. 백엔드는 "어떤 모드냐"가 아니라 "무엇을 기준으로 조회하느냐"만 알면 됩니다. 백엔드가 UI 상태를 알게 되면 프론트엔드-백엔드 결합도가 높아집니다.

**문제 2.** `mode=single&milestoneId=2`처럼 파라미터가 중복됩니다. `milestoneId`를 주면 이미 단일 모드임을 알 수 있으므로 `mode` 파라미터는 불필요합니다.

**문제 3.** 모드가 추가될 경우 API 전체에 분기 조건이 늘어나는 확장성 문제가 생깁니다.

#### 수정 방향

리소스 기반 라우팅으로 전환합니다. 백엔드는 리소스 계층만 표현하고, 모드 판단은 프론트엔드가 담당합니다.

```
[수정 전]                                      [수정 후]
GET /api/tasks?mode=single&milestoneId=2  →  GET /api/milestones/{milestoneId}/tasks
GET /api/tasks?mode=portfolio&projectId=3 →  GET /api/projects/{projectId}/tasks
GET /api/dashboard/summary?mode=single    →  GET /api/projects/{projectId}/summary
GET /api/timeline?mode=single&projectId= →  GET /api/projects/{projectId}/timeline
GET /api/reports?mode=single&projectId=  →  GET /api/projects/{projectId}/reports
```

#### 수정된 백엔드 API

```java
// 태스크/일정 조회 — 마일스톤 기준 (단일 모드에서 사용)
@GetMapping("/api/milestones/{milestoneId}/tasks")
public ResponseEntity<Page<TaskResponse>> getTasksByMilestone(
    @PathVariable Long milestoneId,
    Pageable pageable) {
    return taskService.findByMilestone(milestoneId, pageable);
}

// 태스크 조회 — 프로젝트 기준 (포트폴리오 모드에서 사용)
@GetMapping("/api/projects/{projectId}/tasks")
public ResponseEntity<Page<TaskResponse>> getTasksByProject(
    @PathVariable Long projectId,
    Pageable pageable) {
    return taskService.findByProject(projectId, pageable);
}

// 마일스톤 목록 — 프로젝트 기준
@GetMapping("/api/projects/{projectId}/milestones")
public ResponseEntity<List<MilestoneResponse>> getMilestones(
    @PathVariable Long projectId) {
    return milestoneService.findByProject(projectId);
}

// 대시보드 요약 — 프로젝트 기준 (단일/포트폴리오 공통)
// 프론트엔드가 projectId 유무로 호출을 분기
@GetMapping("/api/projects/{projectId}/summary")
public ResponseEntity<ProjectSummaryResponse> getProjectSummary(
    @PathVariable Long projectId) {
    return dashboardService.getProjectSummary(projectId);
}

@GetMapping("/api/portfolio/summary")
public ResponseEntity<PortfolioSummaryResponse> getPortfolioSummary() {
    return dashboardService.getPortfolioSummary();
}

// 타임라인
@GetMapping("/api/projects/{projectId}/timeline")
public ResponseEntity<TimelineResponse> getTimeline(
    @PathVariable Long projectId) {
    return timelineService.getProjectTimeline(projectId);  // 마일스톤+일정 2계층 반환
}

// 보고서
@GetMapping("/api/projects/{projectId}/reports")
public ResponseEntity<ReportResponse> getProjectReport(
    @PathVariable Long projectId) {
    return reportService.getProjectReport(projectId);
}
```

#### 수정된 프론트엔드 API 호출

```typescript
// 모드에 따라 프론트엔드가 호출 엔드포인트를 분기
// 백엔드는 mode 파라미터를 받지 않음

const { mode, activeProjectId } = useModeStore();

// 태스크 목록 조회 훅
function useTasks(milestoneId?: number) {
  return useQuery({
    queryKey: mode === 'single'
      ? ['tasks', 'milestone', milestoneId]
      : ['tasks', 'project', activeProjectId],
    queryFn: () =>
      mode === 'single' && milestoneId
        ? api.get(`/milestones/${milestoneId}/tasks`)
        : api.get(`/projects/${activeProjectId}/tasks`),
  });
}

// 대시보드 요약 조회 훅
function useDashboardSummary() {
  return useQuery({
    queryKey: mode === 'single'
      ? ['summary', 'project', activeProjectId]
      : ['summary', 'portfolio'],
    queryFn: () =>
      mode === 'single'
        ? api.get(`/projects/${activeProjectId}/summary`)
        : api.get('/portfolio/summary'),
  });
}
```

#### 수정 전/후 비교 요약

| 항목 | 수정 전 | 수정 후 |
| ---- | ------- | ------- |
| mode 파라미터 위치 | 백엔드 API 파라미터 | 프론트엔드 호출 분기 |
| 엔드포인트 구조 | 단일 엔드포인트 + mode 분기 | 리소스별 독립 엔드포인트 |
| 백엔드 관심사 | 모드 + 리소스 | 리소스만 |
| 확장성 | 모드 추가 시 모든 API 수정 필요 | 엔드포인트 추가만으로 대응 가능 |
| 테스트 용이성 | mode 조합 경우의 수 테스트 필요 | 각 엔드포인트 독립 테스트 가능 |

---

_본 문서는 NEXUS PMS Admin v4.0 기반 옵션 B (모드 전환 방식) 구현을 위한 기획·설계·구현 계획서입니다._
_개발 진행에 따라 내용이 업데이트될 수 있습니다._
_© 2025 NEXUS PMS. All rights reserved._
