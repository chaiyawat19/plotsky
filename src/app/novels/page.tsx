"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Feather, Plus, BookOpen, Zap, ArrowRight } from "lucide-react";
import { useNovelStore } from "@/stores/useNovelStore";
import { ThemeSwitcher } from "@/components/layout/ThemeSwitcher";
import { UserMenu } from "@/components/auth/UserMenu";

export default function NovelsPage() {
  const router = useRouter();
  const { novels, chapters, addNovel, addQuickNote } = useNovelStore();

  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState("");
  const [genre, setGenre] = useState("โรแมนซ์วัยรุ่น");
  const [logline, setLogline] = useState("");

  const [showQuick, setShowQuick] = useState(false);
  const [quickText, setQuickText] = useState("");
  const [quickTag, setQuickTag] = useState<"quote" | "scene" | "word">("quote");
  const [quickSaved, setQuickSaved] = useState(false);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const id = addNovel({
      title: title.trim(),
      genre,
      logline: logline.trim() || "ยังไม่ได้ใส่คำโปรย — กดเข้าไปเขียนในหน้าแก่นเรื่องได้เลย",
      tone: "กำลังกำหนดโทนเรื่อง",
      targetChapters: 20,
      targetWordsPerChapter: 2000,
    });
    setTitle("");
    setLogline("");
    setShowCreate(false);
    router.push(`/novels/${id}/dashboard`);
  };

  const handleQuickSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickText.trim() || !novels[0]) return;
    addQuickNote(novels[0].id, quickTag, quickText.trim());
    setQuickText("");
    setQuickSaved(true);
    setTimeout(() => {
      setQuickSaved(false);
      setShowQuick(false);
    }, 900);
  };

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b-[2.2px] border-[var(--ink)] bg-[var(--bg-surface)]">
        <div className="mx-auto flex h-[70px] max-w-[1160px] items-center justify-between px-5">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl border-2 border-[var(--ink)] bg-[var(--primary)]">
              <Feather className="h-4 w-4 text-[var(--primary-ink)]" />
            </span>
            <span className="font-display text-lg font-bold">PlotSky</span>
          </Link>
          <div className="flex items-center gap-3">
            <div className="hidden sm:block">
              <ThemeSwitcher />
            </div>
            <button
              type="button"
              onClick={() => setShowQuick(true)}
              className="cartoon-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs"
            >
              <Zap className="h-3.5 w-3.5" />
              จดด่วน 3 วิ
            </button>
            <UserMenu />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1160px] px-5 py-10">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold">ชั้นวางนิยายของฉัน</h1>
            <p className="text-sm text-[var(--ink-muted)]">
              เปิดนิยายตัวอย่างเพื่อดูแนวทางการวางแผน หรือสร้างเรื่องใหม่ได้ทันที
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="cartoon-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm"
          >
            <Plus className="h-4 w-4" />
            สร้างนิยายเรื่องใหม่
          </button>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {novels.map((novel) => {
            const novelChapters = chapters.filter((c) => c.novelId === novel.id);
            const totalWords = novelChapters.reduce((sum, c) => sum + c.wordCount, 0);
            return (
              <article key={novel.id} className="cartoon-card flex flex-col p-6">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="rounded-full border border-[var(--ink)] bg-[var(--bg-tint)] px-3 py-0.5 text-xs font-bold">
                    {novel.genre}
                  </span>
                  {novel.isSample && (
                    <span className="rounded-full border border-[var(--ink)] bg-[var(--sticky-bg)] px-2.5 py-0.5 text-[11px] font-bold">
                      นิยายตัวอย่าง
                    </span>
                  )}
                </div>

                <h2 className="font-display mb-2 text-xl font-bold">{novel.title}</h2>
                <p className="mb-5 line-clamp-3 flex-1 text-sm text-[var(--ink-muted)]">
                  {novel.logline}
                </p>

                <div className="mb-4 flex items-center justify-between rounded-xl border border-[var(--ink)]/30 bg-[var(--bg-canvas)] px-3 py-2 text-xs font-semibold">
                  <span>
                    {novelChapters.length} / {novel.targetChapters} ตอน
                  </span>
                  <span>{totalWords.toLocaleString("th-TH")} คำ</span>
                </div>

                <div className="flex gap-2">
                  <Link
                    href={`/novels/${novel.id}/dashboard`}
                    className="cartoon-btn-primary inline-flex flex-1 items-center justify-center gap-1.5 py-2.5 text-xs"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    เปิดแดชบอร์ด
                  </Link>
                  {novelChapters[0] && (
                    <Link
                      href={`/novels/${novel.id}/write/${novelChapters[novelChapters.length > 2 ? 2 : 0].id}`}
                      className="cartoon-btn-secondary inline-flex items-center gap-1 px-3.5 py-2.5 text-xs"
                    >
                      เขียนเลย
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </main>

      {/* Create Novel Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
          <form
            onSubmit={handleCreate}
            className="cartoon-card w-full max-w-md p-6"
          >
            <h2 className="font-display mb-4 text-xl font-bold">สร้างนิยายเรื่องใหม่</h2>
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-bold">ชื่อเรื่อง</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  placeholder="เช่น บันทึกจันทราแห่งแคว้นหลิน"
                  className="w-full rounded-xl border-2 border-[var(--ink)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">แนวนิยาย</label>
                <select
                  value={genre}
                  onChange={(e) => setGenre(e.target.value)}
                  className="w-full rounded-xl border-2 border-[var(--ink)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm outline-none"
                >
                  <option>โรแมนซ์วัยรุ่น</option>
                  <option>นิยายวาย / ยูริ</option>
                  <option>จีนโบราณ</option>
                  <option>แฟนตาซี / ระบบ</option>
                  <option>สืบสวนสอบสวน</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">คำโปรยสั้นๆ (ไม่บังคับ)</label>
                <textarea
                  rows={3}
                  value={logline}
                  onChange={(e) => setLogline(e.target.value)}
                  placeholder="ไอเดียหลักของเรื่องนี้คืออะไร..."
                  className="w-full rounded-xl border-2 border-[var(--ink)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm outline-none"
                />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="cartoon-btn-secondary px-4 py-2 text-xs"
              >
                ยกเลิก
              </button>
              <button type="submit" className="cartoon-btn-primary px-5 py-2 text-xs">
                สร้างและไปหน้าวางแผน
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Quick Capture Modal */}
      {showQuick && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
          <form
            onSubmit={handleQuickSave}
            className="cartoon-card w-full max-w-md p-6"
          >
            <h2 className="font-display mb-1 text-xl font-bold">จดด่วน (Quick Capture)</h2>
            <p className="mb-4 text-xs text-[var(--ink-muted)]">
              โยนบทพูดหรือไอเดียฉากเข้า Inbox ของเรื่อง &quot;{novels[0]?.title}&quot;
            </p>
            <div className="mb-3 flex gap-2">
              {(
                [
                  ["quote", "บทพูด"],
                  ["scene", "ไอเดียฉาก"],
                  ["word", "คำสวยๆ"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setQuickTag(key)}
                  className={`rounded-full border-2 border-[var(--ink)] px-3 py-1 text-xs font-bold ${
                    quickTag === key
                      ? "bg-[var(--primary)] text-[var(--primary-ink)]"
                      : "bg-[var(--bg-canvas)]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <textarea
              rows={4}
              required
              value={quickText}
              onChange={(e) => setQuickText(e.target.value)}
              placeholder="พิมพ์ไอเดียที่นึกออกได้เลย..."
              className="w-full rounded-xl border-2 border-[var(--ink)] bg-[var(--bg-canvas)] p-3 text-sm outline-none"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowQuick(false)}
                className="cartoon-btn-secondary px-4 py-2 text-xs"
              >
                ปิด
              </button>
              <button type="submit" className="cartoon-btn-primary px-5 py-2 text-xs">
                {quickSaved ? "บันทึกเข้า Inbox แล้ว!" : "บันทึกเข้า Inbox"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
