"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Zap, CheckCircle2, Clock, PenTool } from "lucide-react";
import { useNovelStore } from "@/stores/useNovelStore";

const STATUS_BADGE: Record<string, { label: string; className: string }> = {
  published: {
    label: "เผยแพร่แล้ว",
    className: "bg-[var(--mint-bg)] text-[var(--mint-ink)]",
  },
  completed: {
    label: "เขียนเสร็จ",
    className: "bg-[var(--bg-tint)] text-[var(--ink)]",
  },
  drafting: {
    label: "กำลังเขียน",
    className: "bg-[var(--sticky-bg)] text-[var(--ink)]",
  },
  outline: {
    label: "ร่างแผน",
    className: "bg-[var(--bg-canvas)] text-[var(--ink-muted)]",
  },
};

export default function ChaptersAndPlotsPage() {
  const { novelId } = useParams<{ novelId: string }>();
  const chapters = useNovelStore((s) =>
    s.chapters.filter((c) => c.novelId === novelId)
  );
  const plots = useNovelStore((s) =>
    s.plots.filter((p) => p.novelId === novelId)
  );
  const togglePlotStatus = useNovelStore((s) => s.togglePlotStatus);

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold">
          บอร์ดวางแผนรายตอน &amp; ตัวติดตามปมปริศนา
        </h1>
        <p className="text-xs text-[var(--ink-muted)]">
          วางแผนเหตุการณ์ จุดทิ้งปมท้ายตอน (Cliffhanger) และคลิกอัปเดตสถานะปมได้ทันที
        </p>
      </div>

      {/* Chapter Corkboard */}
      <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {chapters.map((ch) => {
          const badge = STATUS_BADGE[ch.status] ?? STATUS_BADGE.outline;
          return (
            <article key={ch.id} className="cartoon-card flex flex-col p-5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="font-display text-sm font-bold">
                  ตอนที่ {ch.chapterNumber}
                </span>
                <span
                  className={`rounded-full border border-[var(--ink)] px-2.5 py-0.5 text-[11px] font-bold ${badge.className}`}
                >
                  {badge.label}
                </span>
              </div>

              <h2 className="font-display mb-2 text-base font-bold">{ch.title}</h2>
              <p className="mb-4 flex-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                {ch.outlineSummary}
              </p>

              {ch.cliffhanger && (
                <div className="mb-4 rounded-xl border-2 border-[var(--ink)]/50 bg-[var(--coral-bg)] p-2.5 text-xs text-[var(--coral-ink)]">
                  <span className="mb-0.5 inline-flex items-center gap-1 font-bold">
                    <Zap className="h-3.5 w-3.5" />
                    จุดทิ้งปมท้ายตอน
                  </span>
                  <p>{ch.cliffhanger}</p>
                </div>
              )}

              <div className="flex items-center justify-between border-t border-dashed border-[var(--shadow-hard)] pt-3">
                <span className="text-xs font-semibold text-[var(--ink-muted)]">
                  {ch.wordCount.toLocaleString("th-TH")} คำ
                </span>
                <Link
                  href={`/novels/${novelId}/write/${ch.id}`}
                  className="cartoon-btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
                >
                  <PenTool className="h-3.5 w-3.5" />
                  เปิดหน้าเขียน
                </Link>
              </div>
            </article>
          );
        })}
      </section>

      {/* Plot Threads Tracker */}
      <section className="cartoon-card p-6">
        <div className="mb-4">
          <h2 className="font-display text-lg font-bold">
            ตัวติดตามปมปริศนา (Plot Threads Tracker)
          </h2>
          <p className="text-xs text-[var(--ink-muted)]">
            คลิกที่ปุ่มสถานะเพื่อสลับระหว่าง กำลังปูเรื่อง → รอเฉลย → เฉลยแล้ว
          </p>
        </div>

        <div className="space-y-3">
          {plots.map((plot) => (
            <div
              key={plot.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[var(--ink)] bg-[var(--bg-canvas)] p-4"
            >
              <div className="max-w-xl">
                <h3 className="font-display text-base font-bold">{plot.title}</h3>
                <p className="text-xs text-[var(--ink-muted)]">
                  {plot.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                <span className="rounded-full border border-[var(--ink)] bg-[var(--bg-surface)] px-3 py-1">
                  หยอดปม: ตอน {plot.setupChapterNumber}
                </span>
                <span className="rounded-full border border-[var(--ink)] bg-[var(--sticky-bg)] px-3 py-1">
                  เฉลย: ตอน {plot.resolveChapterNumber}
                </span>
                <button
                  type="button"
                  onClick={() => togglePlotStatus(plot.id)}
                  className={`inline-flex items-center gap-1 rounded-full border-2 border-[var(--ink)] px-3.5 py-1 ${
                    plot.status === "resolved"
                      ? "bg-[var(--mint-bg)] text-[var(--mint-ink)]"
                      : "bg-[var(--primary)] text-[var(--primary-ink)]"
                  }`}
                >
                  {plot.status === "resolved" ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      เฉลยแล้ว
                    </>
                  ) : (
                    <>
                      <Clock className="h-3.5 w-3.5" />
                      {plot.status === "developing" ? "กำลังขยายปม" : "เปิดปมไว้"}
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
