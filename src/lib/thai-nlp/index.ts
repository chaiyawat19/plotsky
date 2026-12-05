/**
 * Thai-native word & character counting using Intl.Segmenter,
 * plus common Thai novel typo & repetition scanning.
 */

export interface ThaiTextStats {
  wordCount: number;
  charCount: number;
  charNoSpaceCount: number;
}

export function countThaiText(text: string): ThaiTextStats {
  const trimmed = text.trim();
  if (!trimmed) {
    return { wordCount: 0, charCount: 0, charNoSpaceCount: 0 };
  }

  let wordCount = 0;
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segmenter = new Intl.Segmenter("th", { granularity: "word" });
    for (const seg of segmenter.segment(trimmed)) {
      if (seg.isWordLike) {
        wordCount += 1;
      }
    }
  } else {
    wordCount = trimmed.split(/\s+/).filter(Boolean).length;
  }

  return {
    wordCount,
    charCount: trimmed.length,
    charNoSpaceCount: trimmed.replace(/\s+/g, "").length,
  };
}

export interface TypoHit {
  wrong: string;
  correct: string;
  note: string;
  count: number;
}

export interface RepetitionHit {
  word: string;
  count: number;
}

export const COMMON_THAI_TYPOS: Array<{ wrong: string; correct: string; note: string }> = [
  { wrong: "สังเกตุ", correct: "สังเกต", note: "ไม่มีสระอุที่ ต" },
  { wrong: "โอกาศ", correct: "โอกาส", note: "สะกดด้วย ส เสือ" },
  { wrong: "กังวน", correct: "กังวล", note: "สะกดด้วย ล ลิง" },
  { wrong: "รสชาด", correct: "รสชาติ", note: "สะกดด้วย ติ" },
  { wrong: "อนุญาติ", correct: "อนุญาต", note: "ไม่มีสระอิที่ ต" },
  { wrong: "ผูกพันธ์", correct: "ผูกพัน", note: "ไม่มี ธ การันต์" },
  { wrong: "ซื่อสัตว์", correct: "ซื่อสัตย์", note: "สะกดด้วย สัตย์" },
  { wrong: "นะค่ะ", correct: "นะคะ", note: "คำลงท้าย 'นะคะ' ไม่มีไม้เอก" },
  { wrong: "ใว้", correct: "ไว้", note: "ใช้ไม้มลาย (ไ)" },
  { wrong: "ปรากฎ", correct: "ปรากฏ", note: "ใช้ ฏ ปฏัก" },
  { wrong: "อารมณ์เสีย", correct: "อารมณ์เสีย", note: "" },
].filter((t) => t.wrong !== t.correct);

export function scanThaiTypos(text: string): TypoHit[] {
  const hits: TypoHit[] = [];
  for (const item of COMMON_THAI_TYPOS) {
    const regex = new RegExp(item.wrong, "g");
    const matches = text.match(regex);
    if (matches && matches.length > 0) {
      hits.push({
        wrong: item.wrong,
        correct: item.correct,
        note: item.note,
        count: matches.length,
      });
    }
  }
  return hits;
}

const THAI_STOP_WORDS = new Set([
  "ที่", "และ", "ใน", "ของ", "จะ", "ได้", "เป็น", "มี", "ไม่", "ให้", "ก็",
  "ว่า", "กับ", "ไป", "มา", "อยู่", "แล้ว", "แต่", "เขา", "เธอ", "ฉัน", "นาย",
  "นี้", "นั้น", "อย่าง", "เมื่อ", "จน", "จาก", "ถึง", "เพราะ", "หรือ", "ยัง",
  "คน", "ตัว", "ความ", "การ", "ทำ", "อัน", "ซึ่ง", "เพื่อ", "จึง", "เลย",
]);

export function scanThaiRepetitions(text: string, minCount = 3): RepetitionHit[] {
  const counts = new Map<string, number>();
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segmenter = new Intl.Segmenter("th", { granularity: "word" });
    for (const seg of segmenter.segment(text)) {
      if (!seg.isWordLike) continue;
      const w = seg.segment.trim();
      if (w.length < 3 || THAI_STOP_WORDS.has(w)) continue;
      counts.set(w, (counts.get(w) ?? 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .filter(([, count]) => count >= minCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([word, count]) => ({ word, count }));
}

export function formatForReadAWrite(plainText: string): string {
  return plainText
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .join("\n\n");
}
