# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # Start dev server (Vite HMR)
npm run build     # Type-check + production build (tsc -b && vite build)
npm run lint      # ESLint
npm run preview   # Preview production build locally
```

No test runner is configured.

## Architecture

**Stack**: React 19 + TypeScript + Vite, Tailwind CSS v4, TanStack Query v5, Zustand v5, React Router v7, `@dnd-kit` for drag-and-drop, `frappe-gantt` for Gantt charts, Recharts for graphs, `react-hook-form` + Zod for forms, Sonner for toasts.

**Path alias**: `@/` maps to `src/`.

**Dual-mode system** — the central architectural concept of this app. The app operates in two modes:
- `portfolio`: manages multiple projects across the organization (NEXUS PMS)
- `single`: manages the internals of one selected project (NEXUS SPM)

Mode is persisted to `localStorage` under the key `nexus_mode_config` via `useModeStore` (`src/store/modeStore.ts`). The active mode drives two things:
1. **Sidebar menu** — `MENU_CONFIG[mode]` in `src/constants/menuConfig.ts` is the single source of truth for sidebar navigation. To add/reorder menu items, edit only this file.
2. **UI terminology** — `TERM_CONFIG[mode]` in `src/constants/termConfig.ts` maps mode-aware labels (e.g. "태스크" vs "일정", "T-prefix" vs "S-prefix"). Use the `useTerms()` hook (`src/hooks/useTerms.ts`) in components to get the current mode's terms without branching on mode directly.

**Theme**: light/dark toggled via `useThemeStore` (`src/store/themeStore.ts`), persisted as `nexus_theme_config`. The `ThemeProvider` in `App.tsx` applies/removes the `dark` class on `<html>`.

**Data layer**: All API functions live in `src/api/` and currently return **mock data** (no real backend). TanStack Query hooks wrap them in `src/hooks/queries/`. Global `QueryClient` is configured in `App.tsx` with `staleTime: 30s` and `retry: 1`.

**Layout**: `Layout.tsx` composes `<Sidebar>` + `<Topbar>` + `<Outlet>`. All routes are children of the root `/` layout route (see `src/router/index.tsx`).

**`/announcements` and `/team` routes** are `PlaceholderPage` stubs — Phase 3 features not yet implemented.

**Utility**: `cn()` in `src/lib/utils.ts` is the standard class merging helper (`clsx` + `tailwind-merge`). Use it for all conditional className construction.
