import { NextRequest, NextResponse } from "next/server";
import { CURATED_WORD_BANK } from "@/lib/thai-nlp/wordBank";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim();
  const category = (searchParams.get("category") ?? "").trim();

  let results = CURATED_WORD_BANK;
  if (category) {
    results = results.filter((item) => item.category === category);
  }
  if (q) {
    results = results.filter(
      (item) =>
        item.baseWord.includes(q) ||
        item.categoryLabel.includes(q) ||
        item.alternatives.some((a) => a.word.includes(q))
    );
  }

  return NextResponse.json({
    data: results,
    meta: { total: results.length },
  });
}
