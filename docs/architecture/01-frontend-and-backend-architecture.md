# 01. Frontend & Backend Architecture (PlotSky)

เอกสารฉบับนี้อธิบายสถาปัตยกรรมระบบโดยรวมของ **PlotSky** ทั้งฝั่ง **Frontend (Next.js App Router)** และฝั่ง **Backend (Next.js Route Handlers + Supabase + Payment Gateway)** เพื่อเป็นพิมพ์เขียวมาตรฐานสำหรับการพัฒนา

---

## 1. High-Level System Architecture

```mermaid
flowchart TB
    subgraph Client["Client Layer (Desktop & Mobile Browser / PWA)"]
        UI["Next.js React UI\n(Tailwind + CSS Variable Themes)"]
        Editor["Writing Studio\n(Tiptap + Thai Word Counter)"]
        Graph["Relationship Map\n(React Flow + Image Export)"]
        Cache["Client State\n(TanStack Query + Zustand)"]
    end

    subgraph EdgeApp["Application Layer (Vercel — Next.js App Router)"]
        MW["Middleware\n(Supabase SSR Session Refresh)"]
        SSR["Server Components\n(Public SEO /words & Protected Pages)"]
        API["REST API Route Handlers\n(/api/v1/* + Zod Validation)"]
        Guard["Plan & Quota Guard\n(Free vs Pro / Storage / Vault)"]
        ExportSvc["Export Generator\n(.md / .json / .docx / .epub)"]
    end

    subgraph DataLayer["Backend-as-a-Service (Supabase)"]
        Auth["Supabase Auth\n(Email/Password + Google OAuth)"]
        DB["PostgreSQL Database\n(15 Tables + RLS + Triggers)"]
        Storage["Supabase Storage\n(Bucket: novel-assets)"]
    end

    subgraph External["External Services"]
        Pay["Payment Gateway\n(Stripe Thailand / Opn PromptPay)"]
    end

    UI --> Cache
    Editor --> Cache
    Graph --> Cache
    Cache --> MW
    MW --> SSR
    MW --> API
    SSR --> DB
    API --> Guard
    Guard --> DB
    API --> Storage
    API --> ExportSvc
    UI --> Auth
    API --> Pay
    Pay -- "Signed Webhook" --> API
```

---

## 2. Frontend Architecture (Next.js App Router + TypeScript)

### โครงสร้างโฟลเดอร์โปรเจกต์ (`src/`)

