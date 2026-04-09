import {
  LayoutDashboard,
  Bell,
  Folder,
  CheckSquare,
  LayoutList,
  Flag,
  Calendar,
  BarChart2,
  GitBranch,
  Users,
  Settings,
  AlertCircle,
} from "lucide-react";

/**
 * 사이드바 메뉴 섹션 타입
 * - sectionLabel: 섹션 그룹명 (예: "Main", "Projects")
 * - items: 해당 섹션에 속한 메뉴 항목 목록
 */
export type MenuSection = {
  sectionLabel: string;
  items: {
    key: string;           // 메뉴 식별자 (active 상태 판별에 사용)
    label: string;         // 사이드바에 표시되는 텍스트
    icon: React.ElementType;
    path: string;          // 라우팅 경로
  }[];
};

/**
 * 모드별 사이드바 메뉴 설정
 * - portfolio: 여러 프로젝트를 관리하는 포트폴리오 모드 메뉴
 * - single: 단일 프로젝트 내부를 관리하는 단일 프로젝트 모드 메뉴
 *
 * 메뉴 추가·변경·순서 조정은 이 파일에서만 수행한다.
 * 컴포넌트는 MENU_CONFIG[mode]를 그대로 렌더링하므로 분기 로직이 없다.
 */
export const MENU_CONFIG: Record<"portfolio" | "single", MenuSection[]> = {
  portfolio: [
    {
      sectionLabel: "Main",
      items: [
        {
          key: "dashboard",
          label: "대시보드",
          icon: LayoutDashboard,
          path: "/dashboard",
        },
        {
          key: "announcements",
          label: "공지사항",
          icon: Bell,
          path: "/announcements",
        },
      ],
    },
    {
      sectionLabel: "Projects",
      items: [
        { key: "projects", label: "프로젝트", icon: Folder, path: "/projects" },
        { key: "tasks", label: "태스크", icon: CheckSquare, path: "/tasks" },
        { key: "sprint", label: "스프린트", icon: LayoutList, path: "/sprint" },
        { key: "issues", label: "이슈", icon: AlertCircle, path: "/issues" },
      ],
    },
    {
      sectionLabel: "Insight",
      items: [
        { key: "reports", label: "보고서", icon: BarChart2, path: "/reports" },
        {
          key: "timeline",
          label: "타임라인",
          icon: GitBranch,
          path: "/timeline",
        },
      ],
    },
    {
      sectionLabel: "Manage",
      items: [
        { key: "team", label: "팀 관리", icon: Users, path: "/team" },
        { key: "settings", label: "설정", icon: Settings, path: "/settings" },
      ],
    },
  ],

  single: [
    {
      sectionLabel: "Main",
      items: [
        {
          key: "dashboard",
          label: "대시보드",
          icon: LayoutDashboard,
          path: "/dashboard",
        },
        {
          key: "announcements",
          label: "공지사항",
          icon: Bell,
          path: "/announcements",
        },
      ],
    },
    {
      sectionLabel: "Schedule", // 'Projects' → 'Schedule'
      items: [
        {
          key: "milestones",
          label: "마일스톤",
          icon: Flag,
          path: "/milestones",
        },
        {
          key: "schedules",
          label: "일정 관리",
          icon: Calendar,
          path: "/schedules",
        },
        { key: "sprint", label: "스프린트", icon: LayoutList, path: "/sprint" },
        { key: "issues", label: "이슈", icon: AlertCircle, path: "/issues" },
      ],
    },
    {
      sectionLabel: "Insight",
      items: [
        { key: "reports", label: "보고서", icon: BarChart2, path: "/reports" },
        {
          key: "timeline",
          label: "타임라인",
          icon: GitBranch,
          path: "/timeline",
        },
      ],
    },
    {
      sectionLabel: "Manage",
      items: [
        { key: "team", label: "팀 관리", icon: Users, path: "/team" },
        { key: "settings", label: "설정", icon: Settings, path: "/settings" },
      ],
    },
  ],
};
