# 02. Database Schema (PostgreSQL / Supabase + RLS)

เอกสารฉบับนี้ออกแบบฐานข้อมูล PostgreSQL บน Supabase สำหรับ **PlotSky** ตามแนวทาง `supabase-postgres-best-practices` (ใช้ `uuid`, `timestamptz`, Index บน Foreign Keys ทุกตัว, `updated_at` triggers, และ Row-Level Security ที่ครอบ `(select auth.uid())` เพื่อประสิทธิภาพสูงสุด)

---

## 1. Entity-Relationship Diagram (ER Diagram)

```mermaid
erDiagram
    profiles ||--o{ novels : "owns"
    profiles ||--o{ personal_words : "saves"
    profiles ||--o{ writing_logs : "tracks"
    profiles ||--o{ subscriptions : "has"
    profiles ||--o{ purchases : "buys"

    novels ||--o{ characters : "contains"
    novels ||--o{ character_relationships : "maps"
    novels ||--o{ world_entries : "defines"
    novels ||--o{ plot_threads : "tracks"
    novels ||--o{ timeline_events : "orders"
    novels ||--o{ moodboard_items : "collects"
    novels ||--o{ chapters : "structures"

    characters ||--o{ character_relationships : "source_or_target"
    characters ||--o{ chapter_characters : "appears_in"
    chapters ||--o{ chapter_characters : "includes"
    chapters ||--o{ chapter_revisions : "snapshots"
    chapters ||--o{ plot_threads : "setup_or_resolve"
    chapters ||--o{ timeline_events : "linked_to"
```

---

## 2. Complete PostgreSQL DDL (`supabase/migrations/0001_initial_schema.sql`)

