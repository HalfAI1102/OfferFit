import { NextResponse } from "next/server";
import { renderResumeHtml } from "@/lib/resume-html";
import { structuredResumeSchema } from "@/lib/schemas";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const resume = structuredResumeSchema.parse(body.resume);
    const html = renderResumeHtml(resume, body.templateId || "minimal-executive");
    return new NextResponse(html, {
      headers: {
        "content-type": "text/html; charset=utf-8",
        "content-disposition": `attachment; filename="resume-${Date.now()}.html"`
      }
    });
  } catch (error) {
    return NextResponse.json({
      error: "HTML 导出失败。",
      detail: error instanceof Error ? error.message : "未知错误"
    }, { status: 500 });
  }
}
