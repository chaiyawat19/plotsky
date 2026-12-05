"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import {
  ArrowLeft,
  Bold,
  Italic,
  Minus,
  ClipboardCopy,
  Check,
  Search,
  Sparkles,
  AlertTriangle,
  Plus,
  Trash2,
} from "lucide-react";
import { useNovelStore } from "@/stores/useNovelStore";
import { ThemeSwitcher } from "@/components/layout/ThemeSwitcher";
import {
  countThaiText,
  formatForReadAWrite,
  scanThaiRepetitions,
  scanThaiTypos,
} from "@/lib/thai-nlp";
import { CURATED_WORD_BANK } from "@/lib/thai-nlp/wordBank";

type SidebarTab = "words" | "plan" | "characters" | "scan";

export default function WritingStudioPage() {
  const { novelId, chapterId } = useParams<{
    novelId: string;
    chapterId: string;
  }>();

  const novel = useNovelStore((s) => s.novels.find((n) => n.id === novelId));
  const chapters = useNovelStore((s) =>
    s.chapters.filter((c) => c.novelId === novelId)
  );
  const chapter = chapters.find((c) => c.id === chapterId);
  const characters = useNovelStore((s) =>
    s.characters.filter((c) => c.novelId === novelId)
  );
  const plots = useNovelStore((s) =>
    s.plots.filter((p) => p.novelId === novelId)
  );
  const personalWords = useNovelStore((s) => s.personalWords);
  const updateChapterContent = useNovelStore((s) => s.updateChapterContent);
  const addPersonalWord = useNovelStore((s) => s.addPersonalWord);
  const removePersonalWord = useNovelStore((s) => s.removePersonalWord);

  const [activeTab, setActiveTab] = useState<SidebarTab>("words");
  const [wordQuery, setWordQuery] = useState("");
  const [newVaultWord, setNewVaultWord] = useState("");
  const [saveLabel, setSaveLabel] = useState("บันทึกแล้ว");
  const [copied, setCopied] = useState(false);
  const [plainText, setPlainText] = useState("");

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder: "เริ่มเขียนนิยายตอนนี้ได้เลย...",
      }),
    ],
    content: chapter?.contentHtml ?? "<p></p>",
    immediatelyRender: false,
    onUpdate: ({ editor: ed }) => {
      const text = ed.getText();
      setPlainText(text);
      setSaveLabel("กำลังบันทึก...");
    },
  });

  useEffect(() => {
    if (!editor || !chapter) return;
    if (editor.getHTML() !== chapter.contentHtml) {
      editor.commands.setContent(chapter.contentHtml);
    }
    setPlainText(editor.getText());
  }, [chapterId, editor]); // eslint-disable-line react-hooks/exhaustive-deps

  // Debounced auto-save
  useEffect(() => {
    if (!editor || !chapter) return;
    const timer = setTimeout(() => {
      const text = editor.getText();
      const stats = countThaiText(text);
      updateChapterContent(chapter.id, editor.getHTML(), stats.wordCount);
      setSaveLabel("บันทึกอัตโนมัติแล้ว");
    }, 900);
    return () => clearTimeout(timer);
  }, [plainText, editor, chapter, updateChapterContent]);

  const textStats = useMemo(() => countThaiText(plainText), [plainText]);
  const typoHits = useMemo(() => scanThaiTypos(plainText), [plainText]);
  const repeatHits = useMemo(() => scanThaiRepetitions(plainText, 3), [plainText]);

  const plotAlerts = useMemo(() => {
    if (!chapter) return [];
    return plots.filter(
      (p) =>
        p.resolveChapterNumber === chapter.chapterNumber ||
        p.setupChapterNumber === chapter.chapterNumber
    );
  }, [plots, chapter]);

  const filteredWordBank = useMemo(() => {
    const q = wordQuery.trim();
    if (!q) return CURATED_WORD_BANK;
    return CURATED_WORD_BANK.filter(
      (entry) =>
        entry.baseWord.includes(q) ||
        entry.categoryLabel.includes(q) ||
        entry.alternatives.some((a) => a.word.includes(q))
    );
  }, [wordQuery]);

  const insertWord = (word: string) => {
    if (!editor) return;
    editor.chain().focus().insertContent(word).run();
  };

  const fixTypo = (wrong: string, correct: string) => {
    if (!editor) return;
    const html = editor.getHTML().replaceAll(wrong, correct);
    editor.commands.setContent(html);
    setPlainText(editor.getText());
  };

  const handleCopyReadAWrite = async () => {
    if (!editor) return;
    const formatted = formatForReadAWrite(editor.getText());
    try {
      await navigator.clipboard.writeText(formatted);
    } catch {
      // Clipboard fallback ignored in restricted contexts
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  if (!novel || !chapter) {
    return (
      <div className="p-8 text-center">
        <p className="mb-4 font-bold">ไม่พบตอนที่ต้องการเขียน</p>
        <Link href="/novels" className="cartoon-btn-primary px-4 py-2 text-sm">
          กลับไปชั้นวางนิยาย
        </Link>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* Top Studio Bar */}
      <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b-[2.2px] border-[var(--ink)] bg-[var(--bg-surface)] px-4 py-2.5">
        <div className="flex items-center gap-3">
          <Link
            href={`/novels/${novelId}/chapters`}
            className="grid h-9 w-9 place-items-center rounded-xl border-2 border-[var(--ink)] bg-[var(--bg-tint)] hover:bg-[var(--primary)] hover:text-white"
            aria-label="กลับไปบอร์ดรายตอน"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <span className="block text-[11px] font-semibold text-[var(--ink-muted)]">
              {novel.title}
            </span>
            <h1 className="font-display text-base font-bold">
              ตอนที่ {chapter.chapterNumber}: {chapter.title}
            </h1>
          </div>
        </div>

        {/* Formatting Controls */}
        <div className="flex items-center gap-1 rounded-xl border-2 border-[var(--ink)] bg-[var(--bg-canvas)] p-1">
          <button
            type="button"
            onClick={() => editor?.chain().focus().toggleBold().run()}
            className={`rounded-lg px-2.5 py-1.5 text-xs font-bold ${
              editor?.isActive("bold")
                ? "bg-[var(--primary)] text-[var(--primary-ink)]"
                : "hover:bg-[var(--bg-tint)]"
            }`}
            title="ตัวหนา"
          >
            <Bold className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => editor?.chain().focus().toggleItalic().run()}
            className={`rounded-lg px-2.5 py-1.5 text-xs font-bold ${
              editor?.isActive("italic")
                ? "bg-[var(--primary)] text-[var(--primary-ink)]"
                : "hover:bg-[var(--bg-tint)]"
            }`}
            title="ตัวเอียง"
          >
            <Italic className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => editor?.chain().focus().setHorizontalRule().run()}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold hover:bg-[var(--bg-tint)]"
            title="เพิ่มเส้นคั่นฉาก"
          >
            <Minus className="h-3.5 w-3.5" />
            คั่นฉาก
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setActiveTab("scan")}
            className="rounded-xl border-2 border-[var(--ink)] bg-[var(--sticky-bg)] px-3 py-1.5 text-xs font-bold shadow-[2px_2px_0_var(--sticky-border)]"
          >
            สแกนคำผิด ({typoHits.length})
          </button>
          <button
            type="button"
            onClick={handleCopyReadAWrite}
            className="cartoon-btn-primary inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" />
                คัดลอกแล้ว!
              </>
            ) : (
              <>
                <ClipboardCopy className="h-3.5 w-3.5" />
                Copy ลง ReadAWrite / Dek-D
              </>
            )}
          </button>
          <div className="hidden xl:block">
            <ThemeSwitcher />
          </div>
        </div>
      </header>

      {/* Main 3-Column Studio */}
      <div className="grid flex-1 lg:grid-cols-[210px_1fr_360px]">
        {/* Left TOC */}
        <aside className="hidden border-r-2 border-[var(--ink)] bg-[var(--bg-surface)] p-3 lg:block">
          <div className="mb-2 px-1 text-[11px] font-bold text-[var(--ink-muted)]">
            สารบัญตอน ({chapters.length} ตอน)
          </div>
          <div className="space-y-1.5">
            {chapters.map((c) => {
              const active = c.id === chapter.id;
              return (
                <Link
                  key={c.id}
                  href={`/novels/${novelId}/write/${c.id}`}
                  className={`block truncate rounded-xl border-2 px-3 py-2 text-xs font-bold ${
                    active
                      ? "border-[var(--ink)] bg-[var(--primary)] text-[var(--primary-ink)] shadow-[3px_3px_0_var(--shadow-hard)]"
                      : "border-transparent hover:bg-[var(--bg-canvas)]"
                  }`}
                >
                  ต.{c.chapterNumber} {c.title}
                </Link>
              );
            })}
          </div>
        </aside>

        {/* Center Tiptap Paper */}
        <main className="flex flex-col p-4 md:p-8">
          <div className="cartoon-card mx-auto w-full max-w-[740px] flex-1 p-6 md:p-10">
            <div className="font-display mb-5 border-b-2 border-dashed border-[var(--bg-tint)] pb-3 text-2xl font-bold">
              ตอนที่ {chapter.chapterNumber}: {chapter.title}
            </div>
            <EditorContent editor={editor} />
          </div>
        </main>

        {/* Right Smart Sidebar */}
        <aside className="flex flex-col border-t-2 border-[var(--ink)] bg-[var(--bg-surface)] p-4 lg:border-l-2 lg:border-t-0">
          {/* Plot Alert Sticky Banner */}
          {plotAlerts.length > 0 && (
            <div className="mb-4 rounded-2xl border-2 border-[var(--ink)] bg-[var(--sticky-bg)] p-3 text-xs shadow-[3px_3px_0_var(--sticky-border)]">
              <div className="mb-1 font-bold">
                เตือนปมของตอนที่ {chapter.chapterNumber}
              </div>
              {plotAlerts.map((p) => (
                <p key={p.id} className="leading-relaxed">
                  •{" "}
                  {p.resolveChapterNumber === chapter.chapterNumber
                    ? `อย่าลืมเฉลย: ${p.title} (หยอดไว้ตอน ${p.setupChapterNumber})`
                    : `อย่าลืมหยอดปม: ${p.title}`}
                </p>
              ))}
            </div>
          )}

          {/* Tabs */}
          <div className="mb-4 grid grid-cols-4 gap-1 rounded-xl border-2 border-[var(--ink)] bg-[var(--bg-tint)] p-1 text-xs font-bold">
            {(
              [
                ["words", "คลังคำ"],
                ["plan", "แผนตอน"],
                ["characters", "ตัวละคร"],
                ["scan", "สแกน"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`rounded-lg py-1.5 transition ${
                  activeTab === id
                    ? "border border-[var(--ink)] bg-[var(--primary)] text-[var(--primary-ink)]"
                    : "hover:bg-[var(--bg-surface)]/60"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Tab: Word Bank */}
          {activeTab === "words" && (
            <div className="flex-1 space-y-4 overflow-y-auto">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--ink-muted)]" />
                <input
                  value={wordQuery}
                  onChange={(e) => setWordQuery(e.target.value)}
                  placeholder="ค้นหาคำแทน เช่น โกรธ, ยิ้ม, มอง..."
                  className="w-full rounded-xl border-2 border-[var(--ink)] bg-[var(--bg-canvas)] py-2 pl-9 pr-3 text-xs outline-none"
                />
              </div>

              <div className="space-y-3">
                {filteredWordBank.map((group) => (
                  <div
                    key={group.id}
                    className="rounded-2xl border-2 border-[var(--ink)]/50 bg-[var(--bg-canvas)] p-3"
                  >
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="text-xs font-bold">
                        แทน &quot;{group.baseWord}&quot;
                      </span>
                      <span
                        className={`rounded-full border border-[var(--ink)] px-2 py-0.5 text-[10px] font-bold ${
                          group.isPro
                            ? "bg-[var(--sticky-bg)]"
                            : "bg-[var(--bg-tint)]"
                        }`}
                      >
                        {group.categoryLabel} {group.isPro ? "(Pro)" : ""}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {group.alternatives.map((alt) => (
                        <button
                          key={alt.word}
                          type="button"
                          onClick={() => insertWord(alt.word)}
                          title={alt.tone}
                          className="rounded-lg border border-[var(--ink)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-semibold hover:bg-[var(--bg-tint)]"
                        >
                          {alt.word}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Personal Word Vault */}
              <div className="rounded-2xl border-2 border-[var(--ink)] bg-[var(--bg-tint)] p-3">
                <div className="mb-2 flex items-center justify-between text-xs font-bold">
                  <span className="inline-flex items-center gap-1">
                    <Sparkles className="h-3.5 w-3.5" />
                    คลังคำโปรดส่วนตัว ({personalWords.length}/50)
                  </span>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newVaultWord.trim()) return;
                    addPersonalWord(newVaultWord.trim(), "");
                    setNewVaultWord("");
                  }}
                  className="mb-2.5 flex gap-1.5"
                >
                  <input
                    value={newVaultWord}
                    onChange={(e) => setNewVaultWord(e.target.value)}
                    placeholder="เพิ่มคำสวยๆ..."
                    className="flex-1 rounded-lg border border-[var(--ink)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-lg border border-[var(--ink)] bg-[var(--primary)] px-2.5 py-1 text-xs font-bold text-[var(--primary-ink)]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </form>
                <div className="flex flex-wrap gap-1.5">
                  {personalWords.map((pw) => (
                    <span
                      key={pw.id}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--ink)] bg-[var(--bg-surface)] px-2 py-0.5 text-xs font-semibold"
                    >
                      <button type="button" onClick={() => insertWord(pw.word)}>
                        {pw.word}
                      </button>
                      <button
                        type="button"
                        onClick={() => removePersonalWord(pw.id)}
                        className="text-[var(--ink-muted)] hover:text-[var(--coral-ink)]"
                        aria-label={`ลบคำ ${pw.word}`}
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Tab: Plan */}
          {activeTab === "plan" && (
            <div className="space-y-4 text-sm">
              <div className="rounded-2xl border-2 border-[var(--ink)] bg-[var(--bg-canvas)] p-3.5">
                <div className="mb-1 text-xs font-bold text-[var(--ink-muted)]">
                  แผนเหตุการณ์ของตอนนี้
                </div>
                <p>{chapter.outlineSummary}</p>
              </div>
              {chapter.cliffhanger && (
                <div className="rounded-2xl border-2 border-[var(--ink)] bg-[var(--coral-bg)] p-3.5 text-[var(--coral-ink)]">
                  <div className="mb-1 text-xs font-bold">
                    จุดทิ้งปมท้ายตอน (Cliffhanger)
                  </div>
                  <p>{chapter.cliffhanger}</p>
                </div>
              )}
            </div>
          )}

          {/* Tab: Characters */}
          {activeTab === "characters" && (
            <div className="space-y-3">
              {characters.map((c) => (
                <div
                  key={c.id}
                  className="rounded-2xl border-2 border-[var(--ink)] bg-[var(--bg-canvas)] p-3 text-xs"
                >
                  <div className="mb-1 flex items-center justify-between">
                    <strong className="text-sm">{c.name}</strong>
                    <span className="text-[var(--ink-muted)]">{c.ageLabel}</span>
                  </div>
                  <p className="mb-1 text-[var(--ink-muted)]">{c.personality}</p>
                  <p className="font-semibold">&quot;{c.catchphrase}&quot;</p>
                </div>
              ))}
            </div>
          )}

          {/* Tab: Typo & Repetition Scan */}
          {activeTab === "scan" && (
            <div className="space-y-4 text-xs">
              <div className="rounded-2xl border-2 border-[var(--ink)] bg-[var(--coral-bg)] p-3.5">
                <div className="mb-2 inline-flex items-center gap-1.5 font-bold text-[var(--coral-ink)]">
                  <AlertTriangle className="h-4 w-4" />
                  คำไทยที่มักเขียนผิด ({typoHits.length} จุด)
                </div>
                {typoHits.length === 0 ? (
                  <p className="text-[var(--ink-muted)]">
                    เยี่ยมมาก! ยังไม่พบคำมักเขียนผิดในตอนนี้
                  </p>
                ) : (
                  <div className="space-y-2">
                    {typoHits.map((t) => (
                      <div
                        key={t.wrong}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[var(--ink)] bg-[var(--bg-surface)] px-3 py-2"
                      >
                        <div>
                          <strong>{t.wrong}</strong> →{" "}
                          <strong className="text-[var(--mint-ink)]">
                            {t.correct}
                          </strong>
                          <span className="block text-[11px] text-[var(--ink-muted)]">
                            {t.note} (พบ {t.count} ครั้ง)
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => fixTypo(t.wrong, t.correct)}
                          className="rounded-lg border border-[var(--ink)] bg-[var(--primary)] px-2.5 py-1 font-bold text-[var(--primary-ink)]"
                        >
                          แก้เลย
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-2xl border-2 border-[var(--ink)] bg-[var(--bg-canvas)] p-3.5">
                <div className="mb-2 font-bold">
                  คำที่ใช้ซ้ำบ่อยในตอนนี้ (3 ครั้งขึ้นไป)
                </div>
                {repeatHits.length === 0 ? (
                  <p className="text-[var(--ink-muted)]">
                    ยังไม่พบคำที่ใช้ซ้ำถี่เกินไป
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {repeatHits.map((r) => (
                      <span
                        key={r.word}
                        className="rounded-full border border-[var(--ink)] bg-[var(--bg-surface)] px-2.5 py-1 font-semibold"
                      >
                        {r.word} ({r.count}x)
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* Bottom Status Bar */}
      <footer className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 border-t-2 border-[var(--ink)] bg-[var(--bg-surface)] px-5 py-2 text-xs font-semibold">
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full border border-[var(--ink)] bg-[#34D399]" />
          {saveLabel}
        </span>
        <span>
          นับคำไทยแม่นยำ: {textStats.wordCount.toLocaleString("th-TH")} คำ •{" "}
          {textStats.charCount.toLocaleString("th-TH")} ตัวอักษร
        </span>
      </footer>
    </div>
  );
}
