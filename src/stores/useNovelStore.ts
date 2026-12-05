"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ThemePreset = "sky" | "peach" | "mint" | "night";

export interface CharacterItem {
  id: string;
  novelId: string;
  name: string;
  role: string;
  ageLabel: string;
  personality: string;
  backstory: string;
  catchphrase: string;
  badgeColor: string;
  x: number;
  y: number;
}

export interface RelationshipItem {
  id: string;
  novelId: string;
  sourceId: string;
  targetId: string;
  label: string;
  color: string;
  isDashed?: boolean;
}

export interface PlotThreadItem {
  id: string;
  novelId: string;
  title: string;
  description: string;
  status: "open" | "developing" | "resolved";
  setupChapterNumber: number;
  resolveChapterNumber: number;
}

export interface ChapterItem {
  id: string;
  novelId: string;
  chapterNumber: number;
  actLabel: string;
  title: string;
  outlineSummary: string;
  cliffhanger: string;
  status: "outline" | "drafting" | "completed" | "published";
  characterIds: string[];
  contentHtml: string;
  wordCount: number;
}

export interface QuickNoteItem {
  id: string;
  novelId: string;
  tag: "quote" | "scene" | "word";
  content: string;
  createdAt: string;
}

export interface NovelItem {
  id: string;
  title: string;
  logline: string;
  genre: string;
  tone: string;
  targetChapters: number;
  targetWordsPerChapter: number;
  isSample?: boolean;
}

export interface PersonalWordItem {
  id: string;
  word: string;
  note: string;
}

interface NovelStoreState {
  theme: ThemePreset;
  setTheme: (theme: ThemePreset) => void;

  novels: NovelItem[];
  characters: CharacterItem[];
  relationships: RelationshipItem[];
  plots: PlotThreadItem[];
  chapters: ChapterItem[];
  quickNotes: QuickNoteItem[];
  personalWords: PersonalWordItem[];

  addNovel: (novel: Omit<NovelItem, "id">) => string;
  updateChapterContent: (chapterId: string, html: string, wordCount: number) => void;
  updateCharacterPosition: (charId: string, x: number, y: number) => void;
  togglePlotStatus: (plotId: string) => void;
  addQuickNote: (novelId: string, tag: QuickNoteItem["tag"], content: string) => void;
  addPersonalWord: (word: string, note: string) => void;
  removePersonalWord: (id: string) => void;
}

const SAMPLE_NOVEL_ID = "sample-sky";

const INITIAL_NOVELS: NovelItem[] = [
  {
    id: SAMPLE_NOVEL_ID,
    title: "ใต้ฟ้าสีครามกับนายคู่กัด",
    logline:
      "เมื่อประธานชมรมดาราศาสตร์สุดเนี้ยบ ต้องมาแบ่งห้องชมรมกับนักวาดการ์ตูนจอมป่วน ท่ามกลางความลับเมื่อสามปีก่อนที่กำลังจะถูกเปิดเผย",
    genre: "โรแมนซ์วัยรุ่น",
    tone: "Feel-good / อบอุ่นปนลุ้นปม",
    targetChapters: 25,
    targetWordsPerChapter: 2000,
    isSample: true,
  },
];

