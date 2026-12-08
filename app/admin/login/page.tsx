"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { isAdminUser } from "@/lib/auth";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError("Vui lòng nhập đầy đủ email và mật khẩu quản trị.");
      return;
    }

    if (!isSupabaseConfigured()) {
      setError("Chưa cấu hình biến môi trường Supabase trong file .env.local.");
      return;
    }

    setError("");
    setIsLoading(true);

    try {
      const supabase = createClient();
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (authError) {
        if (
          authError.message.toLowerCase().includes("invalid login credentials")
        ) {
          setError("Email hoặc mật khẩu không chính xác. Vui lòng kiểm tra lại.");
        } else if (
          authError.message.toLowerCase().includes("email not confirmed")
        ) {
          setError(
            "Tài khoản chưa được xác nhận email. Vui lòng xác nhận trong Supabase Dashboard."
          );
        } else {
          setError(`Không thể đăng nhập: ${authError.message}`);
        }
        return;
      }

      if (!isAdminUser(data.user)) {
        await supabase.auth.signOut();
        setError("Tài khoản này không có quyền quản trị.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Lỗi kết nối mạng. Vui lòng thử lại.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center px-4 py-8">
      <div className="w-full max-w-md mx-auto">
        <Link
          href="/"
          className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#0D47A1] mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay về trang chủ</span>
        </Link>

        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-8 shadow-card">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-11 h-11 rounded-2xl bg-[#0D47A1] text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-[#F58220] bg-orange-50 px-2 py-0.5 rounded-md">
                Khu vực Quản trị
              </span>
              <h1 className="text-xl font-extrabold text-slate-900 mt-0.5">
                Đăng nhập Admin
              </h1>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mb-5">
            Đăng nhập bằng tài khoản Supabase Auth để duyệt tin tuyển dụng, ghim VIP và quản lý ứng viên sinh viên Đà Nẵng.
          </p>

          {error && (
            <div
              role="alert"
              className="mb-4 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs sm:text-sm font-semibold text-red-700"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5"
              >
                Email quản trị
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@svdanang.vn"
                  className="w-full min-h-[48px] pl-10 pr-4 py-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white focus:border-[#0D47A1] outline-none text-sm transition-colors"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5"
              >
                Mật khẩu
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full min-h-[48px] pl-10 pr-12 py-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white focus:border-[#0D47A1] outline-none text-sm transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                  className="w-11 h-11 min-w-[44px] min-h-[44px] absolute right-1 top-1/2 -translate-y-1/2 rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-700"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full min-h-[50px] inline-flex items-center justify-center gap-2 bg-[#0D47A1] hover:bg-[#0A3A82] disabled:opacity-70 active:scale-[0.99] text-white font-bold text-sm sm:text-base py-3.5 px-6 rounded-2xl transition-all cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>{isLoading ? "Đang đăng nhập..." : "Đăng nhập quản trị"}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
