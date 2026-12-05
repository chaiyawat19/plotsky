# 03. Complete REST API Specification (`/api/v1`)

เอกสารฉบับนี้ระบุสเปก **เส้น API ทั้งหมด (35 Endpoints แบ่งเป็น 9 กลุ่ม)** บน Next.js App Router (`src/app/api/v1/...`) พร้อม Auth/Plan Guard, Request Payload, Response JSON และ Error Codes

> **Auth Convention:** ทุกเส้น API ยกเว้นที่ระบุว่า `Public` หรือ `Webhook` ต้องมี Supabase Session Cookie ที่ผ่าน `supabase.auth.getUser()` มิฉะนั้นจะคืน `401 UNAUTHORIZED`

---

## กลุ่มที่ 1: Auth & Profile (3 เส้น)

| # | Method | Endpoint | Auth / Guard | หน้าที่ |
|---|---|---|---|---|
| 1.1 | `GET` | `/api/v1/auth/callback` | Public (OAuth Code) | รับ `code` จาก Google OAuth / Email Confirm, แลก Session Cookie และสร้างแถว `profiles` อัตโนมัติถ้ายังไม่มี |
| 1.2 | `GET` | `/api/v1/me` | Auth | ดึงข้อมูลโปรไฟล์, `plan`, `theme_config`, `storage_used_bytes`, `writing_streak` และรายการธีมที่ซื้อแล้ว |
| 1.3 | `PATCH` | `/api/v1/me/preferences` | Auth (+ `custom_theme` Pro Guard) | อัปเดต `display_name`, `avatar_url`, `theme_config` (ตรวจสิทธิ์ถ้าเลือก `customPrimary` หรือชุดธีมที่ยังไม่ได้ซื้อ) |

**ตัวอย่าง Request (`PATCH /api/v1/me/preferences`):**
```json
{
  "display_name": "น้องมินต์",
  "theme_config": { "preset": "sky", "darkMode": true, "customPrimary": null }
}
```

---

## กลุ่มที่ 2: Novels & Dashboard (6 เส้น)

| # | Method | Endpoint | Auth / Guard | หน้าที่ |
|---|---|---|---|---|
| 2.1 | `GET` | `/api/v1/novels` | Auth | ดึงรายชื่อนิยายทั้งหมดของผู้ใช้ พร้อมสรุปจำนวนตอนและจำนวนคำรวม |
| 2.2 | `POST` | `/api/v1/novels` | Auth + `assertNovelQuota` | สร้างนิยายเรื่องใหม่ (Free ≤ 2 เรื่อง ไม่นับ Sample Novel) |
| 2.3 | `POST` | `/api/v1/novels/sample` | Auth | สร้าง **นิยายตัวอย่าง (Sample Novel)** ครบทุกหมวดใน 1 คลิก (ใช้ Transaction Seed ตัวละคร/ผัง/ปม/ตอนตัวอย่าง) |
| 2.4 | `GET` | `/api/v1/novels/:novelId/dashboard` | Auth | ดึงข้อมูลหน้า Dashboard: ข้อมูลเรื่อง, สถานะ Hybrid Checklist 6 ขั้น + `% Progress`, สถิติ Writing Streak 7 วัน และ Inbox ไอเดียด่วน |
| 2.5 | `PATCH` | `/api/v1/novels/:novelId` | Auth | อัปเดตแก่นเรื่อง (ชื่อเรื่อง, คำโปรย, แนว, แท็ก, ธีม, โทน, เป้าหมายตอน/คำ, ปก) |
| 2.6 | `DELETE` | `/api/v1/novels/:novelId` | Auth | ลบนิยาย (Cascade ลบข้อมูลลูก + ลบไฟล์ใน Storage และคืนโควต้าพื้นที่) |

---

## กลุ่มที่ 3: Characters & Relationship Map (6 เส้น)

| # | Method | Endpoint | Auth / Guard | หน้าที่ |
|---|---|---|---|---|
| 3.1 | `GET` | `/api/v1/novels/:novelId/characters` | Auth | ดึงตัวละครทั้งหมด + เส้นความสัมพันธ์ (`characters` + `relationships`) สำหรับเรนเดอร์ทั้งแบบการ์ดและ React Flow |
| 3.2 | `POST` | `/api/v1/novels/:novelId/characters` | Auth | สร้างโปรไฟล์ตัวละครใหม่ |
| 3.3 | `PATCH` | `/api/v1/characters/:charId` | Auth | แก้ไขข้อมูลตัวละคร (นิสัย, ปม, Arc, คำพูดติดปาก, อวาตาร์) |
| 3.4 | `DELETE` | `/api/v1/characters/:charId` | Auth | ลบตัวละคร (Cascade ลบเส้นความสัมพันธ์ที่เชื่อมต่อ) |
| 3.5 | `PATCH` | `/api/v1/novels/:novelId/characters/positions` | Auth | บันทึกพิกัด `canvas_x, canvas_y` แบบ Batch เมื่อผู้ใช้ลากจัดวางโหนดบน React Flow |
| 3.6 | `POST` / `PATCH` / `DELETE` | `/api/v1/novels/:novelId/relationships` & `/api/v1/relationships/:relId` | Auth | สร้าง/แก้ไข/ลบเส้นโยงความสัมพันธ์ระหว่างตัวละคร 2 ตัว (ป้ายความสัมพันธ์, สีเส้น, เส้นประ) |

