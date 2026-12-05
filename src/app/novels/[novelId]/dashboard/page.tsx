"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Check, ArrowRight, Sparkles } from "lucide-react";
import { useNovelStore } from "@/stores/useNovelStore";

export default function NovelDashboardPage() {
  const { novelId } = useParams<{ novelId: string }>();
  const novel = useNovelStore((s) => s.novels.find((n) => n.id === novelId));
  const characters = useNovelStore((s) =>
    s.characters.filter((c) => c.novelId === novelId)
  );
  const relationships = useNovelStore((s) =>
    s.relationships.filter((r) => r.novelId === novelId)
  );
  const plots = useNovelStore((s) =>
    s.plots.filter((p) => p.novelId === novelId)
  );
  const chapters = useNovelStore((s) =>
    s.chapters.filter((c) => c.novelId === novelId)
  );
  const quickNotes = useNovelStore((s) =>
    s.quickNotes.filter((q) => q.novelId === novelId)
  );

  if (!novel) {
    return (
      <div className="cartoon-card p-8 text-center">
        <p className="mb-4 font-bold">ไม่พบนิยายเรื่องนี้</p>
        <Link href="/novels" className="cartoon-btn-primary px-4 py-2 text-sm">
          กลับไปชั้นวางนิยาย
        </Link>
      </div>
    );
  }

  const activeChapter =
    chapters.find((c) => c.status === "drafting") ?? chapters[0];
  const totalWords = chapters.reduce((sum, c) => sum + c.wordCount, 0);

  const checklist = [
    {
      num: "1",
      title: "แก่นเรื่องและคำโปรย",
      done: Boolean(novel.logline),
      detail: `${novel.genre} • เป้าหมาย ${novel.targetChapters} ตอน`,
      href: `/novels/${novelId}/dashboard`,
    },
    {
      num: "2",
      title: "ตัวละคร & ผังความสัมพันธ์",
      done: characters.length > 0,
      detail: `${characters.length} ตัวละคร • ${relationships.length} เส้นโยง`,
      href: `/novels/${novelId}/characters`,
    },
    {
      num: "3",
      title: "โลกและฉากหลัง",
      done: true,
      detail: "บันทึกสถานที่และกฎของโลกไว้ใน Story Bible",
      href: `/novels/${novelId}/dashboard`,
    },
    {
      num: "4",
      title: "โครงเรื่อง & ตัวติดตามปม",
      done: plots.length > 0,
      detail: `${plots.length} ปมปริศนา (เฉลยแล้ว ${plots.filter((p) => p.status === "resolved").length})`,
      href: `/novels/${novelId}/chapters`,
    },
    {
      num: "5",
      title: "ไทม์ไลน์ & คลังไอเดีย",
      done: quickNotes.length > 0,
      detail: `Inbox ไอเดียด่วน ${quickNotes.length} รายการ`,
      href: `/novels/${novelId}/dashboard`,
    },
    {
      num: "6",
      title: "บอร์ดวางแผนรายตอน",
      done: chapters.length >= 2,
      detail: `วางแผนแล้ว ${chapters.length} / ${novel.targetChapters} ตอน`,
      href: `/novels/${novelId}/chapters`,
    },
  ];

  const doneCount = checklist.filter((c) => c.done).length;
  const pct = Math.round((doneCount / checklist.length) * 100);

  return (
    <div className="mx-auto max-w-5xl space-y-7">
      {/* Banner */}
      <div className="cartoon-card flex flex-wrap items-center justify-between gap-6 p-6">
        <div className="max-w-xl">
          <div className="mb-2 flex flex-wrap gap-2">
            <span className="rounded-full border border-[var(--ink)] bg-[var(--bg-tint)] px-3 py-0.5 text-xs font-bold">
              {novel.genre}
            </span>
            <span className="rounded-full border border-[var(--ink)] bg-[var(--sticky-bg)] px-3 py-0.5 text-xs font-bold">
              {novel.tone}
            </span>
          </div>
          <h1 className="font-display mb-2 text-2xl font-bold md:text-3xl">
            {novel.title}
          </h1>
          <p className="mb-3 text-sm text-[var(--ink-muted)]">{novel.logline}</p>
          <p className="text-xs font-semibold">
            เขียนไปแล้ว {chapters.length} ตอน • รวม {totalWords.toLocaleString("th-TH")} คำ
          </p>
        </div>

        <div className="flex flex-col items-stretch gap-3 sm:min-w-[230px]">
          <div className="rounded-2xl border-2 border-[var(--ink)] bg-[var(--bg-canvas)] p-3.5">
            <div className="mb-1 flex items-baseline justify-between">
              <span className="text-xs font-semibold text-[var(--ink-muted)]">
                ความคืบหน้าวางแผน
              </span>
              <span className="font-display text-xl font-bold text-[var(--primary)]">
                {pct}%
              </span>
            </div>
            <div className="h-3 overflow-hidden rounded-full border border-[var(--ink)] bg-[var(--bg-surface)]">
              <div
                className="h-full bg-[var(--primary)] transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
          {activeChapter && (
            <Link
              href={`/novels/${novelId}/write/${activeChapter.id}`}
              className="cartoon-btn-primary inline-flex items-center justify-center gap-2 py-2.5 text-sm"
            >
              <Sparkles className="h-4 w-4" />
              เขียนต่อ ตอนที่ {activeChapter.chapterNumber}
            </Link>
          )}
        </div>
      </div>

      {/* Hybrid Checklist */}
      <section>
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-xl font-bold">
            เช็กลิสต์เตรียมนิยาย (Hybrid Checklist)
          </h2>
          <span className="text-xs text-[var(--ink-muted)]">
            กดข้ามไปทำหมวดไหนก่อนก็ได้ตามสไตล์ของคุณ
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {checklist.map((item) => (
            <Link
              key={item.num}
              href={item.href}
              className="cartoon-card group flex flex-col p-5 transition-transform hover:-translate-y-0.5"
            >
              <div className="mb-3 flex items-center gap-3">
                <span
                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl border-2 border-[var(--ink)] text-sm font-bold ${
                    item.done
                      ? "bg-[var(--mint-bg)] text-[var(--mint-ink)]"
                      : "bg-[var(--sticky-bg)]"
                  }`}
                >
                  {item.done ? <Check className="h-4 w-4" /> : item.num}
                </span>
                <h3 className="font-display text-base font-bold">{item.title}</h3>
              </div>
              <p className="mb-4 flex-1 text-xs text-[var(--ink-muted)]">
                {item.detail}
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--primary)] group-hover:underline">
                เปิดหมวดนี้
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Quick Capture Inbox */}
      <section className="cartoon-card p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">
            Inbox ไอเดียด่วน (ซิงก์จากมือถือ)
          </h2>
          <span className="rounded-full border border-[var(--ink)] bg-[var(--bg-tint)] px-3 py-0.5 text-xs font-bold">
            {quickNotes.length} รายการ
          </span>
        </div>
        <div className="space-y-2.5">
          {quickNotes.map((note) => (
            <div
              key={note.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-[var(--ink)]/30 bg-[var(--bg-canvas)] px-4 py-3 text-sm"
            >
              <span>{note.content}</span>
              <span className="text-xs text-[var(--ink-muted)]">{note.createdAt}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
