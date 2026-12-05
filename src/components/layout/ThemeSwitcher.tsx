"use client";

import { useNovelStore, type ThemePreset } from "@/stores/useNovelStore";

const SWATCHES: Array<{ id: ThemePreset; label: string; color: string }> = [
  { id: "sky", label: "ธีมฟ้าอ่อน", color: "#39B0F5" },
  { id: "peach", label: "ธีมชมพูพีช", color: "#F4728C" },
  { id: "mint", label: "ธีมเขียวมิ้นต์", color: "#2CC58C" },
  { id: "night", label: "โหมดมืด", color: "#1D304A" },
];

export function ThemeSwitcher() {
  const theme = useNovelStore((s) => s.theme);
  const setTheme = useNovelStore((s) => s.setTheme);

  return (
    <div
      className="inline-flex items-center gap-2 rounded-full border-2 border-[var(--ink)] bg-[var(--bg-canvas)] px-2.5 py-1.5"
      role="group"
      aria-label="เลือกสีธีมหน้าเว็บ"
    >
      {SWATCHES.map((s) => {
        const active = theme === s.id;
        return (
          <button
            key={s.id}
            type="button"
            onClick={() => setTheme(s.id)}
            aria-label={s.label}
            aria-pressed={active}
            title={s.label}
            style={{ backgroundColor: s.color }}
            className={`h-5 w-5 rounded-full border-2 border-[var(--ink)] transition-transform ${
              active ? "scale-115 ring-2 ring-[var(--bg-surface)] ring-offset-1 ring-offset-[var(--ink)]" : "hover:scale-110"
            }`}
          />
        );
      })}
    </div>
  );
}