---

## กลุ่มที่ 4: Worldbuilding, Timeline & Moodboard / Quick Capture (7 เส้น)

| # | Method | Endpoint | Auth / Guard | หน้าที่ |
|---|---|---|---|---|
| 4.1 | `GET` | `/api/v1/novels/:novelId/world` | Auth | ดึงรายการ Worldbuilding กรองตาม `?category=location\|rule\|glossary` ได้ |
| 4.2 | `POST` | `/api/v1/novels/:novelId/world` | Auth | เพิ่มสถานที่ / กฎของโลก / ศัพท์เฉพาะในเรื่อง |
| 4.3 | `PATCH` / `DELETE` | `/api/v1/world/:entryId` | Auth | แก้ไขหรือลบรายการ Worldbuilding |
| 4.4 | `GET` / `POST` | `/api/v1/novels/:novelId/timeline` | Auth | ดึงลำดับเหตุการณ์เรียงตาม `sort_order` หรือเพิ่มเหตุการณ์ใหม่ |
| 4.5 | `PATCH` / `DELETE` | `/api/v1/timeline/:eventId` | Auth | แก้ไขรายละเอียด/ลำดับ หรือลบเหตุการณ์บนไทม์ไลน์ |
| 4.6 | `GET` / `POST` | `/api/v1/novels/:novelId/moodboard` | Auth | ดึงหรือเพิ่มรายการ Moodboard (รูปเรฟ, บทพูด, เพลง, โน้ต) กรอง `?inbox=true` ได้ |
| 4.7 | `POST` | `/api/v1/quick-capture` | Auth | **Mobile Quick Capture:** บันทึกบทพูด/ไอเดียเข้า Inbox (`is_inbox=true`) หรือโยนเข้า `personal_words` ใน 1 Request เร็วๆ |

*(หมายเหตุ: การแก้ไข/ย้ายออกจาก Inbox/ลบรายการ Moodboard ใช้ `PATCH / DELETE /api/v1/moodboard/:itemId`)*

---

## กลุ่มที่ 5: Plot Threads & Chapter Board (6 เส้น)

| # | Method | Endpoint | Auth / Guard | หน้าที่ |
|---|---|---|---|---|
| 5.1 | `GET` / `POST` | `/api/v1/novels/:novelId/plots` | Auth | ดึงรายการปมปริศนาทั้งหมด หรือสร้างปมใหม่พร้อมผูก `setup_chapter_id` / `resolve_chapter_id` |
| 5.2 | `PATCH` / `DELETE` | `/api/v1/plots/:plotId` | Auth | อัปเดตสถานะปม (`open` → `developing` → `resolved`) หรือลบปม |
| 5.3 | `GET` | `/api/v1/novels/:novelId/chapters` | Auth | ดึงรายการการ์ดตอนทั้งหมดสำหรับหน้า Chapter Board (ไม่ดึง `content_json` เพื่อให้โหลดเร็ว) |
| 5.4 | `POST` | `/api/v1/novels/:novelId/chapters` | Auth | สร้างการ์ดตอนใหม่ (ระบุชื่อตอน, องก์, สรุปแผน, จุดทิ้งปม Cliffhanger, ตัวละครที่ออกฉาก) |
| 5.5 | `PATCH` | `/api/v1/novels/:novelId/chapters/reorder` | Auth | อัปเดต `sort_order` และ `chapter_number` แบบ Batch เมื่อลากการ์ดสลับลำดับตอน |
| 5.6 | `PATCH` / `DELETE` | `/api/v1/chapters/:chapterId` | Auth | แก้ไขเมตาดาต้าของการ์ดตอน (สถานะ, Cliffhanger, ตัวละครในตอน) หรือลบตอน |

---

## กลุ่มที่ 6: Writing Studio, Auto-Save & Revisions (4 เส้น)

