import { NextResponse } from "next/server";
import { reviewInterviewAnswer } from "@/lib/ai";
import { compactJdForAi, compactResumeForAi } from "@/lib/resume-compact";
import { structuredResumeSchema } from "@/lib/schemas";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const jdText = String(body.jdText || "").trim();
    const question = String(body.question || "").trim();
    const answer = String(body.answer || "").trim();

    if (jdText.length < 30) {
      return NextResponse.json({ error: "请先提供更完整的 JD 文本，至少 30 个字。" }, { status: 400 });
    }
    if (!question) {
      return NextResponse.json({ error: "请先生成一道面试题。" }, { status: 400 });
    }
    if (answer.length < 10) {
      return NextResponse.json({ error: "请先输入更完整的回答，至少 10 个字。" }, { status: 400 });
    }

    const resume = compactResumeForAi(structuredResumeSchema.parse(body.resume));
    const feedback = await reviewInterviewAnswer(question, answer, compactJdForAi(jdText), resume, body.aiConfig);
    return NextResponse.json({ feedback });
  } catch (error) {
    return NextResponse.json({
      error: "回答分析失败。",
      detail: error instanceof Error ? error.message : "未知错误"
    }, { status: 500 });
  }
}