const INITIAL_CHARACTERS: CharacterItem[] = [
  {
    id: "char-sky",
    novelId: SAMPLE_NOVEL_ID,
    name: "ฟ้าคราม",
    role: "พระเอก (ประธานชมรมดาราศาสตร์)",
    ageLabel: "อายุ 21",
    personality: "เจ้าระเบียบ ปากแข็ง แต่แอบใจดีและจำรายละเอียดเก่ง",
    backstory: "กลัวการผิดสัญญาเพราะเคยทำกล่องของขวัญวัยเด็กหาย",
    catchphrase: "กฎของชมรมมีไว้ให้ทำตาม ไม่ใช่ให้ต่อรอง",
    badgeColor: "#38BDF8",
    x: 60,
    y: 70,
  },
  {
    id: "char-phupa",
    novelId: SAMPLE_NOVEL_ID,
    name: "ภูผา",
    role: "ตัวเอกร่วม (นักวาดการ์ตูนชมรมศิลปะ)",
    ageLabel: "อายุ 20",
    personality: "ร่าเริง ขี้แกล้ง อ่านความรู้สึกคนรอบข้างเก่ง",
    backstory: "เก็บความลับเรื่องกุญแจห้องเก็บของและภาพวาดเมื่อ 3 ปีก่อน",
    catchphrase: "เครียดมากเดี๋ยวหน้าแก่ก่อนดูดาวตกนะประธาน",
    badgeColor: "#FB7185",
    x: 420,
    y: 70,
  },
  {
    id: "char-ploy",
    novelId: SAMPLE_NOVEL_ID,
    name: "พลอย",
    role: "รองประธานชมรม (เพื่อนสนิท)",
    ageLabel: "อายุ 21",
    personality: "สายชงอันดับ 1 ช่างสังเกตและรักเพื่อนมาก",
    backstory: "คอยอยู่ข้างฟ้าครามมาตั้งแต่ปีหนึ่ง",
    catchphrase: "ปากบอกรำคาญ แต่ซื้อร่มลายเมฆให้เขาทำไมก่อน",
    badgeColor: "#34D399",
    x: 110,
    y: 310,
  },
  {
    id: "char-mew",
    novelId: SAMPLE_NOVEL_ID,
    name: "พี่มิว",
    role: "รุ่นพี่ศิษย์เก่า (ตัวแปรสำคัญ)",
    ageLabel: "อายุ 24",
    personality: "สุขุม ลึกลับ พูดน้อยแต่กุมความจริงไว้ทั้งหมด",
    backstory: "อยู่ในเหตุการณ์ที่ท้องฟ้าจำลองเมื่อ 3 ปีก่อน",
    catchphrase: "บางเรื่องถ้าไม่พูดตอนนี้ ก็อาจสายเกินไป",
    badgeColor: "#FBBF24",
    x: 440,
    y: 310,
  },
];

const INITIAL_RELATIONSHIPS: RelationshipItem[] = [
  {
    id: "rel-1",
    novelId: SAMPLE_NOVEL_ID,
    sourceId: "char-sky",
    targetId: "char-phupa",
    label: "คู่กัดชมรม ♥",
    color: "#FB7185",
  },
  {
    id: "rel-2",
    novelId: SAMPLE_NOVEL_ID,
    sourceId: "char-sky",
    targetId: "char-ploy",
    label: "เพื่อนสนิท",
    color: "#38BDF8",
  },
  {
    id: "rel-3",
    novelId: SAMPLE_NOVEL_ID,
    sourceId: "char-phupa",
    targetId: "char-mew",
    label: "กุมความลับในอดีต",
    color: "#F59E0B",
    isDashed: true,
  },
  {
    id: "rel-4",
    novelId: SAMPLE_NOVEL_ID,
    sourceId: "char-ploy",
    targetId: "char-phupa",
    label: "แอบเชียร์ห่างๆ",
    color: "#34D399",
  },
];

const INITIAL_PLOTS: PlotThreadItem[] = [
  {
    id: "plot-key",
    novelId: SAMPLE_NOVEL_ID,
    title: "กุญแจห้องเก็บของดาดฟ้า",
    description: "ใครเป็นคนเก็บกุญแจสำรองและซ่อนกล่องของขวัญผูกโบว์สีฟ้าไว้",
    status: "developing",
    setupChapterNumber: 4,
    resolveChapterNumber: 18,
  },
  {
    id: "plot-sketch",
    novelId: SAMPLE_NOVEL_ID,
    title: "ภาพวาดเด็กผู้ชายในสมุดสเก็ตช์",
    description: "ความจริงที่ว่าภูผาเคยเจอฟ้าครามที่ท้องฟ้าจำลองเมื่อ 3 ปีก่อน",
    status: "open",
    setupChapterNumber: 2,
    resolveChapterNumber: 21,
  },
  {
    id: "plot-umbrella",
    novelId: SAMPLE_NOVEL_ID,
    title: "ร่มสีฟ้าลายเมฆที่หายไป",
    description: "ฟ้าครามแอบเอาร่มไปคืนที่ล็อกเกอร์ภูผาตั้งแต่วันรับน้อง",
    status: "resolved",
    setupChapterNumber: 1,
    resolveChapterNumber: 12,
  },
];

