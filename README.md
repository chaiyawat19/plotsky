# PlotSky — สตูดิโอวางแผนและแต่งนิยายสำหรับนักเขียนไทย

เว็บแอปพลิเคชันแบบ All-in-One สำหรับนักเขียนนิยายออนไลน์ไทย (ReadAWrite / Dek-D / MEB) รวมการวางแผนนิยาย 6 หมวด, แผนผังความสัมพันธ์ตัวละคร, ตัวติดตามปมปริศนา, หน้าเขียนนิยายพร้อม Smart Sidebar และคลังคำนักเขียนภาษาไทย ในสไตล์ลายเส้นการ์ตูนสีฟ้าอ่อนสบายตา

## โครงสร้างเอกสารในโปรเจกต์ (`docs/`)

### 1. Product Strategy & UX Research
- `docs/01-user-research.md` — User Personas (3 กลุ่ม), Empathy Map Canvas, และ User Scenarios
- `docs/02-user-flow.md` — Mermaid User Flow Diagrams ทั้ง 5 เส้นทางหลัก
- `docs/03-business-model-and-pricing.md` — Business Model Canvas, กลยุทธ์ราคา Pro, จุดคุ้มทุน และตาราง Free vs Pro
- `docs/04-competitor-and-swot.md` — Competitor Analysis, SWOT Analysis และ TOWS Matrix

### 2. UI Design & Splash Page
- `docs/mockups/` — ภาพรวมหน้าจอหลัก 5 หน้าในรูปแบบไฟล์ SVG ลายเส้นการ์ตูนสีฟ้าอ่อน
- `docs/splash-page.html` — หน้า Splash Page แบบ Interactive (ลองเปลี่ยนธีมสีและลองเปลี่ยนคำไวพจน์ภาษาไทยได้ทันที)

### 3. System Architecture (`docs/architecture/`)
- `docs/architecture/01-frontend-and-backend-architecture.md` — Next.js App Router + Supabase + Plan/Quota Guard
- `docs/architecture/02-database-schema.md` — PostgreSQL DDL (15 ตาราง) + RLS Policies + Supabase Storage
- `docs/architecture/03-api-specification.md` — REST API Specification ครบ 9 กลุ่ม (35 Endpoints)
- `docs/architecture/04-api-sequence-diagrams.md` — Mermaid Sequence Diagrams ครบทุกเส้น API

## Tech Stack
- **Frontend:** Next.js (App Router), TypeScript, Tailwind CSS, Tiptap, React Flow, TanStack Query, Zustand
- **Backend & Database:** Next.js Route Handlers (`/api/v1`), Supabase (Auth, PostgreSQL + RLS, Storage)
- **Payments:** Stripe Thailand / Opn Payments (PromptPay QR & Card)
