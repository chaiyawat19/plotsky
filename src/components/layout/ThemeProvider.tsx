"use client";

import { useEffect } from "react";
import { useNovelStore } from "@/stores/useNovelStore";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useNovelStore((s) => s.theme);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  return <>{children}</>;
}
