"use client";

import Link from "next/link";
import { useState } from "react";
import { Feather, Check, Sparkles, BookOpen } from "lucide-react";
import { ThemeSwitcher } from "@/components/layout/ThemeSwitcher";

const DEMO_SYNONYMS = [
  "โกรธ",
  "ขุ่นเคือง",
  "ฉุนเฉียว",
  "เดือดดาล",
  "ปวดใจแกมโมโห",
];

const SIX_STEPS = [
  {
    num: "1",
    title: "แก่นเรื่องและคำโปรย",
    desc: "จดแนวเรื่อง โทนอารมณ์ คำโปรยดึงดูดคนอ่าน และตั้งเป้าหมายจำนวนตอนให้ชัดตั้งแต่ต้น",
  },
  {
    num: "2",
    title: "ตัวละครและผังความสัมพันธ์",
    desc: "สร้างโปรไฟล์ นิสัย ปมในอดีต และลากเส้นโยงความสัมพันธ์เป็นแผนผังที่ส่งออกเป็นรูปอวดคนอ่านได้",
  },
  {
    num: "3",
    title: "โลกและฉากหลัง",
    desc: "รวมสถานที่สำคัญ กฎของโลก ระบบพลัง และคำเฉพาะในเรื่องไว้ที่เดียวไม่ให้เขียนขัดกันเอง",
  },
  {
    num: "4",
    title: "โครงเรื่องและตัวติดตามปม",
    desc: "มาร์กไว้เลยว่าหยอดปมตอนไหนและจะเฉลยตอนไหน ระบบจะไปเตือนให้อัตโนมัติเมื่อถึงตอนนั้น",
  },
  {
    num: "5",
    title: "ไทม์ไลน์และมู้ดบอร์ด",
    desc: "เรียงลำดับเหตุการณ์เช็กวันเวลาให้เป๊ะ พร้อมเก็บรูปอ้างอิง เพลง และคลังบทพูดที่นึกออก",
  },
  {
    num: "6",
    title: "บอร์ดรายตอนและจุดทิ้งปม",
    desc: "วางแผนเหตุการณ์ทีละตอน ผูกตัวละครที่ออกฉาก และจดจุดทิ้งปมท้ายตอนให้คนอ่านอยากกดตอนต่อไป",
  },
];