const INITIAL_CHAPTERS: ChapterItem[] = [
  {
    id: "ch-16",
    novelId: SAMPLE_NOVEL_ID,
    chapterNumber: 16,
    actLabel: "องก์ที่ 2",
    title: "ฝนตกในคืนดูดาว",
    outlineSummary: "ฟ้าครามติดฝนบนดาดฟ้ากับภูผา ภูผาเผลอทำสมุดสเก็ตช์หล่นเปิดจนเห็นรูปวาดเมื่อ 3 ปีก่อน",
    cliffhanger: "ฟ้าครามถามตรงๆ ว่า 'นายรู้จักฉันมาก่อนใช่ไหม?'",
    status: "published",
    characterIds: ["char-sky", "char-phupa"],
    contentHtml: "<p>เม็ดฝนโปรยปรายลงมากระทบหลังคาสังกะสีเหนือดาดฟ้า...</p>",
    wordCount: 2180,
  },
  {
    id: "ch-17",
    novelId: SAMPLE_NOVEL_ID,
    chapterNumber: 17,
    actLabel: "องก์ที่ 2",
    title: "คำโกหกของคนใจดี",
    outlineSummary: "ภูผาเปลี่ยนเรื่อง พี่มิวปรากฏตัวที่หน้าตึกชมรม พลอยสังเกตเห็นท่าทีแปลกๆ",
    cliffhanger: "กุญแจห้องเก็บของดาดฟ้าหายไปจากโต๊ะประธาน!",
    status: "completed",
    characterIds: ["char-sky", "char-phupa", "char-ploy", "char-mew"],
    contentHtml: "<p>เช้าวันจันทร์บรรยากาศในห้องชมรมเงียบผิดปกติ...</p>",
    wordCount: 2310,
  },
  {
    id: "ch-18",
    novelId: SAMPLE_NOVEL_ID,
    chapterNumber: 18,
    actLabel: "องก์ที่ 2",
    title: "กุญแจห้องเก็บของดาดฟ้า",
    outlineSummary: "ฟ้าครามตามหาภูผาจนเจอที่ห้องเก็บของ เฉลยความจริงเรื่องกล่องของขวัญวัยเด็ก",
    cliffhanger: "ประตูห้องเก็บของถูกล็อกมาจากข้างนอก!",
    status: "drafting",
    characterIds: ["char-sky", "char-phupa"],
    contentHtml:
      "<p>แสงแดดสีส้มยามเย็นสาดลอดช่องกระจกบานแคบของห้องเก็บของบนชั้นดาดฟ้า ฝุ่นผงสีทองลอยคว้างอยู่ในอากาศราวกับเศษดาวที่ร่วงหล่นลงมา ฟ้าครามยืนหอบหายใจอยู่ตรงกรอบประตู สายตาคมจับจ้องไปยังแผ่นหลังของคนที่นั่งกอดเข่าอยู่ข้างกล่องกระดาษใบเก่า</p><p>เขารู้สึกโกรธขึ้นมาวูบหนึ่งที่อีกฝ่ายหนีมาไม่บอกกล่าว แต่เมื่อเขาสังเกตุเห็นขอบตาแดงก่ำของภูผา เสียงที่เอ่ยออกไปก็แผ่วลงทันที</p><p>\"นายแอบเอากุญแจห้องนี้ไปตั้งแต่เมื่อไหร่ ภูผา\"</p>",
    wordCount: 112,
  },
  {
    id: "ch-19",
    novelId: SAMPLE_NOVEL_ID,
    chapterNumber: 19,
    actLabel: "องก์ที่ 2",
    title: "ติดอยู่ด้วยกันจนเช้า",
    outlineSummary: "แบตมือถือหมดทั้งคู่ ฉากเปิดใจสุดอบอุ่นใต้ช่องแสงดาว",
    cliffhanger: "พลอยมาเปิดประตูเจอทั้งคู่นอนพิงกันพอดี",
    status: "outline",
    characterIds: ["char-sky", "char-phupa", "char-ploy"],
    contentHtml: "<p></p>",
    wordCount: 0,
  },
];

