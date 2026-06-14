import { NextResponse } from "next/server";
import { generateTailoredResume } from "@/lib/ai";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const resumeText = String(body.resumeText || "");
    const jdText = String(body.jdText || "");
    const report = body.report;
    if (!resumeText || !jdText || !report) {
      return NextResponse.json({ error: "缺少简历、JD 或分析报告。" }, { status: 400 });
    }

    const resume = await generateTailoredResume(resumeText, jdText, report, body.aiConfig, body.recruitmentType);
    return NextResponse.json({ resume });
  } catch (error) {
    return NextResponse.json({
      error: "生成失败，请检查 DeepSeek 配置或稍后重试。",
      detail: error instanceof Error ? error.message : "未知错误"
    }, { status: 500 });
  }
}
