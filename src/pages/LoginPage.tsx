import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { LogIn } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

const schema = z.object({
  email:    z.string().email("올바른 이메일 형식을 입력하세요"),
  password: z.string().min(4, "비밀번호는 4자 이상이어야 합니다"),
});

type FormValues = z.infer<typeof schema>;

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  async function onSubmit(data: FormValues) {
    setServerError(null);
    try {
      await login(data);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "로그인에 실패했습니다.");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-sm">
        {/* 로고 영역 */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-violet-600 rounded-xl mb-4">
            <LogIn size={22} className="text-white" />
          </div>
          <h1 className="text-xl font-bold text-gray-900">ProjectPlaner</h1>
          <p className="text-sm text-gray-500 mt-1">계정에 로그인하세요</p>
        </div>

        {/* 폼 */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4"
        >
          {serverError && (
            <div className="px-3 py-2.5 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
              {serverError}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              이메일
            </label>
            <input
              type="email"
              placeholder="이메일을 입력하세요"
              {...register("email")}
              className={cn(
                "w-full px-3.5 py-2.5 rounded-lg border text-sm text-gray-900 placeholder-gray-400",
                "focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition",
                errors.email ? "border-red-400" : "border-gray-300",
              )}
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              비밀번호
            </label>
            <input
              type="password"
              placeholder="비밀번호를 입력하세요"
              {...register("password")}
              className={cn(
                "w-full px-3.5 py-2.5 rounded-lg border text-sm text-gray-900 placeholder-gray-400",
                "focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition",
                errors.password ? "border-red-400" : "border-gray-300",
              )}
            />
            {errors.password && (
              <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 bg-violet-600 text-white text-sm font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isSubmitting ? "로그인 중..." : "로그인"}
          </button>
        </form>

        {/* 목업 안내 */}
        <div className="mt-4 p-3 bg-gray-100 rounded-lg text-xs text-gray-500 space-y-1">
          <p className="font-medium text-gray-600">테스트 계정</p>
          <p>admin@nexus.com / admin1234 (ADMIN)</p>
          <p>pm@nexus.com / pm1234 (PM)</p>
          <p>member@nexus.com / member1234 (MEMBER)</p>
        </div>
      </div>
    </div>
  );
}
