# 04. API Sequence Diagrams (ครบทุกเส้น API ทั้ง 9 กลุ่ม)

เอกสารฉบับนี้แสดง **Mermaid Sequence Diagrams** ครบทุกกลุ่มและทุกเส้น API ที่ระบุไว้ใน [03-api-specification.md](file:///d:/01-Projects/novel-plan/docs/architecture/03-api-specification.md) เพื่อใช้ตรวจสอบลำดับการไหลของข้อมูล, การตรวจสอบสิทธิ์/โควต้า และ Error Handling ก่อนลงมือเขียนโค้ด

---

## กลุ่มที่ 1: Auth & Profile (`auth/callback`, `me`, `me/preferences`)

```mermaid
sequenceDiagram
    actor User as Writer (Browser)
    participant Auth as Supabase Auth
    participant API as Next.js API (/api/v1)
    participant DB as Supabase Postgres (RLS)

    Note over User,DB: 1.1 GET /api/v1/auth/callback (OAuth / Email Confirm)
    User->>Auth: กดเข้าสู่ระบบด้วย Google / Email
    Auth-->>User: Redirect กลับพร้อม ?code=...
    User->>API: GET /api/v1/auth/callback?code=...
    API->>Auth: exchangeCodeForSession(code)
    Auth-->>API: Session + User ID
    API->>DB: INSERT INTO profiles (...) ON CONFLICT DO NOTHING
    DB-->>API: OK
    API-->>User: Set Auth Cookies & Redirect /novels

    Note over User,DB: 1.2 GET /api/v1/me
    User->>API: GET /api/v1/me
    API->>Auth: getUser()
    Auth-->>API: user.id
    API->>DB: SELECT profile + purchases(theme_pack) WHERE user_id = user.id
    DB-->>API: Profile & Owned Themes
    API-->>User: 200 OK { data: profile }

    Note over User,DB: 1.3 PATCH /api/v1/me/preferences
    User->>API: PATCH /api/v1/me/preferences { display_name, theme_config }
    API->>DB: SELECT plan + owned theme_packs
    alt เลือก Custom Color หรือชุดธีมที่ยังไม่มีสิทธิ์
        API-->>User: 403 PRO_REQUIRED { upgradeRequired: true }
    else สิทธิ์ผ่าน
        API->>DB: UPDATE profiles SET display_name, theme_config WHERE id = user.id
        DB-->>API: Updated Profile
        API-->>User: 200 OK { data: profile }
    end
```

---

## กลุ่มที่ 2: Novels & Dashboard (`novels`, `novels/sample`, `dashboard`, `PATCH/DELETE`)

```mermaid
sequenceDiagram
    actor User as Writer (Browser)
    participant API as Next.js API (/api/v1)
    participant Guard as Plan & Quota Guard
    participant DB as Supabase Postgres (RLS)
    participant Storage as Supabase Storage

    Note over User,DB: 2.1 GET /api/v1/novels
    User->>API: GET /api/v1/novels
    API->>DB: SELECT novels + COUNT(chapters) + SUM(word_count)
    DB-->>API: Novels List
    API-->>User: 200 OK { data: novels }

    Note over User,DB: 2.2 POST /api/v1/novels (ตรวจโควต้า Free ≤ 2 เรื่อง)
    User->>API: POST /api/v1/novels { title, genre, logline }
    API->>Guard: assertNovelQuota(user.id)
    Guard->>DB: SELECT plan FROM profiles & COUNT(novels WHERE is_sample=false)
    alt แผน Free และมีครบ 2 เรื่องแล้ว
        Guard-->>API: Throw PLAN_LIMIT_NOVELS
        API-->>User: 403 PLAN_LIMIT_NOVELS { upgradeRequired: true }
    else ผ่านโควต้า / เป็น Pro
        API->>DB: INSERT INTO novels (...) RETURNING *
        DB-->>API: New Novel
        API-->>User: 201 Created { data: novel }
    end

    Note over User,DB: 2.3 POST /api/v1/novels/sample (สร้างนิยายตัวอย่าง 1 คลิก)
    User->>API: POST /api/v1/novels/sample
    API->>DB: RPC / Transaction: Seed sample novel + characters + relations + plots + chapters
    DB-->>API: Sample Novel ID
    API-->>User: 201 Created { data: sampleNovel }

    Note over User,DB: 2.4 GET /api/v1/novels/:novelId/dashboard
    User->>API: GET /api/v1/novels/:novelId/dashboard
    API->>DB: Parallel Query (novel, counts per 6 modules, writing_logs 7d, inbox items)
    DB-->>API: Aggregated Dashboard Data
    API-->>User: 200 OK { data: { novel, checklistProgress, streakLogs, inbox } }

    Note over User,Storage: 2.5 & 2.6 PATCH / DELETE /api/v1/novels/:novelId
    User->>API: PATCH /api/v1/novels/:novelId { title, logline, target_chapters }
    API->>DB: UPDATE novels SET ... WHERE id = novelId
    API-->>User: 200 OK { data: updatedNovel }

    User->>API: DELETE /api/v1/novels/:novelId
    API->>Storage: Remove files in {userId}/{novelId}/*
    API->>DB: DELETE FROM novels WHERE id = novelId (Cascade) & Recalc storage_used_bytes
    API-->>User: 200 OK { data: { deleted: true } }
```

---

## กลุ่มที่ 3: Characters & Relationship Map (`characters`, `positions`, `relationships`)

```mermaid
sequenceDiagram
    actor User as Writer (React Flow Canvas)
    participant API as Next.js API (/api/v1)
    participant DB as Supabase Postgres (RLS)

    Note over User,DB: 3.1 GET /api/v1/novels/:novelId/characters
    User->>API: GET /api/v1/novels/:novelId/characters
    API->>DB: Parallel SELECT characters & character_relationships WHERE novel_id
    DB-->>API: { characters, relationships }
    API-->>User: 200 OK { data: { characters, relationships } }

    Note over User,DB: 3.2 - 3.4 POST / PATCH / DELETE Characters
    User->>API: POST /api/v1/novels/:novelId/characters { name, role, traits... }
    API->>DB: INSERT INTO characters (...) RETURNING *
    API-->>User: 201 Created { data: character }

    User->>API: PATCH /api/v1/characters/:charId { backstory, arc, catchphrase }
    API->>DB: UPDATE characters SET ... WHERE id = charId
    API-->>User: 200 OK { data: character }

    User->>API: DELETE /api/v1/characters/:charId
    API->>DB: DELETE FROM characters WHERE id = charId (Cascade relationships)
    API-->>User: 200 OK { data: { deleted: true } }

    Note over User,DB: 3.5 PATCH /api/v1/novels/:novelId/characters/positions (ลากจัดผัง)
    User->>API: PATCH /api/v1/novels/:novelId/characters/positions [{ id, canvas_x, canvas_y }]
    API->>DB: Batch UPDATE characters SET canvas_x, canvas_y
    API-->>User: 200 OK { data: { updatedCount } }

    Note over User,DB: 3.6 POST / PATCH / DELETE Relationships
    User->>API: POST /api/v1/novels/:novelId/relationships { source_id, target_id, label, color }
    API->>DB: INSERT INTO character_relationships (...) RETURNING *
    API-->>User: 201 Created { data: relationship }

    User->>API: PATCH or DELETE /api/v1/relationships/:relId
    API->>DB: UPDATE or DELETE character_relationships WHERE id = relId
    API-->>User: 200 OK
```

---

## กลุ่มที่ 4: Worldbuilding, Timeline & Moodboard / Quick Capture

```mermaid
sequenceDiagram
    actor User as Writer (Desktop / Mobile)
    participant API as Next.js API (/api/v1)
    participant Guard as Plan & Quota Guard
    participant DB as Supabase Postgres (RLS)

    Note over User,DB: 4.1 - 4.3 Worldbuilding CRUD
    User->>API: GET / POST /api/v1/novels/:novelId/world (?category=...)
    API->>DB: SELECT or INSERT world_entries
    API-->>User: 200 / 201 { data }
    User->>API: PATCH / DELETE /api/v1/world/:entryId
    API->>DB: UPDATE or DELETE world_entries WHERE id = entryId
    API-->>User: 200 OK

    Note over User,DB: 4.4 - 4.5 Timeline Events CRUD
    User->>API: GET / POST /api/v1/novels/:novelId/timeline
    API->>DB: SELECT (ORDER BY sort_order) or INSERT timeline_events
    API-->>User: 200 / 201 { data }
    User->>API: PATCH / DELETE /api/v1/timeline/:eventId
    API->>DB: UPDATE or DELETE timeline_events WHERE id = eventId
    API-->>User: 200 OK

    Note over User,DB: 4.6 Moodboard CRUD
    User->>API: GET / POST /api/v1/novels/:novelId/moodboard (?inbox=true)
    API->>DB: SELECT or INSERT moodboard_items
    API-->>User: 200 / 201 { data }
    User->>API: PATCH / DELETE /api/v1/moodboard/:itemId (ย้ายออกจาก Inbox / ลบ)
    API->>DB: UPDATE or DELETE moodboard_items WHERE id = itemId
    API-->>User: 200 OK

    Note over User,DB: 4.7 POST /api/v1/quick-capture (จดด่วนบนมือถือใน 3 วินาที)
    User->>API: POST /api/v1/quick-capture { target: "inbox" | "word_vault", novel_id, content }
    alt target == "word_vault"
        API->>Guard: assertVaultQuota(user.id)
        Guard-->>API: OK (หรือ 403 PLAN_LIMIT_VAULT)
        API->>DB: INSERT INTO personal_words (...)
    else target == "inbox"
        API->>DB: INSERT INTO moodboard_items (..., is_inbox = true)
    end
    DB-->>API: Created Item
    API-->>User: 201 Created { data: item }
```

---

## กลุ่มที่ 5: Plot Threads & Chapter Board (`plots`, `chapters`, `chapters/reorder`)

```mermaid
sequenceDiagram
    actor User as Writer (Corkboard & Plot Tracker)
    participant API as Next.js API (/api/v1)
    participant DB as Supabase Postgres (RLS)

    Note over User,DB: 5.1 - 5.2 Plot Threads CRUD
    User->>API: GET / POST /api/v1/novels/:novelId/plots
    API->>DB: SELECT or INSERT plot_threads (linked to setup/resolve chapter)
    API-->>User: 200 / 201 { data }
    User->>API: PATCH / DELETE /api/v1/plots/:plotId { status: "resolved" }
    API->>DB: UPDATE or DELETE plot_threads WHERE id = plotId
    API-->>User: 200 OK

    Note over User,DB: 5.3 - 5.4 GET / POST Chapters (Board View)
    User->>API: GET /api/v1/novels/:novelId/chapters
    API->>DB: SELECT chapters (metadata only, omit content_json) + chapter_characters + plot_threads
    API-->>User: 200 OK { data: chaptersBoard }

    User->>API: POST /api/v1/novels/:novelId/chapters { title, outline_summary, cliffhanger, character_ids }
    API->>DB: INSERT INTO chapters & INSERT INTO chapter_characters
    API-->>User: 201 Created { data: chapter }

    Note over User,DB: 5.5 PATCH /api/v1/novels/:novelId/chapters/reorder (ลากสลับตอน)
    User->>API: PATCH /api/v1/novels/:novelId/chapters/reorder [{ id, sort_order, chapter_number }]
    API->>DB: Transaction Batch UPDATE chapters SET sort_order, chapter_number
    API-->>User: 200 OK { data: { reordered: true } }

    Note over User,DB: 5.6 PATCH / DELETE /api/v1/chapters/:chapterId
    User->>API: PATCH or DELETE /api/v1/chapters/:chapterId
    API->>DB: UPDATE chapters (+ sync chapter_characters) or DELETE chapter
    API-->>User: 200 OK
```

---

## กลุ่มที่ 6: Writing Studio, Auto-Save & Revisions (`studio`, `content`, `revisions`, `restore`)

```mermaid
sequenceDiagram
    actor User as Writer (Tiptap Studio)
    participant API as Next.js API (/api/v1)
    participant NLP as Thai Word Counter (Intl.Segmenter)
    participant DB as Supabase Postgres (RLS)

    Note over User,DB: 6.1 GET /api/v1/chapters/:chapterId/studio (โหลดครบใน 1 Call)
    User->>API: GET /api/v1/chapters/:chapterId/studio
    API->>DB: Parallel SELECT (chapter full, toc list, chapter_characters, plots where setup/resolve = chapterId)
    DB-->>API: Full Studio Bundle
    API-->>User: 200 OK { data: { chapter, toc, characters, plotAlerts } }

    Note over User,DB: 6.2 PUT /api/v1/chapters/:chapterId/content (Debounced Auto-Save 1.5s)
    User->>API: PUT /api/v1/chapters/:chapterId/content { content_json, content_text }
    API->>NLP: countThaiWordsAndChars(content_text)
    NLP-->>API: { word_count, char_count, delta_words }
    API->>DB: UPDATE chapters SET content_json, content_text, word_count, char_count
    API->>DB: UPSERT writing_logs (words_added += delta) & UPDATE profiles.writing_streak
    opt ห่างจาก Revision ล่าสุด > 10 นาที หรือเปลี่ยนเกิน 200 คำ
        API->>DB: INSERT INTO chapter_revisions (chapter_id, content_json, word_count)
    end
    API-->>User: 200 OK { data: { savedAt, word_count, char_count } }

    Note over User,DB: 6.3 GET /api/v1/chapters/:chapterId/revisions (3 วัน Free / 30 วัน Pro)
    User->>API: GET /api/v1/chapters/:chapterId/revisions
    API->>DB: SELECT plan FROM profiles -> คำนวณ cutoffDate (now - 3d หรือ 30d)
    API->>DB: SELECT id, word_count, created_at FROM chapter_revisions WHERE created_at >= cutoffDate
    API-->>User: 200 OK { data: revisions, meta: { retentionDays } }

    Note over User,DB: 6.4 POST /api/v1/chapters/:chapterId/revisions/:revId/restore
    User->>API: POST /api/v1/chapters/:chapterId/revisions/:revId/restore
    API->>DB: Backup current chapter to chapter_revisions -> UPDATE chapters FROM revId
    API-->>User: 200 OK { data: restoredChapter }
```

---

## กลุ่มที่ 7: Writer's Word Toolkit (`words/curated`, `words/scan`, `words/personal`)

```mermaid
sequenceDiagram
    actor User as Writer / Public Visitor
    participant API as Next.js API (/api/v1)
    participant Guard as Plan & Quota Guard
    participant NLP as Thai Typo & Repeat Scanner
    participant DB as Supabase Postgres (RLS)

    Note over User,DB: 7.1 GET /api/v1/words/curated?q=...&category=...
    User->>API: GET /api/v1/words/curated?q=โกรธ&category=emotion
    alt category เป็นหมวดเฉพาะแนว (genre_*)
        API->>Guard: assertProFeature(user.id, "genre_words")
        alt ไม่ใช่ Pro
            API-->>User: 200 OK { data: preview3Items, meta: { lockedProCount } }
        else เป็น Pro
            API->>DB: SELECT * FROM curated_words WHERE category = ...
            API-->>User: 200 OK { data: allItems }
        end
    else หมวดพื้นฐาน / SEO
        API->>DB: SELECT * FROM curated_words WHERE is_pro = false
        API-->>User: 200 OK { data: items }
    end

    Note over User,DB: 7.2 POST /api/v1/words/scan (ตรวจคำผิด Free + คำซ้ำ Pro)
    User->>API: POST /api/v1/words/scan { content_text, includeRepetitions: true }
    API->>DB: SELECT typo dictionary FROM curated_words WHERE category = 'typo'
    API->>NLP: scanThaiTypos(content_text, typoDict)
    alt ผู้ใช้เป็น Pro และขอ includeRepetitions
        API->>NLP: scanRepetitions(content_text) (ตัดคำไทย + นับความถี่ต่อย่อหน้า)
        NLP-->>API: { typos, repetitions }
    else ผู้ใช้ Free
        NLP-->>API: { typos, repetitions: null, repetitionsLocked: true }
    end
    API-->>User: 200 OK { data: scanResult }

    Note over User,DB: 7.3 - 7.4 GET / POST / DELETE /api/v1/words/personal
    User->>API: GET /api/v1/words/personal
    API->>DB: SELECT * FROM personal_words WHERE user_id = user.id
    API-->>User: 200 OK { data: personalWords }

    User->>API: POST /api/v1/words/personal { word, meaning_or_note, tags }
    API->>Guard: assertVaultQuota(user.id) (Free ≤ 50 คำ)
    alt เกิน 50 คำ (Free)
        API-->>User: 403 PLAN_LIMIT_VAULT { upgradeRequired: true }
    else ผ่าน
        API->>DB: INSERT INTO personal_words (...) RETURNING *
        API-->>User: 201 Created { data: word }
    end

    User->>API: DELETE /api/v1/words/personal/:wordId
    API->>DB: DELETE FROM personal_words WHERE id = wordId
    API-->>User: 200 OK
```

---

## กลุ่มที่ 8: Media Upload & Export (`uploads/sign`, `novels/:id/export`)

```mermaid
sequenceDiagram
    actor User as Writer (Browser)
    participant API as Next.js API (/api/v1)
    participant Guard as Plan & Quota Guard
    participant DB as Supabase Postgres (RLS)
    participant Storage as Supabase Storage
    participant Export as Export Builder

    Note over User,Storage: 8.1 POST /api/v1/uploads/sign (Direct-to-Storage Signed URL)
    User->>API: POST /api/v1/uploads/sign { novelId, assetType, mimeType, fileSizeBytes }
    API->>Guard: assertStorageQuota(user.id, fileSizeBytes) (50MB Free / 3GB Pro)
    alt ไฟล์เกิน 5MB หรือเกินโควต้าพื้นที่
        API-->>User: 403 PLAN_LIMIT_STORAGE { upgradeRequired: true }
    else ผ่านโควต้า
        API->>Storage: createSignedUploadUrl("{userId}/{novelId}/{assetType}/{uuid}.webp")
        Storage-->>API: { signedUrl, publicUrl }
        API->>DB: UPDATE profiles SET storage_used_bytes = storage_used_bytes + fileSizeBytes
        API-->>User: 200 OK { data: { signedUrl, publicUrl } }
        User->>Storage: PUT signedUrl (อัปโหลดไฟล์รูปตรงเข้า Storage)
        Storage-->>User: 200 OK
    end

    Note over User,Export: 8.2 GET /api/v1/novels/:novelId/export?format=md|json|docx|epub
    User->>API: GET /api/v1/novels/:novelId/export?format=docx
    alt format เป็น docx หรือ epub
        API->>Guard: assertProFeature(user.id, "export_" + format)
        alt ไม่ใช่ Pro
            API-->>User: 403 PRO_REQUIRED { upgradeRequired: true }
        end
    end
    API->>DB: SELECT novel + ordered chapters (+ story bible if json)
    DB-->>API: Full Novel Data
    API->>Export: generateFile(format, novelData)
    Export-->>API: Binary Buffer / Stream
    API-->>User: 200 OK (Content-Disposition: attachment; filename="novel.docx")
```

---

## กลุ่มที่ 9: Billing & Payment Webhooks (`checkout`, `webhook`, `status`)

```mermaid
sequenceDiagram
    actor User as Writer (Browser)
    participant API as Next.js API (/api/v1)
    participant Pay as Payment Gateway (Stripe / Opn PromptPay)
    participant DB as Supabase Postgres (Service Role)

    Note over User,Pay: 9.1 POST /api/v1/billing/checkout
    User->>API: POST /api/v1/billing/checkout { itemCode: "pro_yearly" | "early_bird_lifetime" | "theme_peach" }
    alt itemCode == "early_bird_lifetime"
        API->>DB: SELECT COUNT(*) FROM purchases WHERE item_code='early_bird_lifetime' AND status='paid'
        alt ครบ 100 สิทธิ์แล้ว
            API-->>User: 400 EARLY_BIRD_SOLD_OUT
        end
    end
    API->>Pay: Create Checkout Session (PromptPay QR + Card, metadata: { userId, itemCode })
    Pay-->>API: { checkoutUrl }
    API-->>User: 200 OK { data: { checkoutUrl } }
    User->>Pay: สแกน PromptPay QR / ชำระเงินผ่านบัตร

    Note over Pay,DB: 9.2 POST /api/v1/billing/webhook (ยืนยันยอดเงินอัตโนมัติ)
    Pay->>API: POST /api/v1/billing/webhook (Header: Signature)
    API->>API: Verify HMAC Webhook Signature
    alt ลายเซ็นไม่ถูกต้อง
        API-->>Pay: 400 Invalid Signature
    else ถูกต้อง (Event: payment_succeeded / subscription_updated)
        API->>DB: UPSERT subscriptions หรือ INSERT purchases (status = 'paid')
        API->>DB: UPDATE profiles SET plan = 'pro' (หรือ 'lifetime') WHERE id = userId
        DB-->>API: Updated
        API-->>Pay: 200 OK { received: true }
    end

    Note over User,DB: 9.3 GET /api/v1/billing/status (เช็กสิทธิ์หลังจ่ายเงินกลับเข้าเว็บ)
    User->>API: GET /api/v1/billing/status
    API->>DB: SELECT profiles.plan, subscriptions, purchases
    DB-->>API: Billing Summary
    API-->>User: 200 OK { data: billingStatus }
```
