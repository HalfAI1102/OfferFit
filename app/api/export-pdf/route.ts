import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { renderResumeHtml } from "@/lib/resume-html";
import { structuredResumeSchema } from "@/lib/schemas";

export const runtime = "nodejs";

type PdfBrowser = {
  newPage: () => Promise<{
    setContent: (html: string, options?: { waitUntil?: "load" | "domcontentloaded" | "networkidle0" | "networkidle2" }) => Promise<void>;
    pdf: (options: { format: "A4"; printBackground: boolean; preferCSSPageSize: boolean }) => Promise<Buffer | Uint8Array>;
  }>;
  close: () => Promise<void>;
};

type PlaywrightModule = typeof import("playwright");

function fileSafeName(value: string) {
  return (value || "resume")
    .replace(/[\\/:*?"<>|]/g, "")
    .replace(/\s+/g, "-")
    .slice(0, 40) || "resume";
}

async function renderPdfInCloudflare(html: string) {
  try {
    const { env } = await getCloudflareContext({ async: true });
    const browserBinding = (env as { OFFERFIT_BROWSER?: unknown }).OFFERFIT_BROWSER;
    if (!browserBinding) return null;

    const puppeteer = await import("@cloudflare/puppeteer");
    const launch = puppeteer.default.launch as unknown as (binding: unknown) => Promise<PdfBrowser>;
    const browser = await launch(browserBinding);
    try {
      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: "networkidle0" });
      const pdf = await page.pdf({ format: "A4", printBackground: true, preferCSSPageSize: true });
      return new Uint8Array(pdf);
    } finally {
      await browser.close();
    }
  } catch {
    return null;
  }
}

async function renderPdfLocally(html: string) {
  const runtimeImport = new Function("moduleName", "return import(moduleName)") as (moduleName: string) => Promise<PlaywrightModule>;
  const { chromium } = await runtimeImport("playwright");
  const browser = await chromium.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"]
  });

  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle" });
    const pdf = await page.pdf({
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true
    });
    return new Uint8Array(pdf);
  } finally {
    await browser.close();
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const resume = structuredResumeSchema.parse(body.resume);
    const html = renderResumeHtml(resume, body.templateId || "minimal-executive");
    const pdf = await renderPdfInCloudflare(html) ?? await renderPdfLocally(html);

    const filename = `${fileSafeName(resume.name)}-${Date.now()}.pdf`;
    return new NextResponse(pdf, {
      headers: {
        "content-type": "application/pdf",
        "content-disposition": `attachment; filename*=UTF-8''${encodeURIComponent(filename)}`,
        "cache-control": "no-store"
      }
    });
  } catch (error) {
    return NextResponse.json({
      error: "PDF 导出失败。",
      detail: error instanceof Error ? error.message : "未知错误"
    }, { status: 500 });
  }
}
