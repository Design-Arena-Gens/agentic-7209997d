import { NextRequest, NextResponse } from "next/server";
import { sendToTelegram, translateToPersian } from "@/lib/translator";

export async function POST(request: NextRequest) {
  try {
    if (request.headers.get("content-type")?.includes("application/json")) {
      const body = await request.json();
      const text = typeof body?.text === "string" ? body.text.trim() : "";

      if (!text) {
        return NextResponse.json(
          { error: "متن ورودی خالی است." },
          { status: 400 }
        );
      }

      const translation = await translateToPersian(text);
      await sendToTelegram(translation, text);

      return NextResponse.json({ translation });
    }

    return NextResponse.json(
      { error: "درخواست نامعتبر است." },
      { status: 415 }
    );
  } catch (error) {
    console.error("[translate-api]", error);
    const message =
      error instanceof Error
        ? error.message
        : "خطای ناشناخته‌ای رخ داد. لطفاً مجدداً تلاش کنید.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
