"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Feather, Mail, Lock, User, BookOpen, CheckCircle2, AlertCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ThemeSwitcher } from "@/components/layout/ThemeSwitcher";

function translateAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("invalid login credentials")) {
    return "อีเมลหรือรหัสผ่านไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง";
  }
  if (lower.includes("email not confirmed")) {
    return "กรุณายืนยันอีเมลในกล่องจดหมายของคุณก่อนเข้าสู่ระบบ";
  }
  if (lower.includes("user already registered")) {
    return "อีเมลนี้ถูกใช้งานแล้ว ลองสลับไปแท็บเข้าสู่ระบบได้เลย";
  }
  if (lower.includes("password should be at least")) {
    return "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร";
  }
  if (lower.includes("provider is not enabled")) {
    return "ยังไม่ได้เปิดใช้งาน Google Login ในโปรเจกต์ Supabase (เปิดได้ที่ Authentication > Providers > Google)";
  }
  return message;
}

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/novels";
  const callbackError = searchParams.get("error");

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(
    callbackError ? "การเข้าสู่ระบบไม่สำเร็จ กรุณาลองใหม่อีกครั้ง" : null
  );
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const supabase = createClient();
    if (!supabase) {
      setErrorMsg("ยังไม่ได้ตั้งค่า NEXT_PUBLIC_SUPABASE_URL ในไฟล์ .env.local");
      return;
    }

    setLoading(true);
    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) {
          setErrorMsg(translateAuthError(error.message));
          return;
        }
        router.push(nextPath.startsWith("/") ? nextPath : "/novels");
        router.refresh();
      } else {
        const origin = window.location.origin;
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${origin}/api/v1/auth/callback?next=${encodeURIComponent(nextPath)}`,
            data: {
              full_name: displayName.trim() || email.trim().split("@")[0],
            },
          },
        });
        if (error) {
          setErrorMsg(translateAuthError(error.message));
          return;
        }
        if (data.session) {
          router.push(nextPath.startsWith("/") ? nextPath : "/novels");
          router.refresh();
        } else {
          setSuccessMsg(
            "สมัครสมาชิกสำเร็จ! กรุณาเช็กอีเมลของคุณเพื่อกดลิงก์ยืนยันก่อนเข้าสู่ระบบ"
          );
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);

    const supabase = createClient();
    if (!supabase) {
      setErrorMsg("ยังไม่ได้ตั้งค่า NEXT_PUBLIC_SUPABASE_URL ในไฟล์ .env.local");
      return;
    }

    setLoading(true);
    try {
      const origin = window.location.origin;
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${origin}/api/v1/auth/callback?next=${encodeURIComponent(nextPath)}`,
        },
      });
      if (error) {
        setErrorMsg(translateAuthError(error.message));
        setLoading(false);
      }
    } catch {
      setErrorMsg("ไม่สามารถเชื่อมต่อ Google Login ได้ในขณะนี้");
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto grid w-full max-w-[980px] items-center gap-10 lg:grid-cols-[0.95fr_1.05fr]">
      {/* Left: Warm Cartoon Welcome */}
      <div className="space-y-5">
        <Link href="/" className="inline-flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-[14px] border-2 border-[var(--ink)] bg-[var(--primary)] shadow-[3px_3px_0_var(--shadow-hard)]">
            <Feather className="h-5 w-5 text-[var(--primary-ink)]" />
          </span>
          <span>
            <span className="font-display block text-2xl font-bold leading-none">
              PlotSky
            </span>
            <span className="block text-xs font-medium text-[var(--ink-muted)]">
              สตูดิโอวางแผนและแต่งนิยาย
            </span>
          </span>
        </Link>

        <h1 className="font-display text-3xl font-bold leading-snug md:text-4xl">
          กลับมาเขียนเรื่องราวของคุณต่อให้จบเรื่อง
        </h1>
        <p className="text-sm leading-relaxed text-[var(--ink-muted)] md:text-base">
          เข้าสู่ระบบเพื่อซิงก์โครงเรื่อง ตัวละคร ปมปริศนา และต้นฉบับนิยายของคุณข้ามคอมพิวเตอร์และมือถืออัตโนมัติ
        </p>

        <div className="rounded-2xl border-2 border-[var(--ink)] bg-[var(--sticky-bg)] p-4 text-xs shadow-[4px_4px_0_var(--sticky-border)]">
          <strong className="mb-1 block text-sm">ยังไม่แน่ใจ? ลองเล่นก่อนได้</strong>
          <p className="mb-3 leading-relaxed">
            คุณสามารถเปิดดูนิยายตัวอย่าง &quot;ใต้ฟ้าสีครามกับนายคู่กัด&quot; เพื่อทดลองแผนผังความสัมพันธ์และหน้าเขียนพร้อมคลังคำนักเขียนได้ทันทีโดยไม่ต้องสมัคร
          </p>
          <Link
            href="/novels/sample-sky/dashboard"
            className="cartoon-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs"
          >
            <BookOpen className="h-3.5 w-3.5" />
            เปิดดูนิยายตัวอย่างก่อน
          </Link>
        </div>
      </div>

      {/* Right: Auth Card */}
      <div className="cartoon-card p-6 md:p-8">
        {/* Mode Tabs */}
        <div className="mb-6 grid grid-cols-2 gap-1.5 rounded-2xl border-2 border-[var(--ink)] bg-[var(--bg-tint)] p-1.5 text-sm font-bold">
          <button
            type="button"
            onClick={() => {
              setMode("signin");
              setErrorMsg(null);
              setSuccessMsg(null);
            }}
            className={`rounded-xl py-2 transition ${
              mode === "signin"
                ? "border-2 border-[var(--ink)] bg-[var(--primary)] text-[var(--primary-ink)] shadow-[2px_2px_0_var(--ink)]"
                : "hover:bg-[var(--bg-surface)]/60"
            }`}
          >
            เข้าสู่ระบบ
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setErrorMsg(null);
              setSuccessMsg(null);
            }}
            className={`rounded-xl py-2 transition ${
              mode === "signup"
                ? "border-2 border-[var(--ink)] bg-[var(--primary)] text-[var(--primary-ink)] shadow-[2px_2px_0_var(--ink)]"
                : "hover:bg-[var(--bg-surface)]/60"
            }`}
          >
            สมัครสมาชิกใหม่
          </button>
        </div>

        {/* Google OAuth Button */}
        <button
          type="button"
          disabled={loading}
          onClick={handleGoogleLogin}
          className="cartoon-btn-secondary mb-5 flex w-full items-center justify-center gap-2.5 py-3 text-sm disabled:opacity-60"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3c-1.08.72-2.45 1.15-4.05 1.15-3.12 0-5.77-2.11-6.72-4.96H1.29v3.09A12 12 0 0 0 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.28V6.63H1.29A12 12 0 0 0 0 12c0 1.94.46 3.77 1.29 5.37l3.99-3.09Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.63l3.99 3.09C6.23 6.88 8.88 4.77 12 4.77Z"
            />
          </svg>
          ดำเนินการต่อด้วย Google
        </button>

        <div className="mb-5 flex items-center gap-3 text-xs font-semibold text-[var(--ink-muted)]">
          <span className="h-[1.5px] flex-1 bg-[var(--bg-tint)]" />
          <span>หรือใช้อีเมลของคุณ</span>
          <span className="h-[1.5px] flex-1 bg-[var(--bg-tint)]" />
        </div>

        {/* Status Messages */}
        {errorMsg && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2 rounded-xl border-2 border-[var(--ink)] bg-[var(--coral-bg)] p-3 text-xs font-semibold text-[var(--coral-ink)]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
        {successMsg && (
          <div
            role="status"
            className="mb-4 flex items-start gap-2 rounded-xl border-2 border-[var(--ink)] bg-[var(--mint-bg)] p-3 text-xs font-semibold text-[var(--mint-ink)]"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Email & Password Form */}
        <form onSubmit={handleEmailAuth} className="space-y-4">
          {mode === "signup" && (
            <div>
              <label htmlFor="displayName" className="mb-1 block text-xs font-bold">
                นามปากกา / ชื่อที่แสดง
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[var(--ink-muted)]" />
                <input
                  id="displayName"
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="เช่น น้องมินต์ / MintWrite"
                  className="w-full rounded-xl border-2 border-[var(--ink)] bg-[var(--bg-canvas)] py-2.5 pl-10 pr-3.5 text-sm outline-none focus:border-[var(--primary)]"
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="email" className="mb-1 block text-xs font-bold">
              อีเมล
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[var(--ink-muted)]" />
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="writer@example.com"
                className="w-full rounded-xl border-2 border-[var(--ink)] bg-[var(--bg-canvas)] py-2.5 pl-10 pr-3.5 text-sm outline-none focus:border-[var(--primary)]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="mb-1 block text-xs font-bold">
              รหัสผ่าน
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[var(--ink-muted)]" />
              <input
                id="password"
                type="password"
                required
                minLength={6}
                autoComplete={mode === "signin" ? "current-password" : "new-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="อย่างน้อย 6 ตัวอักษร"
                className="w-full rounded-xl border-2 border-[var(--ink)] bg-[var(--bg-canvas)] py-2.5 pl-10 pr-3.5 text-sm outline-none focus:border-[var(--primary)]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="cartoon-btn-primary w-full py-3 text-sm disabled:opacity-60"
          >
            {loading
              ? "กำลังดำเนินการ..."
              : mode === "signin"
                ? "เข้าสู่ระบบ"
                : "สร้างบัญชีนักเขียนฟรี"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-end px-6 py-4">
        <ThemeSwitcher />
      </header>
      <main className="flex flex-1 items-center justify-center px-5 pb-14 pt-4">
        <Suspense
          fallback={
            <div className="cartoon-card px-8 py-6 text-sm font-bold">
              กำลังโหลดหน้าเข้าสู่ระบบ...
            </div>
          }
        >
          <LoginFormContent />
        </Suspense>
      </main>
    </div>
  );
}
