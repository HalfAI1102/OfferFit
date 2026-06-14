import { NextResponse } from "next/server";
import { analyzeResumeForJd } from "@/lib/ai";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const resumeText = String(body.resumeText || "");
    const jdText = String(body.jdText || "");
    if (resumeText.trim().length < 30 || jdText.trim().length < 30) {
      return NextResponse.json({
        error: `简历和 JD 都至少需要 30 个字。当前简历 ${resumeText.trim().length} 字，JD ${jdText.trim().length} 字。`
      }, { status: 400 });
    }

    const report = await analyzeResumeForJd(resumeText, jdText, body.aiConfig, body.recruitmentType);
    return NextResponse.json({ report });
  } catch (error) {
    return NextResponse.json({
      error: "分析失败，请检查 DeepSeek 配置或稍后重试。",
      detail: error instanceof Error ? error.message : "未知错误"
    }, { status: 500 });
  }
}
