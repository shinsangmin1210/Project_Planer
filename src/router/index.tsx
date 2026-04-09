import { createBrowserRouter, Navigate } from "react-router-dom";
import Layout from "@/components/layout/Layout";
import PlaceholderPage from "@/pages/PlaceholderPage";
import DashboardPage from "@/pages/DashboardPage";
import SettingsPage from "@/pages/SettingsPage";
import ProjectsPage from "@/pages/ProjectsPage";
import TasksPage from "@/pages/TasksPage";
import MilestonesPage from "@/pages/MilestonesPage";
import SchedulesPage from "@/pages/SchedulesPage";
import IssuesPage from "@/pages/IssuesPage";
import TimelinePage from "@/pages/TimelinePage";
import ReportsPage from "@/pages/ReportsPage";
import SprintPage from "@/pages/SprintPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: "dashboard",     element: <DashboardPage /> },
      { path: "settings",      element: <SettingsPage /> },
      { path: "projects",      element: <ProjectsPage /> },
      { path: "tasks",         element: <TasksPage /> },
      { path: "milestones",    element: <MilestonesPage /> },
      { path: "schedules",     element: <SchedulesPage /> },
      { path: "issues",        element: <IssuesPage /> },
      { path: "timeline",      element: <TimelinePage /> },
      { path: "reports",       element: <ReportsPage /> },
      { path: "sprint",        element: <SprintPage /> },
      // Phase 3에서 구현 예정
      { path: "announcements", element: <PlaceholderPage /> },
      { path: "team",          element: <PlaceholderPage /> },
    ],
  },
]);