```text
src/
├── app/
│   ├── (public)/                        # หน้าสาธารณะ + SEO
│   │   ├── page.tsx                     # Splash / Landing Page
│   │   ├── login/page.tsx               # เข้าสู่ระบบ / สมัครสมาชิก
│   │   ├── pricing/page.tsx             # แพ็กเกจ Free vs Pro + PromptPay
│   │   └── words/page.tsx               # คลังคำศัพท์ภาษาไทยสาธารณะ (SEO Traffic)
│   ├── (app)/                           # หน้าใช้งานจริง (ต้องล็อกอิน)
│   │   ├── layout.tsx                   # App Shell + Theme Provider + Mobile Quick Capture FAB
│   │   ├── novels/page.tsx              # ชั้นวางนิยาย (My Novels + Sample Novel CTA)
│   │   ├── novels/[novelId]/
│   │   │   ├── layout.tsx               # Novel Sidebar (7 หมวด + Writing Studio)
│   │   │   ├── dashboard/page.tsx       # Hybrid Checklist 6 ขั้น + Writing Streak + Inbox
│   │   │   ├── concept/page.tsx         # 1. แก่นเรื่องและคำโปรย
│   │   │   ├── characters/page.tsx      # 2. ตัวละคร + แผนผังความสัมพันธ์ (React Flow)
│   │   │   ├── world/page.tsx           # 3. โลกและฉากหลัง + ศัพท์เฉพาะในเรื่อง
│   │   │   ├── plots/page.tsx           # 4. โครงเรื่อง + ตัวติดตามปมปริศนา
│   │   │   ├── timeline/page.tsx        # 5. ไทม์ไลน์ + มู้ดบอร์ด/คลังอ้างอิง
│   │   │   ├── chapters/page.tsx        # 6. บอร์ดวางแผนรายตอน (Drag & Drop)
│   │   │   └── write/[chapterId]/page.tsx # Writing Studio + Smart Sidebar + Word Toolkit
│   │   ├── word-bank/page.tsx           # หน้าคลังคำนักเขียนเต็มจอ + คลังคำโปรดส่วนตัว
│   │   └── settings/page.tsx            # ตั้งค่าบัญชี, ธีมสี, แพ็กเกจ Pro
│   └── api/v1/                          # Backend REST API Route Handlers (ดูไฟล์ 03)
├── components/
│   ├── ui/                              # Cartoon-line-art primitives (Button, Card, Modal, Badge)
│   ├── layout/                          # Sidebar, Topbar, ThemeSwitcher, QuickCaptureModal
│   ├── characters/                      # RelationshipCanvas, CharacterNode, ProfileDrawer
│   ├── chapters/                        # ChapterCorkboard, PlotTrackerTable
│   ├── studio/                          # TiptapEditor, SynonymPopover, SmartSidebar, ReadAWriteCopyBtn
│   └── words/                           # CuratedWordBrowser, PersonalVaultList, ScanResultPanel
├── hooks/                               # TanStack Query hooks (useNovels, useStudio, useAutoSave)
├── stores/                              # Zustand stores (useThemeStore, useStudioUiStore)
└── lib/
    ├── supabase/                        # client.ts (browser), server.ts (SSR), admin.ts (webhook)
    ├── thai-nlp/                        # wordCounter.ts (Intl.Segmenter), scanner.ts (typos/repeats)
    ├── export/                          # readawriteFormatter.ts, docxBuilder.ts, epubBuilder.ts
    ├── guards/                          # planGuard.ts (ตรวจสอบสิทธิ์ Free/Pro ฝั่ง Server)
    └── validators/                      # Zod schemas สำหรับ Request Body ทุกเส้น API
```

### การจัดการ State & Performance ฝั่ง Frontend
1. **Server State (TanStack Query):** แคชข้อมูลนิยาย ตัวละคร ตอน และคลังคำศัพท์ ทำ Optimistic Update เวลาติ๊กเช็กลิสต์ ลากการ์ดสลับตอน หรือลากตำแหน่งตัวละครบน React Flow
2. **UI State (Zustand):** เก็บสถานะที่เปลี่ยนบ่อยเฉพาะหน้าจอ เช่น แท็บที่เปิดใน Smart Sidebar, โหมด Focus Mode, ธีมสีปัจจุบัน
3. **Debounced Auto-save (หน้า Writing Studio):**
   - เมื่อผู้ใช้หยุดพิมพ์ **1.5 วินาที** (หรือกด `Ctrl+S`) จะยิง `PUT /api/v1/chapters/:chapterId/content`
   - แสดงสถานะมุมซ้ายล่างชัดเจน: `กำลังพิมพ์...` → `กำลังบันทึก...` → `บันทึกบน Cloud แล้ว`
   - ป้องกันปิดแท็บขณะยังไม่ได้บันทึกด้วย `beforeunload` event
4. **ตัวนับคำภาษาไทยแม่นยำ (`Intl.Segmenter`):**
   - ใช้ `new Intl.Segmenter('th', { granularity: 'word' })` ตัดคำภาษาไทยได้แม่นยำทั้งฝั่ง Browser (Real-time) และฝั่ง Server (ตอนบันทึกสถิติ) โดยไม่เพิ่มขนาด Bundle