```sql
-- =========================================================
-- EXTENSIONS & UTILITY TRIGGERS
-- =========================================================
create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- =========================================================
-- 1. PROFILES (ผูก 1:1 กับ auth.users ของ Supabase)
-- =========================================================
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'นักเขียนใหม่',
  avatar_url text,
  plan text not null default 'free' check (plan in ('free', 'pro', 'lifetime')),
  theme_config jsonb not null default '{"preset":"sky","darkMode":false,"customPrimary":null}'::jsonb,
  storage_used_bytes bigint not null default 0 check (storage_used_bytes >= 0),
  writing_streak integer not null default 0,
  last_written_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- =========================================================
-- 2. NOVELS (แก่นเรื่องและข้อมูลพื้นฐาน)
-- =========================================================
create table public.novels (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  logline text not null default '',
  genre text not null default '',
  tags text[] not null default '{}',
  theme text not null default '',
  tone text not null default '',
  target_chapters integer not null default 20 check (target_chapters > 0),
  target_words_per_chapter integer not null default 2000 check (target_words_per_chapter > 0),
  cover_url text,
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_novels_user_id on public.novels(user_id);

-- =========================================================
-- 3. CHARACTERS (โปรไฟล์ตัวละคร + พิกัด React Flow)
-- =========================================================
create table public.characters (
  id uuid primary key default gen_random_uuid(),
  novel_id uuid not null references public.novels(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  nickname text not null default '',
  role text not null default 'supporting', -- protagonist, co-lead, antagonist, supporting
  age_label text not null default '',
  appearance text not null default '',
  personality text not null default '',
  backstory text not null default '',
  goal text not null default '',
  flaw text not null default '',
  character_arc text not null default '',
  catchphrase text not null default '',
  avatar_url text,
  badge_color text not null default '#38BDF8',
  canvas_x double precision not null default 120,
  canvas_y double precision not null default 120,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_characters_novel_id on public.characters(novel_id);
create index idx_characters_user_id on public.characters(user_id);

-- =========================================================
-- 4. CHARACTER RELATIONSHIPS (เส้นโยงความสัมพันธ์)
-- =========================================================
create table public.character_relationships (
  id uuid primary key default gen_random_uuid(),
  novel_id uuid not null references public.novels(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  source_character_id uuid not null references public.characters(id) on delete cascade,
  target_character_id uuid not null references public.characters(id) on delete cascade,
  label text not null,
  color text not null default '#FB7185',
  is_dashed boolean not null default false,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (source_character_id <> target_character_id)
);
create index idx_char_rel_novel_id on public.character_relationships(novel_id);
create index idx_char_rel_source on public.character_relationships(source_character_id);
create index idx_char_rel_target on public.character_relationships(target_character_id);

-- =========================================================
-- 5. WORLD ENTRIES (สถานที่, กฎของโลก, ศัพท์เฉพาะในเรื่อง)
-- =========================================================
create table public.world_entries (
  id uuid primary key default gen_random_uuid(),
  novel_id uuid not null references public.novels(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  category text not null check (category in ('location', 'rule', 'glossary')),
  title text not null,
  content text not null default '',
  tags text[] not null default '{}',
  image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_world_entries_novel_id on public.world_entries(novel_id);
create index idx_world_entries_user_id on public.world_entries(user_id);

-- =========================================================
-- 6. CHAPTERS (การ์ดรายตอน + เนื้อหา Tiptap + สถิติคำ)
-- =========================================================
create table public.chapters (
  id uuid primary key default gen_random_uuid(),
  novel_id uuid not null references public.novels(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  chapter_number integer not null default 1,
  sort_order integer not null default 0,
  act_label text not null default 'องก์ที่ 1',
  title text not null default 'ตอนใหม่',
  outline_summary text not null default '',
  cliffhanger text not null default '',
  status text not null default 'outline' check (status in ('outline', 'drafting', 'completed', 'published')),
  content_json jsonb not null default '{"type":"doc","content":[{"type":"paragraph"}]}'::jsonb,
  content_text text not null default '',
  word_count integer not null default 0,
  char_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_chapters_novel_sort on public.chapters(novel_id, sort_order);
create index idx_chapters_user_id on public.chapters(user_id);

-- =========================================================
-- 7. CHAPTER_CHARACTERS (ตัวละครที่ออกฉากในแต่ละตอน)
-- =========================================================
create table public.chapter_characters (
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  character_id uuid not null references public.characters(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  primary key (chapter_id, character_id)
);
create index idx_chapter_chars_character on public.chapter_characters(character_id);

-- =========================================================
-- 8. PLOT THREADS (ตัวติดตามปมปริศนา / Foreshadowing)
-- =========================================================
create table public.plot_threads (
  id uuid primary key default gen_random_uuid(),
  novel_id uuid not null references public.novels(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text not null default '',
  status text not null default 'open' check (status in ('open', 'developing', 'resolved')),
  setup_chapter_id uuid references public.chapters(id) on delete set null,
  resolve_chapter_id uuid references public.chapters(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_plot_threads_novel_id on public.plot_threads(novel_id);
create index idx_plot_threads_resolve_chapter on public.plot_threads(resolve_chapter_id);

-- =========================================================
-- 9. TIMELINE EVENTS (ลำดับเวลาเหตุการณ์ในเรื่อง)
-- =========================================================
create table public.timeline_events (
  id uuid primary key default gen_random_uuid(),
  novel_id uuid not null references public.novels(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  event_date_label text not null default '',
  sort_order integer not null default 0,
  title text not null,
  description text not null default '',
  linked_chapter_id uuid references public.chapters(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_timeline_novel_sort on public.timeline_events(novel_id, sort_order);

-- =========================================================
-- 10. MOODBOARD ITEMS & MOBILE QUICK CAPTURE INBOX
-- =========================================================
create table public.moodboard_items (
  id uuid primary key default gen_random_uuid(),
  novel_id uuid not null references public.novels(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  item_type text not null check (item_type in ('image', 'quote', 'music', 'note')),
  title text not null default '',
  content text not null default '',
  media_url text,
  tags text[] not null default '{}',
  is_inbox boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_moodboard_novel_inbox on public.moodboard_items(novel_id, is_inbox);

-- =========================================================
-- 11. CHAPTER REVISIONS (ประวัติเวอร์ชัน 3 วัน Free / 30 วัน Pro)
-- =========================================================
create table public.chapter_revisions (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  content_json jsonb not null,
  word_count integer not null default 0,
  created_at timestamptz not null default now()
);
create index idx_chapter_revisions_chapter_created on public.chapter_revisions(chapter_id, created_at desc);

-- =========================================================
-- 12. CURATED WORDS (คลังคำคัดสรรโดยระบบ + คำมักเขียนผิด)
-- =========================================================
create table public.curated_words (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in (
    'emotion', 'verb', 'sensory', 'typo',
    'genre_chinese', 'genre_royal', 'genre_fantasy', 'genre_medical_legal'
  )),
  base_word text not null,
  alternatives jsonb not null default '[]'::jsonb, -- [{ "word": "ขุ่นเคือง", "tone": "สุภาพ/อัดอั้น", "example": "..." }]
  is_pro boolean not null default false,
  is_public_seo boolean not null default false,
  created_at timestamptz not null default now()
);
create index idx_curated_words_category on public.curated_words(category);
create index idx_curated_words_base_word on public.curated_words(base_word);

-- =========================================================
-- 13. PERSONAL WORDS (คลังคำโปรดส่วนตัว 50 คำ Free / ไม่จำกัด Pro)
-- =========================================================
create table public.personal_words (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  word text not null,
  meaning_or_note text not null default '',
  tags text[] not null default '{}',
  created_at timestamptz not null default now()
);
create index idx_personal_words_user_id on public.personal_words(user_id);

-- =========================================================
-- 14. WRITING LOGS (สถิติการเขียนรายวัน & Writing Streak)
-- =========================================================
create table public.writing_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  novel_id uuid not null references public.novels(id) on delete cascade,
  log_date date not null default current_date,
  words_added integer not null default 0,
  unique (user_id, novel_id, log_date)
);
create index idx_writing_logs_user_date on public.writing_logs(user_id, log_date desc);

-- =========================================================
-- 15. SUBSCRIPTIONS & PURCHASES (Pro, Lifetime, ชุดธีมซื้อขาด)
-- =========================================================
create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  provider text not null default 'stripe',
  provider_subscription_id text unique,
  plan_interval text not null check (plan_interval in ('monthly', 'yearly')),
  status text not null check (status in ('active', 'past_due', 'canceled', 'expired')),
  current_period_end timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_subscriptions_user_id on public.subscriptions(user_id);

create table public.purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  provider_payment_id text unique not null,
  item_type text not null check (item_type in ('lifetime_pro', 'theme_pack')),
  item_code text not null, -- e.g. 'early_bird_lifetime', 'theme_chinese_ancient'
  amount_thb integer not null,
  status text not null check (status in ('pending', 'paid', 'failed', 'refunded')),
  created_at timestamptz not null default now()
);
create index idx_purchases_user_id on public.purchases(user_id);
```

