/**
 * 모드별 UI 용어 설정 타입
 *
 * 포트폴리오 모드와 단일 프로젝트 모드는 같은 개념을 다른 용어로 표현한다.
 * 컴포넌트에서 TERM_CONFIG[mode].task 형태로 꺼내 쓰면
 * 모드 분기 없이 동일한 컴포넌트를 재사용할 수 있다.
 */
export type TermConfig = {
  unit: string;       // 최상위 단위 (포트폴리오: "프로젝트" / 단일: "마일스톤")
  task: string;       // 업무 단위 (포트폴리오: "태스크" / 단일: "일정")
  filter: string;     // 필터 드롭다운 레이블
  idPrefix: string;   // 태스크 ID 접두사 (포트폴리오: "T" / 단일: "S")
  newBtn: string;     // 새 항목 생성 버튼 텍스트
  pageTitle: string;  // 페이지 상단 타이틀
  breadcrumb: string; // 브레드크럼 루트 텍스트
};

/**
 * 모드별 용어 매핑 설정
 * - portfolio: NEXUS PMS — 전사 프로젝트 포트폴리오 관리
 * - single: NEXUS SPM — 단일 프로젝트 일정/마일스톤 관리
 */
export const TERM_CONFIG: Record<"portfolio" | "single", TermConfig> = {
  portfolio: {
    unit: "프로젝트",
    task: "태스크",
    filter: "프로젝트",
    idPrefix: "T",
    newBtn: "+ 새 태스크",
    pageTitle: "태스크 관리",
    breadcrumb: "NEXUS PMS",
  },
  single: {
    unit: "마일스톤",
    task: "일정",
    filter: "마일스톤",
    idPrefix: "S",
    newBtn: "+ 새 일정",
    pageTitle: "일정 관리",
    breadcrumb: "NEXUS SPM",
  },
};
