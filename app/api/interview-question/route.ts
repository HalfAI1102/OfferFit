import { NextResponse } from "next/server";
import { generateInterviewQuestions } from "@/lib/ai";
import { compactJdForAi, compactResumeForAi } from "@/lib/resume-compact";
import { structuredResumeSchema } from "@/lib/schemas";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const jdText = String(body.jdText || "").trim();
    if (jdText.length < 30) {
      return NextResponse.json({ error: "请先提供更完整的 JD 文本，至少 30 个字。" }, { status: 400 });
    }

    const resume = compactResumeForAi(structuredResumeSchema.parse(body.resume));
    const questionSet = await generateInterviewQuestions(compactJdForAi(jdText), resume, body.aiConfig);
    return NextResponse.json(questionSet);
  } catch (error) {
    return NextResponse.json({
      error: "面试题生成失败。",
      detail: error instanceof Error ? error.message : "未知错误"
    }, { status: 500 });
  }
}