5. **ระบบ Theme CSS Variables (Zero-Flash):**
   - บันทึกค่า `theme_config` ทั้งใน `localStorage` (อ่านก่อน Paint ผ่าน inline script ใน `<head>`) และซิงก์ลง `profiles.theme_config` ใน Supabase เพื่อให้ข้ามเครื่องแล้วได้ธีมเดิมทันที

---

## 3. Backend Architecture (Next.js Route Handlers + Supabase)

### ชั้นการป้องกันและลำดับการทำงานของทุก Request (Request Pipeline)

```mermaid
flowchart LR
    Req["HTTP Request"] --> MW["1. Next.js Middleware\n(Refresh Supabase Cookie)"]
    MW --> AuthChk["2. Auth Check\n(supabase.auth.getUser)"]
    AuthChk --> Zod["3. Zod Schema Validation\n(Validate Params/Body)"]
    Zod --> Guard["4. Plan & Quota Guard\n(Check profiles.plan & Limits)"]
    Guard --> Logic["5. Domain Logic & Query\n(Postgres + RLS)"]
    Logic --> Res["6. Standard JSON Response"]
```

### กฎ Plan & Quota Guard ฝั่ง Server (`src/lib/guards/planGuard.ts`)

| Guard Function | เงื่อนไขสำหรับ `free` | เงื่อนไขสำหรับ `pro` / `lifetime` | Error Code เมื่อไม่ผ่าน |
|---|---|---|---|
| `assertNovelQuota(userId)` | นับ `novels` ที่ไม่ใช่ Sample ≤ 2 เรื่อง | ไม่จำกัด | `403 PLAN_LIMIT_NOVELS` |
| `assertVaultQuota(userId)` | นับ `personal_words` ≤ 50 คำ | ไม่จำกัด | `403 PLAN_LIMIT_VAULT` |
| `assertStorageQuota(userId, size)` | `storage_used_bytes + size` ≤ 50 MB | ≤ 3 GB | `403 PLAN_LIMIT_STORAGE` |
| `assertProFeature(userId, feature)` | บล็อกฟีเจอร์: `genre_words`, `repetition_scan`, `export_docx`, `export_epub`, `custom_theme` | อนุญาตทั้งหมด | `403 PRO_REQUIRED` |
| `getRevisionRetentionDays(plan)` | คืนค่า `3` วัน | คืนค่า `30` วัน | (กรองใน Query) |

### มาตรฐาน JSON Response & Error Format

**กรณีสำเร็จ (200 / 201):**
```json
{
  "data": { "...": "..." },
  "meta": { "total": 18 }
}
```

**กรณีผิดพลาด (400 / 401 / 403 / 404 / 500):**
```json
{
  "error": {
    "code": "PLAN_LIMIT_NOVELS",
    "message": "แพ็กเกจ Free สร้างนิยายได้สูงสุด 2 เรื่อง อัปเกรดเป็น Pro เพื่อสร้างไม่จำกัด",
    "upgradeRequired": true
  }
}
```

### ความปลอดภัย (Security Baseline)
- **Defense-in-Depth:** ตรวจสอบ `auth.getUser()` ในทุก API Route **และ** เปิด PostgreSQL RLS บนทุกตารางของ Supabase
- **Webhook Security:** เส้น `POST /api/v1/billing/webhook` ตรวจสอบลายเซ็น HMAC Signature ของ Payment Gateway เสมอ และใช้ `SUPABASE_SERVICE_ROLE_KEY` เฉพาะใน Route นี้เท่านั้นเพื่ออัปเดตตาราง `subscriptions` และ `profiles.plan`
- **Signed Upload URLs:** การอัปโหลดรูปไม่ส่งไฟล์ผ่าน Next.js Server โดยตรง แต่ขอ Signed URL จาก `POST /api/v1/uploads/sign` เพื่ออัปโหลดตรงเข้า Supabase Storage (ช่วยประหยัด Bandwidth และเลี่ยง Serverless Payload Limit 4.5 MB ของ Vercel)
