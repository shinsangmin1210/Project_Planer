export interface Announcement {
  id: number;
  projectId?: number;   // null이면 전사 공지
  title: string;
  content: string;
  author: string;
  isPinned: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface AnnouncementCreateRequest {
  title: string;
  content: string;
  isPinned: boolean;
  projectId?: number;
}

let nextId = 100;

const MOCK_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 1,
    title: "2026년 2분기 개발 프로세스 변경 안내",
    content: "2분기부터 스프린트 주기를 2주에서 1주로 변경합니다. 자세한 내용은 팀 미팅에서 공유됩니다.",
    author: "신상민",
    isPinned: true,
    createdAt: "2026-04-01T09:00:00Z",
  },
  {
    id: 2,
    projectId: 1,
    title: "[사내 메신저] QA 일정 변경 안내",
    content: "QA 마일스톤 시작일이 4/15에서 4/20으로 변경되었습니다. 일정 조정 바랍니다.",
    author: "이민정",
    isPinned: false,
    createdAt: "2026-04-05T11:00:00Z",
  },
  {
    id: 3,
    title: "서버 점검 안내 (4월 12일 새벽 2시~4시)",
    content: "정기 서버 점검으로 인해 4월 12일 새벽 2시부터 4시까지 시스템이 중단됩니다.",
    author: "신상민",
    isPinned: true,
    createdAt: "2026-04-08T16:00:00Z",
  },
];

export async function getAnnouncements(projectId?: number): Promise<Announcement[]> {
  if (projectId !== undefined) {
    // 전사 공지 + 해당 프로젝트 공지
    return MOCK_ANNOUNCEMENTS.filter(
      (a) => a.projectId === undefined || a.projectId === projectId,
    );
  }
  return MOCK_ANNOUNCEMENTS;
}

export async function createAnnouncement(
  data: AnnouncementCreateRequest,
  author: string,
): Promise<Announcement> {
  const announcement: Announcement = {
    id: nextId++,
    ...data,
    author,
    createdAt: new Date().toISOString(),
  };
  MOCK_ANNOUNCEMENTS.unshift(announcement);
  return announcement;
}

export async function updateAnnouncement(
  id: number,
  data: Partial<AnnouncementCreateRequest>,
): Promise<void> {
  const a = MOCK_ANNOUNCEMENTS.find((x) => x.id === id);
  if (a) Object.assign(a, data, { updatedAt: new Date().toISOString() });
}

export async function deleteAnnouncement(id: number): Promise<void> {
  const idx = MOCK_ANNOUNCEMENTS.findIndex((x) => x.id === id);
  if (idx !== -1) MOCK_ANNOUNCEMENTS.splice(idx, 1);
}