export const useNovelStore = create<NovelStoreState>()(
  persist(
    (set) => ({
      theme: "sky",
      setTheme: (theme) => set({ theme }),

      novels: INITIAL_NOVELS,
      characters: INITIAL_CHARACTERS,
      relationships: INITIAL_RELATIONSHIPS,
      plots: INITIAL_PLOTS,
      chapters: INITIAL_CHAPTERS,
      quickNotes: [
        {
          id: "qn-1",
          novelId: SAMPLE_NOVEL_ID,
          tag: "quote",
          content: "\"ถ้านายกล้าทิ้งฉันไว้บนดาดฟ้าอีกที ฉันจะเอาสมุดสเก็ตช์ไปซ่อน!\"",
          createdAt: "วันนี้ 14:20",
        },
        {
          id: "qn-2",
          novelId: SAMPLE_NOVEL_ID,
          tag: "scene",
          content: "ไอเดียฉากฝนตก: ให้ฟ้าครามยื่นร่มสีฟ้าลายเมฆที่แอบซื้อไว้ให้ภูผา",
          createdAt: "เมื่อวาน 22:15",
        },
      ],
      personalWords: [
        { id: "pw-1", word: "อาบไล้", note: "ใช้กับแสงแดดหรือแสงจันทร์" },
        { id: "pw-2", word: "สลัวราง", note: "บรรยากาศแสงน้อย/ลึกลับ" },
        { id: "pw-3", word: "พร่างพราว", note: "ดวงดาวหรือน้ำตาคลอ" },
      ],

      addNovel: (novel) => {
        const id = `novel-${Date.now()}`;
        set((state) => ({
          novels: [{ ...novel, id }, ...state.novels],
          chapters: [
            ...state.chapters,
            {
              id: `ch-${Date.now()}`,
              novelId: id,
              chapterNumber: 1,
              actLabel: "องก์ที่ 1",
              title: "บทนำ",
              outlineSummary: "เปิดเรื่องแนะนำตัวละครหลักและบรรยากาศของโลกนิยาย",
              cliffhanger: "",
              status: "outline",
              characterIds: [],
              contentHtml: "<p></p>",
              wordCount: 0,
            },
          ],
        }));
        return id;
      },

      updateChapterContent: (chapterId, html, wordCount) =>
        set((state) => ({
          chapters: state.chapters.map((ch) =>
            ch.id === chapterId
              ? { ...ch, contentHtml: html, wordCount, status: ch.status === "outline" ? "drafting" : ch.status }
              : ch
          ),
        })),

      updateCharacterPosition: (charId, x, y) =>
        set((state) => ({
          characters: state.characters.map((c) =>
            c.id === charId ? { ...c, x, y } : c
          ),
        })),

      togglePlotStatus: (plotId) =>
        set((state) => ({
          plots: state.plots.map((p) => {
            if (p.id !== plotId) return p;
            const next =
              p.status === "open"
                ? "developing"
                : p.status === "developing"
                  ? "resolved"
                  : "open";
            return { ...p, status: next };
          }),
        })),

      addQuickNote: (novelId, tag, content) =>
        set((state) => ({
          quickNotes: [
            {
              id: `qn-${Date.now()}`,
              novelId,
              tag,
              content,
              createdAt: "เมื่อสักครู่",
            },
            ...state.quickNotes,
          ],
        })),

      addPersonalWord: (word, note) =>
        set((state) => ({
          personalWords: [
            { id: `pw-${Date.now()}`, word, note },
            ...state.personalWords,
          ],
        })),

      removePersonalWord: (id) =>
        set((state) => ({
          personalWords: state.personalWords.filter((w) => w.id !== id),
        })),
    }),
    {
      name: "plotsky-local-store-v1",
    }
  )
);
