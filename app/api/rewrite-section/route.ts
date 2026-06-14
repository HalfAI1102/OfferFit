import { NextResponse } from "next/server";
import { rewriteResumeSection } from "@/lib/ai";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const sectionText = String(body.sectionText || "");
    const jdText = String(body.jdText || "");
    if (!sectionText || !jdText) {
      return NextResponse.json({ error: "缺少段落文本或 JD。" }, { status: 400 });
    }
    const result = await rewriteResumeSection(sectionText, jdText, body.aiConfig);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({
      error: "段落重写失败。",
      detail: error instanceof Error ? error.message : "未知错误"
    }, { status: 500 });
  }
}
