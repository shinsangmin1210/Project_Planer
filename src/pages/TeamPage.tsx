import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Search, Trash2, ChevronDown } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useModeStore } from "@/store/modeStore";
import { useAuthStore } from "@/store/authStore";
import {
  useMembers, useProjectMembers,
  useInviteMember, useUpdateMemberRole, useDeleteMember,
  useAddProjectMember, useRemoveProjectMember, useUpdateProjectMemberRole,
} from "@/hooks/queries/useMembers";
import type { Member, ProjectMember, SystemRole, ProjectRole } from "@/types/member.types";
import { cn } from "@/lib/utils";

// ── 역할 배지 색상 ──────────────────────────────
const SYSTEM_ROLE_COLOR: Record<SystemRole, string> = {
  ADMIN:  "bg-red-100 text-red-700",
  PM:     "bg-violet-100 text-violet-700",
  MEMBER: "bg-blue-100 text-blue-700",
};

const PROJECT_ROLE_COLOR: Record<ProjectRole, string> = {
  PM:        "bg-violet-100 text-violet-700",
  DEVELOPER: "bg-blue-100 text-blue-700",
  QA:        "bg-amber-100 text-amber-700",
  DESIGNER:  "bg-pink-100 text-pink-700",
};

// ── 초대 폼 스키마 ───────────────────────────────
const inviteSchema = z.object({
  name:  z.string().min(1, "이름을 입력하세요"),
  email: z.string().email("올바른 이메일을 입력하세요"),
  role:  z.enum(["ADMIN", "PM", "MEMBER"] as const),
});
type InviteForm = z.infer<typeof inviteSchema>;

// ── 프로젝트 팀원 추가 폼 스키마 ────────────────
const addMemberSchema = z.object({
  memberId: z.string().min(1, "팀원을 선택하세요"),
  role:     z.enum(["PM", "DEVELOPER", "QA", "DESIGNER"] as const),
});
type AddMemberForm = z.infer<typeof addMemberSchema>;

// ── 모달 컴포넌트 ────────────────────────────────
function Modal({ open, onClose, title, children }: {
  open: boolean; onClose: () => void; title: string; children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
        <h2 className="text-base font-semibold text-gray-900 mb-4">{title}</h2>
        {children}
        <button
          type="button"
          onClick={onClose}
          className="mt-3 w-full py-2 text-sm text-gray-500 hover:text-gray-700"
        >
          취소
        </button>
      </div>
    </div>
  );
}

// ── 온라인 상태 점 ───────────────────────────────
function OnlineDot({ online }: { online: boolean }) {
  return (
    <span className={cn(
      "inline-block w-2 h-2 rounded-full shrink-0",
      online ? "bg-green-500" : "bg-gray-300",
    )} />
  );
}

// ── 아바타 이니셜 ────────────────────────────────
function Avatar({ name }: { name: string }) {
  return (
    <div className="w-8 h-8 rounded-full bg-violet-100 text-violet-700 text-xs font-semibold flex items-center justify-center shrink-0">
      {name.slice(0, 1)}
    </div>
  );
}

