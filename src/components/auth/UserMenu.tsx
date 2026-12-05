"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, User } from "lucide-react";

interface MeData {
  id: string;
  email: string;
  displayName: string;
  plan: "free" | "pro" | "lifetime";
}

export function UserMenu({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const [user, setUser] = useState<MeData | null>(null);
  const [checked, setChecked] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/v1/me")
      .then(async (res) => {
        if (!res.ok) return null;
        const json = await res.json();
        return json.data as MeData;
      })
      .then((data) => {
        if (active) {
          setUser(data);
          setChecked(true);
        }
      })
      .catch(() => {
        if (active) setChecked(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      await fetch("/api/v1/auth/logout", { method: "POST" });
      setUser(null);
      router.push("/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  if (!checked) {
    return (
      <div className="h-9 w-24 animate-pulse rounded-xl bg-[var(--bg-tint)]" />
    );
  }

  if (!user) {
    return (
      <Link
        href="/login"
        className="cartoon-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs"
      >
        เข้าสู่ระบบ
      </Link>
    );
  }

  if (compact) {
    return (
      <div className="flex items-center justify-between gap-2 rounded-2xl border-2 border-[var(--ink)] bg-[var(--bg-canvas)] p-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-[var(--ink)] bg-[var(--bg-tint)]">
            <User className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <div className="truncate text-xs font-bold">{user.displayName}</div>
            <span className="inline-block rounded-full border border-[var(--ink)] bg-[var(--sticky-bg)] px-2 text-[10px] font-bold uppercase">
              {user.plan}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          disabled={signingOut}
          title="ออกจากระบบ"
          aria-label="ออกจากระบบ"
          className="rounded-lg border border-[var(--ink)]/40 p-1.5 hover:bg-[var(--coral-bg)] hover:text-[var(--coral-ink)]"
        >
          <LogOut className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-2.5">
      <Link
        href="/novels"
        className="inline-flex items-center gap-2 rounded-xl border-2 border-[var(--ink)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-bold hover:bg-[var(--bg-tint)]"
      >
        <User className="h-3.5 w-3.5" />
        <span className="max-w-[120px] truncate">{user.displayName}</span>
        <span className="rounded-full border border-[var(--ink)] bg-[var(--sticky-bg)] px-1.5 text-[10px] uppercase">
          {user.plan}
        </span>
      </Link>
      <button
        type="button"
        onClick={handleLogout}
        disabled={signingOut}
        className="cartoon-btn-secondary inline-flex items-center gap-1 px-3 py-1.5 text-xs"
      >
        <LogOut className="h-3.5 w-3.5" />
        ออก
      </button>
    </div>
  );
}
