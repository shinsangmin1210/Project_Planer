/**
 * 앱의 현재 모드 상태를 전역으로 관리하는 Zustand 스토어
 *
 * - portfolio: 여러 프로젝트를 관리하는 포트폴리오 모드
 * - single: 특정 프로젝트 내부를 관리하는 단일 프로젝트 모드
 *
 * persist 미들웨어로 localStorage(nexus_mode_config)에 저장되어
 * 새로고침 후에도 마지막 모드가 유지된다.
 *
 * 연관 파일:
 * - constants/menuConfig.ts: mode 값으로 사이드바 메뉴 구성 결정
 * - constants/termConfig.ts: mode 값으로 UI 용어 결정
 */
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type SystemMode = "portfolio" | "single";

interface ModeState {
  mode: SystemMode;
  activeProjectId: number | null;   // 단일 모드 진입 시 선택된 프로젝트 ID
  activeProjectName: string | null; // 단일 모드 진입 시 선택된 프로젝트 이름
}

interface ModeActions {
  // 모드 전환 — 단일 모드 진입 시 projectId, projectName 함께 전달
  setMode: (mode: SystemMode, projectId?: number, projectName?: string) => void;
  // 포트폴리오 모드로 초기화
  resetMode: () => void;
}

export const useModeStore = create<ModeState & ModeActions>()(
  persist(
    (set) => ({
      mode: "portfolio",
      activeProjectId: null,
      activeProjectName: null,

      setMode: (mode, projectId, projectName) =>
        set({
          mode,
          activeProjectId: projectId ?? null,
          activeProjectName: projectName ?? null,
        }),

      resetMode: () =>
        set({
          mode: "portfolio",
          activeProjectId: null,
          activeProjectName: null,
        }),
    }),
    {
      name: "nexus_mode_config", // localStorage 키
    },
  ),
);