| # | Method | Endpoint | Auth / Guard | หน้าที่ |
|---|---|---|---|---|
| 6.1 | `GET` | `/api/v1/chapters/:chapterId/studio` | Auth | โหลดข้อมูลหน้า Writing Studio ครบใน 1 Call: เนื้อหาตอนปัจจุบัน + สารบัญตอน + แผนตอน + ตัวละครในตอน + **ปมที่ต้องหยอด/เฉลยในตอนนี้** |
| 6.2 | `PUT` | `/api/v1/chapters/:chapterId/content` | Auth | **Auto-Save:** บันทึก `content_json` + `content_text`, คำนวณ `word_count`/`char_count` ภาษาไทย, อัปเดต `writing_logs` & `writing_streak`, และสร้าง Snapshot ใน `chapter_revisions` (ทุกๆ 10 นาทีหรือเมื่อต่างเกิน 200 คำ) |
| 6.3 | `GET` | `/api/v1/chapters/:chapterId/revisions` | Auth (+ Retention Filter) | ดึงประวัติเวอร์ชันย้อนหลังของตอน (กรองอัตโนมัติ: 3 วันสำหรับ Free / 30 วันสำหรับ Pro) |
| 6.4 | `POST` | `/api/v1/chapters/:chapterId/revisions/:revId/restore` | Auth | กู้คืนเนื้อหาจากเวอร์ชันที่เลือก (สำรองเวอร์ชันปัจจุบันก่อนทับ เพื่อกันพลาด) |

---

## กลุ่มที่ 7: Writer's Word Toolkit (4 เส้น)

| # | Method | Endpoint | Auth / Guard | หน้าที่ |
|---|---|---|---|---|
| 7.1 | `GET` | `/api/v1/words/curated` | Public (SEO) / Auth (+ Pro Guard) | ค้นหาและกรองคลังคำคัดสรร (`?q=...&category=...`) หมวดพื้นฐานเข้าถึงได้ฟรี หมวดเฉพาะแนว (`genre_*`) ตรวจสิทธิ์ Pro |
| 7.2 | `POST` | `/api/v1/words/scan` | Auth (+ `repetition_scan` Pro Guard) | สแกนข้อความทั้งตอน: คืนรายการ **คำที่มักเขียนผิด (Free)** + **คำที่ใช้ซ้ำถี่เกินไปพร้อมตำแหน่ง (Pro)** |
| 7.3 | `GET` / `POST` | `/api/v1/words/personal` | Auth + `assertVaultQuota` | ดึงหรือเพิ่มคำในคลังคำโปรดส่วนตัว (Free ≤ 50 คำ / Pro ไม่จำกัด) |
| 7.4 | `DELETE` | `/api/v1/words/personal/:wordId` | Auth | ลบคำออกจากคลังคำโปรดส่วนตัว |

---

## กลุ่มที่ 8: Media Upload & Export (2 เส้น)

| # | Method | Endpoint | Auth / Guard | หน้าที่ |
|---|---|---|---|---|
| 8.1 | `POST` | `/api/v1/uploads/sign` | Auth + `assertStorageQuota` | ตรวจสอบประเภท/ขนาดไฟล์ (≤ 5 MB) และโควต้าพื้นที่ (50 MB Free / 3 GB Pro) แล้วคืน **Signed Upload URL** ของ Supabase Storage |
| 8.2 | `GET` | `/api/v1/novels/:novelId/export` | Auth (+ Pro Guard for `docx`/`epub`) | ส่งออกนิยายทั้งเรื่องตาม `?format=md\|json\|docx\|epub` คืนไฟล์ดาวน์โหลด (`Content-Disposition: attachment`) |

---

## กลุ่มที่ 9: Billing & Payment Webhooks (3 เส้น)

| # | Method | Endpoint | Auth / Guard | หน้าที่ |
|---|---|---|---|---|
| 9.1 | `POST` | `/api/v1/billing/checkout` | Auth | สร้าง Checkout Session กับ Stripe/Opn (รองรับ PromptPay QR และบัตร) สำหรับ `pro_monthly`, `pro_yearly`, `early_bird_lifetime`, หรือ `theme_pack` |
| 9.2 | `POST` | `/api/v1/billing/webhook` | Webhook HMAC Signature | รับ Event ชำระเงินสำเร็จ/ต่ออายุ/ยกเลิก จาก Payment Gateway → อัปเดต `subscriptions`/`purchases` และอัปเกรด `profiles.plan` ทันที |
| 9.3 | `GET` | `/api/v1/billing/status` | Auth | ดึงสถานะแพ็กเกจปัจจุบัน, วันหมดอายุรอบบิล, ประวัติการซื้อชุดธีม และสิทธิ์ Early Bird คงเหลือ |