// ── 포트폴리오 모드: 전체 팀원 테이블 ────────────
function PortfolioMemberTable({
  members,
  currentRole,
  onRoleChange,
  onDelete,
}: {
  members: Member[];
  currentRole: SystemRole | undefined;
  onRoleChange: (id: number, role: SystemRole) => void;
  onDelete: (m: Member) => void;
}) {
  const isAdmin = currentRole === "ADMIN";

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-100 bg-gray-50 text-xs text-gray-500">
            <th className="px-4 py-3 text-left font-medium">이름</th>
            <th className="px-4 py-3 text-left font-medium">이메일</th>
            <th className="px-4 py-3 text-left font-medium">시스템 역할</th>
            <th className="px-4 py-3 text-left font-medium">참여 프로젝트</th>
            <th className="px-4 py-3 text-left font-medium">상태</th>
            {isAdmin && <th className="px-4 py-3" />}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {members.map((m) => (
            <tr key={m.id} className="hover:bg-gray-50 transition-colors">
              <td className="px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <Avatar name={m.name} />
                  <span className="font-medium text-gray-900">{m.name}</span>
                </div>
              </td>
              <td className="px-4 py-3 text-gray-500">{m.email}</td>
              <td className="px-4 py-3">
                {isAdmin ? (
                  <div className="relative">
                    <select
                      value={m.role}
                      onChange={(e) => onRoleChange(m.id, e.target.value as SystemRole)}
                      className="appearance-none text-xs font-medium pr-6 pl-2 py-1 rounded-full border-0 focus:ring-2 focus:ring-violet-500 cursor-pointer"
                      style={{ background: "transparent" }}
                    >
                      {(["ADMIN", "PM", "MEMBER"] as SystemRole[]).map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                    <ChevronDown size={12} className="absolute right-1 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  </div>
                ) : (
                  <span className={cn("px-2 py-0.5 rounded-full text-xs font-medium", SYSTEM_ROLE_COLOR[m.role])}>
                    {m.role}
                  </span>
                )}
              </td>
              <td className="px-4 py-3 text-gray-500">{m.projectCount ?? 0}개</td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-1.5">
                  <OnlineDot online={m.isOnline} />
                  <span className="text-xs text-gray-500">{m.isOnline ? "온라인" : "오프라인"}</span>
                </div>
              </td>
              {isAdmin && (
                <td className="px-4 py-3">
                  <button
                    onClick={() => onDelete(m)}
                    className="text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ── 단일 모드: 프로젝트 팀원 테이블 ──────────────
function ProjectMemberTable({
  members,
  currentRole,
  onRoleChange,
  onRemove,
}: {
  members: ProjectMember[];
  currentRole: SystemRole | undefined;
  onRoleChange: (id: number, role: ProjectRole) => void;
  onRemove: (m: ProjectMember) => void;
}) {
  const canEdit = currentRole === "ADMIN" || currentRole === "PM";

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-100 bg-gray-50 text-xs text-gray-500">
            <th className="px-4 py-3 text-left font-medium">이름</th>
            <th className="px-4 py-3 text-left font-medium">프로젝트 역할</th>
            <th className="px-4 py-3 text-left font-medium">참여일</th>
            {canEdit && <th className="px-4 py-3" />}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {members.map((m) => (
            <tr key={m.id} className="hover:bg-gray-50 transition-colors">
              <td className="px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <Avatar name={m.name} />
                  <span className="font-medium text-gray-900">{m.name}</span>
                </div>
              </td>
              <td className="px-4 py-3">
                {canEdit ? (
                  <div className="relative">
                    <select
                      value={m.role}
                      onChange={(e) => onRoleChange(m.id, e.target.value as ProjectRole)}
                      className="appearance-none text-xs font-medium pr-6 pl-2 py-1 rounded-full border-0 focus:ring-2 focus:ring-violet-500 cursor-pointer"
                      style={{ background: "transparent" }}
                    >
                      {(["PM", "DEVELOPER", "QA", "DESIGNER"] as ProjectRole[]).map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                    <ChevronDown size={12} className="absolute right-1 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  </div>
                ) : (
                  <span className={cn("px-2 py-0.5 rounded-full text-xs font-medium", PROJECT_ROLE_COLOR[m.role])}>
                    {m.role}
                  </span>
                )}
              </td>
              <td className="px-4 py-3 text-gray-500">{m.joinedAt}</td>
              {canEdit && (
                <td className="px-4 py-3">
                  <button
                    onClick={() => onRemove(m)}
                    className="text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ── 메인 페이지 ──────────────────────────────────
export default function TeamPage() {
  const { mode, activeProjectId } = useModeStore();
  const currentUser = useAuthStore((s) => s.user);
  const currentRole = currentUser?.role;

  const { data: allMembers = [], isLoading: loadingAll } = useMembers();
  const { data: projectMembers = [], isLoading: loadingProject } = useProjectMembers(
    mode === "single" ? activeProjectId : null,
  );

  const inviteMember       = useInviteMember();
  const updateRole         = useUpdateMemberRole();
  const deleteMember       = useDeleteMember();
  const addProjectMember   = useAddProjectMember();
  const removeProjectMember = useRemoveProjectMember();
  const updateProjRole     = useUpdateProjectMemberRole();

  const [search, setSearch] = useState("");
  const [inviteOpen, setInviteOpen]   = useState(false);
  const [addOpen, setAddOpen]         = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Member | null>(null);
  const [removeTarget, setRemoveTarget] = useState<ProjectMember | null>(null);

  const inviteForm = useForm<InviteForm>({
    resolver: zodResolver(inviteSchema),
    defaultValues: { role: "MEMBER" },
  });

  const addForm = useForm<AddMemberForm>({
    resolver: zodResolver(addMemberSchema),
    defaultValues: { role: "DEVELOPER" },
  });

  const isPortfolio = mode === "portfolio";
  const isAdmin = currentRole === "ADMIN";
  const canEdit = isAdmin || currentRole === "PM";

  const filteredMembers = allMembers.filter(
    (m) => m.name.includes(search) || m.email?.includes(search),
  );

  async function handleInvite(data: InviteForm) {
    await inviteMember.mutateAsync(data);
    inviteForm.reset();
    setInviteOpen(false);
  }

  async function handleAddProjectMember(data: AddMemberForm) {
    if (!activeProjectId) return;
    await addProjectMember.mutateAsync({
      projectId: activeProjectId,
      memberId: Number(data.memberId),
      role: data.role,
    });
    addForm.reset();
    setAddOpen(false);
  }

  const isLoading = isPortfolio ? loadingAll : loadingProject;
  const memberCount = isPortfolio ? filteredMembers.length : projectMembers.length;

  return (
    <div>
      <PageHeader
        title="팀 관리"
        subtitle={isPortfolio ? "시스템 전체 팀원을 관리합니다" : "프로젝트 팀원을 관리합니다"}
        action={
          canEdit ? (
            <button
              onClick={() => (isPortfolio ? setInviteOpen(true) : setAddOpen(true))}
              className="flex items-center gap-1.5 px-3 py-2 text-sm text-white bg-violet-600 rounded-lg hover:bg-violet-700"
            >
              <Plus size={14} />
              {isPortfolio ? "팀원 초대" : "팀원 추가"}
            </button>
          ) : null
        }
      />

      {/* 검색 (포트폴리오 모드만) */}
      {isPortfolio && (
        <div className="relative max-w-xs mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="이름 또는 이메일 검색"
            className="w-full pl-8 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
        </div>
      )}

      <p className="text-xs text-gray-400 mb-3">총 {memberCount}명</p>

      {isLoading ? (
        <div className="flex items-center justify-center h-40 text-sm text-gray-400">불러오는 중...</div>
      ) : isPortfolio ? (
        <PortfolioMemberTable
          members={filteredMembers}
          currentRole={currentRole}
          onRoleChange={(id, role) => updateRole.mutate({ id, role })}
          onDelete={setDeleteTarget}
        />
      ) : (
        <ProjectMemberTable
          members={projectMembers}
          currentRole={currentRole}
          onRoleChange={(memberId, role) => {
            if (!activeProjectId) return;
            updateProjRole.mutate({ projectId: activeProjectId, memberId, role });
          }}
          onRemove={setRemoveTarget}
        />
      )}

      {/* 팀원 초대 모달 (포트폴리오) */}
      <Modal open={inviteOpen} onClose={() => setInviteOpen(false)} title="팀원 초대">
        <form onSubmit={inviteForm.handleSubmit(handleInvite)} className="space-y-3">
          {(["name", "email"] as const).map((field) => (
            <div key={field}>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {field === "name" ? "이름" : "이메일"}
              </label>
              <input
                type={field === "email" ? "email" : "text"}
                {...inviteForm.register(field)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
              {inviteForm.formState.errors[field] && (
                <p className="text-xs text-red-500 mt-1">
                  {inviteForm.formState.errors[field]?.message}
                </p>
              )}
            </div>
          ))}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">역할</label>
            <select
              {...inviteForm.register("role")}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
            >
              <option value="MEMBER">MEMBER</option>
              <option value="PM">PM</option>
              {isAdmin && <option value="ADMIN">ADMIN</option>}
            </select>
          </div>
          <button
            type="submit"
            disabled={inviteMember.isPending}
            className="w-full py-2.5 bg-violet-600 text-white text-sm font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50"
          >
            초대하기
          </button>
        </form>
      </Modal>

      {/* 프로젝트 팀원 추가 모달 (단일 모드) */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="팀원 추가">
        <form onSubmit={addForm.handleSubmit(handleAddProjectMember)} className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">팀원 선택</label>
            <select
              {...addForm.register("memberId")}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
            >
              <option value="">팀원을 선택하세요</option>
              {allMembers
                .filter((m) => !projectMembers.some((pm) => pm.id === m.id))
                .map((m) => (
                  <option key={m.id} value={m.id}>{m.name} ({m.email})</option>
                ))}
            </select>
            {addForm.formState.errors.memberId && (
              <p className="text-xs text-red-500 mt-1">{addForm.formState.errors.memberId.message}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">프로젝트 역할</label>
            <select
              {...addForm.register("role")}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
            >
              <option value="DEVELOPER">DEVELOPER</option>
              <option value="PM">PM</option>
              <option value="QA">QA</option>
              <option value="DESIGNER">DESIGNER</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={addProjectMember.isPending}
            className="w-full py-2.5 bg-violet-600 text-white text-sm font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50"
          >
            추가하기
          </button>
        </form>
      </Modal>

      {/* 시스템 팀원 삭제 확인 */}
      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}
        title="팀원 삭제"
        description={`"${deleteTarget?.name}"을(를) 시스템에서 삭제하시겠습니까?`}
        onConfirm={async () => {
          if (deleteTarget) await deleteMember.mutateAsync(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />

      {/* 프로젝트 팀원 제거 확인 */}
      <ConfirmDialog
        open={!!removeTarget}
        onOpenChange={(open) => { if (!open) setRemoveTarget(null); }}
        title="팀원 제거"
        description={`"${removeTarget?.name}"을(를) 프로젝트에서 제거하시겠습니까?`}
        onConfirm={async () => {
          if (removeTarget && activeProjectId) {
            await removeProjectMember.mutateAsync({ projectId: activeProjectId, memberId: removeTarget.id });
          }
          setRemoveTarget(null);
        }}
      />
    </div>
  );
}