export default function SplashPage() {
  const [selectedWord, setSelectedWord] = useState("โกรธ");
  const [copiedDemo, setCopiedDemo] = useState(false);
  const [billing, setBilling] = useState<"yearly" | "monthly">("yearly");

  const handleCopyDemo = () => {
    setCopiedDemo(true);
    setTimeout(() => setCopiedDemo(false), 1800);
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b-[2.2px] border-[var(--ink)] bg-[var(--bg-surface)]/95 backdrop-blur">
        <div className="mx-auto flex h-[74px] max-w-[1160px] items-center justify-between gap-4 px-5">
          <Link href="/" className="inline-flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-[13px] border-2 border-[var(--ink)] bg-[var(--primary)] shadow-[3px_3px_0_var(--shadow-hard)]">
              <Feather className="h-5 w-5 text-[var(--primary-ink)]" />
            </span>
            <span>
              <span className="font-display block text-xl font-bold leading-none">
                PlotSky
              </span>
              <span className="block text-xs font-medium text-[var(--ink-muted)]">
                สตูดิโอวางแผนนิยาย
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-semibold md:flex">
            <a href="#workflow" className="hover:text-[var(--primary)]">
              วิธีเตรียมนิยาย
            </a>
            <a href="#pricing" className="hover:text-[var(--primary)]">
              ราคา
            </a>
            <Link
              href="/novels/sample-sky/write/ch-18"
              className="hover:text-[var(--primary)]"
            >
              ลองหน้าเขียนจริง
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block">
              <ThemeSwitcher />
            </div>
            <Link
              href="/novels"
              className="cartoon-btn-primary px-4 py-2 text-sm"
            >
              เข้าสู่สตูดิโอ
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-[1160px] px-5 py-14 md:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-[0.95fr_1.15fr]">
          <div>
            <h1 className="font-display mb-5 text-4xl font-bold leading-tight md:text-5xl">
              วางพล็อต เก็บปม และเขียนนิยายให้จบเรื่องในหน้าเดียว
            </h1>
            <p className="mb-7 max-w-[50ch] text-base leading-relaxed text-[var(--ink-muted)] md:text-lg">
              พื้นที่ทำงานสีฟ้าสบายตาสำหรับนักเขียนนิยายออนไลน์ไทย เปิดดูการ์ดตัวละคร
              ปมที่ต้องเฉลย และคลังคำบรรยายภาษาไทยข้างหน้าเขียนได้ทันที
              โดยไม่ต้องสลับหน้าต่างไปมา
            </p>
            <div className="mb-6 flex flex-wrap gap-3.5">
              <Link
                href="/novels"
                className="cartoon-btn-primary inline-flex items-center gap-2 px-6 py-3 text-base"
              >
                <Sparkles className="h-4 w-4" />
                เริ่มวางพล็อตฟรี
              </Link>
              <Link
                href="/novels/sample-sky/dashboard"
                className="cartoon-btn-secondary inline-flex items-center gap-2 px-6 py-3 text-base"
              >
                <BookOpen className="h-4 w-4" />
                ลองเปิดนิยายตัวอย่าง
              </Link>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-[var(--ink-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-[var(--primary)]" />
                สร้างนิยายฟรี 2 เรื่อง ไม่ขังต้นฉบับ
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-[var(--primary)]" />
                เขียนเอง 100% ไม่มี AI แทรก
              </span>
            </div>
          </div>

          {/* Live Interactive Writer Desk Preview */}
          <div className="overflow-hidden rounded-[24px] border-[2.5px] border-[var(--ink)] bg-[var(--bg-surface)] shadow-[8px_8px_0_var(--shadow-hard)]">
            <div className="flex items-center justify-between border-b-2 border-[var(--ink)] bg-[var(--bg-tint)] px-4 py-3 text-xs font-bold">
              <div className="flex gap-1.5" aria-hidden="true">
                <span className="h-3 w-3 rounded-full border-[1.8px] border-[var(--ink)] bg-[#FDA4AF]" />
                <span className="h-3 w-3 rounded-full border-[1.8px] border-[var(--ink)] bg-[#FDE068]" />
                <span className="h-3 w-3 rounded-full border-[1.8px] border-[var(--ink)] bg-[#6EE7B7]" />
              </div>
              <span>ใต้ฟ้าสีครามกับนายคู่กัด — ตอนที่ 18</span>
              <span className="text-[var(--mint-ink)]">บันทึกแล้ว</span>
            </div>

            <div className="grid md:grid-cols-[1.25fr_0.85fr]">
              <div className="border-b-2 border-[var(--ink)] p-5 md:border-b-0 md:border-r-2">
                <div className="font-display mb-3 border-b-2 border-dashed border-[var(--bg-tint)] pb-2.5 text-lg font-bold">
                  ตอนที่ 18: กุญแจห้องเก็บของดาดฟ้า
                </div>
                <p className="text-[0.96rem] leading-8">
                  แสงแดดสีส้มยามเย็นสาดลอดช่องกระจกบานแคบ ฟ้าครามยืนหอบหายใจตรงกรอบประตู
                  เขารู้สึก{" "}
                  <span className="inline-block rounded-lg border-2 border-[var(--primary)] bg-[var(--bg-tint)] px-2 font-bold">
                    {selectedWord}
                  </span>{" "}
                  ขึ้นมาวูบหนึ่งที่อีกฝ่ายหนีมาไม่บอกกล่าว แต่เมื่อเห็นขอบตาแดงก่ำของภูผา
                  เสียงที่เอ่ยออกไปก็แผ่วลง
                </p>

                <div className="mt-4 rounded-2xl border-2 border-[var(--ink)] bg-[var(--bg-canvas)] p-3 shadow-[4px_4px_0_var(--shadow-hard)]">
                  <div className="mb-2 text-xs font-bold text-[var(--ink-muted)]">
                    ลองคลิกเปลี่ยนคำแทนคำว่า &quot;โกรธ&quot; ดูได้เลย:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {DEMO_SYNONYMS.map((word) => (
                      <button
                        key={word}
                        type="button"
                        onClick={() => setSelectedWord(word)}
                        className={`rounded-full border-[1.8px] border-[var(--ink)] px-3 py-1 text-xs font-semibold transition ${
                          selectedWord === word
                            ? "bg-[var(--primary)] text-[var(--primary-ink)]"
                            : "bg-[var(--bg-surface)] hover:bg-[var(--bg-tint)]"
                        }`}
                      >
                        {word}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <aside className="flex flex-col gap-3 bg-[var(--bg-canvas)]/70 p-4">
                <div className="rounded-2xl border-2 border-[var(--ink)] bg-[var(--sticky-bg)] p-3 text-xs shadow-[3px_3px_0_var(--sticky-border)]">
                  <strong className="mb-1 block text-[0.82rem]">
                    เตือนปมของตอนที่ 18
                  </strong>
                  อย่าลืมเฉลยเรื่องกุญแจห้องเก็บของที่หยอดไว้ในตอนที่ 4
                </div>

                <div className="rounded-2xl border-2 border-[var(--ink)] bg-[var(--bg-surface)] p-3 text-xs">
                  <span className="mb-2 block font-bold">ความสัมพันธ์ในฉากนี้</span>
                  <div className="flex items-center justify-between gap-2 text-center font-semibold">
                    <span className="rounded-xl border border-[var(--ink)] bg-[var(--bg-tint)] px-2.5 py-1.5">
                      ฟ้าคราม
                    </span>
                    <span className="rounded-full border border-[var(--ink)] bg-[var(--coral-bg)] px-2 py-0.5 text-[11px] text-[var(--coral-ink)]">
                      คู่กัดชมรม
                    </span>
                    <span className="rounded-xl border border-[var(--ink)] bg-[var(--coral-bg)] px-2.5 py-1.5">
                      ภูผา
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCopyDemo}
                  className={`mt-auto w-full rounded-xl border-2 border-[var(--ink)] px-3 py-2 text-xs font-bold shadow-[3px_3px_0_var(--shadow-hard)] transition ${
                    copiedDemo
                      ? "bg-[var(--mint-bg)] text-[var(--mint-ink)]"
                      : "bg-[var(--bg-surface)] hover:bg-[var(--bg-tint)]"
                  }`}
                >
                  {copiedDemo
                    ? "คัดลอกฟอร์แมตพร้อมวางแล้ว!"
                    : "คัดลอกไปลง ReadAWrite / Dek-D"}
                </button>
              </aside>
            </div>
          </div>
        </div>
      </section>

      {/* 6-Step Sequence */}
      <section id="workflow" className="mx-auto max-w-[1160px] px-5 py-16">
        <div className="mb-9 max-w-2xl">
          <h2 className="font-display mb-2.5 text-3xl font-bold">
            ไม่รู้จะเริ่มวางแผนนิยายจากตรงไหน ไล่ตาม 6 ขั้นนี้ได้เลย
          </h2>
          <p className="text-[var(--ink-muted)]">
            เราวางเช็กลิสต์นำทางให้ตั้งแต่นึกคำโปรยไปจนถึงแตกการ์ดรายตอน
            แต่คุณสามารถกระโดดข้ามไปจดส่วนที่นึกออกก่อนได้เสมอ
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SIX_STEPS.map((s) => (
            <article key={s.num} className="cartoon-card p-5">
              <div className="font-display mb-3.5 grid h-9 w-9 place-items-center rounded-[10px] border-2 border-[var(--ink)] bg-[var(--bg-tint)] text-base font-bold">
                {s.num}
              </div>
              <h3 className="font-display mb-1.5 text-lg font-bold">{s.title}</h3>
              <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
                {s.desc}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section
        id="pricing"
        className="border-y-[2.2px] border-[var(--ink)] bg-[var(--bg-surface)] py-16"
      >
        <div className="mx-auto max-w-[1160px] px-5">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display mb-2 text-3xl font-bold">
                เริ่มต้นฟรี เขียนจบเรื่องได้จริง
              </h2>
              <p className="text-[var(--ink-muted)]">
                รองรับ PromptPay QR ไม่ต้องใช้บัตรเครดิต และส่งออกต้นฉบับออกได้เสมอ
              </p>
            </div>
            <div className="inline-flex rounded-full border-2 border-[var(--ink)] bg-[var(--bg-tint)] p-1">
              <button
                type="button"
                onClick={() => setBilling("monthly")}
                className={`rounded-full px-4 py-1.5 text-sm font-bold ${
                  billing === "monthly"
                    ? "border-2 border-[var(--ink)] bg-[var(--primary)] text-[var(--primary-ink)]"
                    : ""
                }`}
              >
                รายเดือน
              </button>
              <button
                type="button"
                onClick={() => setBilling("yearly")}
                className={`rounded-full px-4 py-1.5 text-sm font-bold ${
                  billing === "yearly"
                    ? "border-2 border-[var(--ink)] bg-[var(--primary)] text-[var(--primary-ink)]"
                    : ""
                }`}
              >
                รายปี (ประหยัด 26%)
              </button>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-[0.85fr_1.15fr]">
            <div className="cartoon-card flex flex-col p-7">
              <h3 className="font-display text-xl font-bold">Free</h3>
              <p className="text-sm text-[var(--ink-muted)]">
                สำหรับนักเขียนมือใหม่ที่อยากเริ่มวางพล็อตให้เป็นระบบ
              </p>
              <div className="font-display my-4 text-4xl font-bold">
                0 ฿{" "}
                <span className="font-sans text-sm font-medium text-[var(--ink-muted)]">
                  / ตลอดชีพ
                </span>
              </div>
              <ul className="mb-7 flex-1 space-y-2.5 text-sm">
                <li>✓ สร้างนิยายได้สูงสุด 2 เรื่อง</li>
                <li>✓ วางแผนครบทั้ง 6 หมวดและหน้าเขียนจริง</li>
                <li>✓ คลังคำบรรยายพื้นฐานและตัวตรวจคำมักเขียนผิด</li>
                <li>✓ คลังคำโปรดส่วนตัว 50 คำ</li>
                <li>✓ คัดลอกลง ReadAWrite / Dek-D และ Export .md / .json</li>
              </ul>
              <Link
                href="/novels"
                className="cartoon-btn-secondary py-3 text-center text-sm"
              >
                เริ่มใช้งานฟรี
              </Link>
            </div>

            <div className="flex flex-col rounded-[24px] border-[2.5px] border-[var(--ink)] bg-[var(--bg-tint)] p-7 shadow-[8px_8px_0_var(--ink)]">
              <h3 className="font-display text-xl font-bold">Pro Writer</h3>
              <p className="text-sm text-[var(--ink-muted)]">
                สำหรับนักเขียนประจำ สายเปิดไหดอง และคนทำ E-book
              </p>
              <div className="font-display my-4 text-4xl font-bold">
                {billing === "yearly" ? "790 ฿" : "89 ฿"}{" "}
                <span className="font-sans text-sm font-medium text-[var(--ink-muted)]">
                  {billing === "yearly"
                    ? "/ ปี (เฉลี่ย 66 บาทต่อเดือน)"
                    : "/ เดือน (ยกเลิกเมื่อไหร่ก็ได้)"}
                </span>
              </div>
              <ul className="mb-6 flex-1 space-y-2.5 text-sm">
                <li>✓ สร้างนิยายได้ไม่จำกัดเรื่อง และพื้นที่รูปภาพ 3 GB</li>
                <li>✓ ปลดล็อกคลังศัพท์เฉพาะแนว (จีนโบราณ ราชาศัพท์ แฟนตาซี)</li>
                <li>✓ ตัวสแกนคำซ้ำทั้งตอนพร้อมไฮไลต์ และคลังคำโปรดไม่จำกัด</li>
                <li>✓ ส่งออกไฟล์ .docx และ .epub จัดหน้าพร้อมทำ E-book ขาย MEB</li>
                <li>✓ ส่งออกภาพการ์ดตัวละครและผังความสัมพันธ์คมชัดไร้ลายน้ำ</li>
                <li>✓ ประวัติเวอร์ชันย้อนหลัง 30 วัน และปรับสีธีมเองได้อิสระ</li>
              </ul>
              <Link
                href="/novels"
                className="cartoon-btn-primary py-3 text-center text-sm"
              >
                ทดลองใช้และอัปเกรด Pro ด้วย PromptPay
              </Link>
              <div className="mt-4 rounded-xl border-2 border-[var(--ink)] bg-[var(--sticky-bg)] px-4 py-2.5 text-xs font-semibold">
                ข้อเสนอช่วงเปิดตัว: Early Bird Lifetime จ่ายครั้งเดียว 1,290 ฿
                ใช้สิทธิ์ Pro ตลอดชีพ (จำกัด 100 สิทธิ์แรก)
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-3 px-5 py-7 text-xs text-[var(--ink-muted)]">
        <span>PlotSky — สตูดิโอวางแผนและแต่งนิยายสำหรับนักเขียนไทย</span>
        <span>ออกแบบเพื่อนักเขียนที่เขียนด้วยมือตัวเอง 100%</span>
      </footer>
    </div>
  );
}
