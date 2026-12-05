import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      {
        error: {
          code: "SUPABASE_NOT_CONFIGURED",
          message: "ยังไม่ได้ตั้งค่าการเชื่อมต่อ Supabase",
        },
      },
      { status: 503 }
    );
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      {
        error: {
          code: "UNAUTHORIZED",
          message: "กรุณาเข้าสู่ระบบก่อนใช้งาน",
        },
      },
      { status: 401 }
    );
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select(
      "id, display_name, avatar_url, plan, theme_config, storage_used_bytes, writing_streak"
    )
    .eq("id", user.id)
    .maybeSingle();

  return NextResponse.json({
    data: {
      id: user.id,
      email: user.email,
      displayName:
        profile?.display_name ??
        user.user_metadata?.full_name ??
        user.email?.split("@")[0] ??
        "นักเขียน",
      avatarUrl: profile?.avatar_url ?? user.user_metadata?.avatar_url ?? null,
      plan: profile?.plan ?? "free",
      themeConfig: profile?.theme_config ?? {
        preset: "sky",
        darkMode: false,
        customPrimary: null,
      },
      storageUsedBytes: profile?.storage_used_bytes ?? 0,
      writingStreak: profile?.writing_streak ?? 0,
    },
  });
}
