"use client";

import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import {
  Feather,
  LayoutDashboard,
  Users,
  Kanban,
  PenTool,
  ChevronLeft,
} from "lucide-react";
import { useNovelStore } from "@/stores/useNovelStore";
import { ThemeSwitcher } from "@/components/layout/ThemeSwitcher";
import { UserMenu } from "@/components/auth/UserMenu";

export default function NovelWorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const params = useParams<{ novelId: string }>();
  const pathname = usePathname();
  const novelId = params.novelId;

  const novel = useNovelStore((s) => s.novels.find((n) => n.id === novelId));
  const chapters = useNovelStore((s) =>
    s.chapters.filter((c) => c.novelId === novelId)
  );
  const firstWriteChapter =
    chapters.find((c) => c.status === "drafting") ?? chapters[0];

  const isWritingStudio = pathname.includes("/write/");

  if (isWritingStudio) {
    return <>{children}</>;
  }

  const navItems = [
    {
      href: `/novels/${novelId}/dashboard`,
      label: "แดชบอร์ด & เช็กลิสต์",
      icon: LayoutDashboard,
    },
    {
      href: `/novels/${novelId}/characters`,
      label: "ตัวละคร & ผังความสัมพันธ์",
      icon: Users,
    },
    {
      href: `/novels/${novelId}/chapters`,
      label: "บอร์ดรายตอน & ปมปริศนา",
      icon: Kanban,
    },
    ...(firstWriteChapter
      ? [
          {
            href: `/novels/${novelId}/write/${firstWriteChapter.id}`,
            label: "หน้าเขียนนิยาย (Studio)",
            icon: PenTool,
          },
        ]
      : []),
  ];

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full shrink-0 border-b-[2.2px] border-[var(--ink)] bg-[var(--bg-surface)] p-4 md:w-[260px] md:border-b-0 md:border-r-[2.2px]">
        <div className="mb-5 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl border-2 border-[var(--ink)] bg-[var(--primary)]">
              <Feather className="h-4 w-4 text-[var(--primary-ink)]" />
            </span>
            <span className="font-display text-lg font-bold">PlotSky</span>
          </Link>
          <Link
            href="/novels"
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--ink)]/40 px-2 py-1 text-xs font-semibold hover:bg-[var(--bg-tint)]"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            ชั้นหนังสือ
          </Link>
        </div>

        <div className="mb-5 rounded-2xl border-2 border-[var(--ink)] bg-[var(--bg-tint)] p-3 shadow-[3px_3px_0_var(--shadow-hard)]">
          <span className="block text-[11px] font-semibold text-[var(--ink-muted)]">
            นิยายที่กำลังทำอยู่
          </span>
          <span className="font-display block truncate text-sm font-bold">
            {novel?.title ?? "ไม่พบนิยาย"}
          </span>
        </div>

        <nav className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 rounded-xl border-2 px-3 py-2.5 text-sm font-bold transition ${
                  active
                    ? "border-[var(--ink)] bg-[var(--primary)] text-[var(--primary-ink)] shadow-[3px_3px_0_var(--shadow-hard)]"
                    : "border-transparent hover:border-[var(--ink)]/30 hover:bg-[var(--bg-canvas)]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-8 space-y-4 border-t border-dashed border-[var(--shadow-hard)] pt-4">
          <div>
            <span className="mb-2 block text-xs font-semibold text-[var(--ink-muted)]">
              ปรับสีธีมสบายตา
            </span>
            <ThemeSwitcher />
          </div>
          <UserMenu compact />
        </div>
      </aside>

      <main className="flex-1 p-5 md:p-8">{children}</main>
    </div>
  );
}
