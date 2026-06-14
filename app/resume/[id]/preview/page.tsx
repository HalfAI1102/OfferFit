import { renderResumeHtml } from "@/lib/resume-html";
import { sampleResume } from "@/lib/templates";

export default async function ResumePreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const html = renderResumeHtml(sampleResume, id);
  return <iframe title="简历模板预览" className="h-screen w-screen border-0 bg-white" srcDoc={html} />;
}
