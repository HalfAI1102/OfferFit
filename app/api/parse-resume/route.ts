import { NextResponse } from "next/server";

export const runtime = "nodejs";

async function parsePdf(buffer: Buffer) {
  const pdfParse = (await import("pdf-parse")).default;
  const result = await pdfParse(buffer);
  return result.text;
}

async function parseDocx(buffer: Buffer) {
  const mammoth = await import("mammoth");
  const result = await mammoth.extractRawText({ buffer });
  return result.value;
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "请上传 PDF、DOCX 或 TXT 简历文件。" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const name = file.name.toLowerCase();
    let text = "";

    if (name.endsWith(".pdf")) text = await parsePdf(buffer);
    else if (name.endsWith(".docx")) text = await parseDocx(buffer);
    else if (name.endsWith(".txt")) text = buffer.toString("utf-8");
    else return NextResponse.json({ error: "暂不支持该文件格式，请上传 PDF、DOCX 或 TXT。" }, { status: 400 });

    return NextResponse.json({ fileName: file.name, text: text.trim() });
  } catch (error) {
    return NextResponse.json({
      error: "简历解析失败，请尝试粘贴文本或换一个文件。",
      detail: error instanceof Error ? error.message : "未知错误"
    }, { status: 500 });
  }
}