---

## 3. Row-Level Security (RLS) Policies & Storage Rules

### กฎ RLS มาตรฐาน (ใช้ `(select auth.uid())` เพื่อลดการเรียกซ้ำต่อแถว)

```sql
-- เปิด RLS บนทุกตาราง
alter table public.profiles enable row level security;
alter table public.novels enable row level security;
alter table public.characters enable row level security;
alter table public.character_relationships enable row level security;
alter table public.world_entries enable row level security;
alter table public.chapters enable row level security;
alter table public.chapter_characters enable row level security;
alter table public.plot_threads enable row level security;
alter table public.timeline_events enable row level security;
alter table public.moodboard_items enable row level security;
alter table public.chapter_revisions enable row level security;
alter table public.curated_words enable row level security;
alter table public.personal_words enable row level security;
alter table public.writing_logs enable row level security;
alter table public.subscriptions enable row level security;
alter table public.purchases enable row level security;

-- ตัวอย่าง Policy สำหรับ profiles
create policy "Users view own profile" on public.profiles
  for select using (id = (select auth.uid()));
create policy "Users update own profile" on public.profiles
  for update using (id = (select auth.uid()));

-- ตัวอย่าง Policy มาตรฐานสำหรับตารางที่มี user_id (novels, characters, chapters, ฯลฯ)
create policy "Users manage own novels" on public.novels
  for all using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- Policy สำหรับ curated_words (อ่านได้ทุกคนสำหรับหมวดฟรี/SEO หรือถ้าเป็น Pro)
create policy "Anyone reads free curated words" on public.curated_words
  for select using (
    is_pro = false
    or exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.plan in ('pro', 'lifetime')
    )
  );

-- subscriptions & purchases: ผู้ใช้อ่านของตัวเองได้อย่างเดียว (อัปเดตได้เฉพาะ Service Role ผ่าน Webhook)
create policy "Users view own subscriptions" on public.subscriptions
  for select using (user_id = (select auth.uid()));
create policy "Users view own purchases" on public.purchases
  for select using (user_id = (select auth.uid()));
```

### Supabase Storage Bucket: `novel-assets`
- **โครงสร้าง Path:** `{user_id}/{novel_id}/{asset_type}/{uuid}.{ext}` (เช่น `covers`, `avatars`, `moodboard`)
- **Storage RLS:** อนุญาต `INSERT / UPDATE / DELETE` เฉพาะเมื่อ `(storage.foldername(name))[1] = (select auth.uid())::text`
- **จำกัดขนาดไฟล์:** รูปภาพไม่เกิน 5 MB ต่อไฟล์ (`image/jpeg`, `image/png`, `image/webp`) และหักโควต้า `profiles.storage_used_bytes` ทุกครั้งที่อัปโหลดหรือลบ
