import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  countThaiText,
  scanThaiRepetitions,
  scanThaiTypos,
} from "@/lib/thai-nlp";

const scanSchema = z.object({
  content_text: z.string().max(150_000),
  includeRepetitions: z.boolean().optional().default(true),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = scanSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: "ข้อมูลข้อความไม่ถูกต้อง",
            details: parsed.error.flatten(),
          },
        },
        { status: 400 }
      );
    }

    const { content_text, includeRepetitions } = parsed.data;
    const stats = countThaiText(content_text);
    const typos = scanThaiTypos(content_text);
    const repetitions = includeRepetitions
      ? scanThaiRepetitions(content_text)
      : [];

    return NextResponse.json({
      data: {
        stats,
        typos,
        repetitions,
      },
    });
  } catch {
    return NextResponse.json(
      {
        error: {
          code: "INVALID_JSON",
          message: "ไม่สามารถอ่านข้อมูล JSON ได้",
        },
      },
      { status: 400 }
    );
  }
}
