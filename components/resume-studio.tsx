"use client";

import { useEffect, useMemo, useState } from "react";
import { ExternalLink, FileDown, Loader2, MessageSquareText, PencilLine, Plus, Sparkles, Trash2, UploadCloud, UserRound, Wand2 } from "lucide-react";
import { Button, Card, FieldLabel, Input, StatusPill, TextArea } from "@/components/ui";
import { compactResumeForAi } from "@/lib/resume-compact";
import { resumeTemplates } from "@/lib/templates";
import type { AnalysisReport, InterviewFeedback, InterviewQuestion, ResumeSection, StructuredResume } from "@/lib/types";

type AiSettings = {
  apiKey: string;
  baseURL: string;
  model: string;
};

type ResumeSectionGroup = "experience" | "projects" | "education";
type StepId = "model" | "import" | "analysis" | "generate" | "preview" | "interview";
type RecruitmentType = "internship" | "campus" | "experienced";

const defaultAiSettings: AiSettings = {
  apiKey: "",
  baseURL: "https://api.deepseek.com",
  model: "deepseek-v4-flash"
};

const recruitmentOptions: Array<{ id: RecruitmentType; label: string; description: string }> = [
  { id: "internship", label: "实习", description: "突出课程、校园项目、社团竞赛和可迁移能力" },
  { id: "campus", label: "校招", description: "平衡教育背景、项目经历、实习实践和岗位潜力" },
  { id: "experienced", label: "社招", description: "强调工作成果、业务指标、职责边界和稳定交付" }
];

const socialLinks = [
  { label: "B站", href: "https://space.bilibili.com/3691000560093309?spm_id_from=333.1007.0.0" },
  { label: "小红书", href: "https://www.xiaohongshu.com/user/profile/67adf72c000000000d008dcf" },
  { label: "抖音", href: "https://www.douyin.com/user/MS4wLjABAAAAsfz1YjF8Ft3Vdj2KWe82WwY9WknteaJj2bxa3x86p9c" },
  { label: "YouTube", href: "https://www.youtube.com/@HalfAIcool/videos" }
];

const emptyResume: StructuredResume = {
  name: "你的姓名",
  headline: "目标岗位",
  photoUrl: "",
  location: "",
  email: "",
  phone: "",
  links: [],
  summary: "",
  skills: [],
  experience: [],
  projects: [],
  education: [],
  certifications: [],
  truthNotes: []
};

function readPhoto(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function splitLines(value: string) {
  return value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function ResumeStudio() {
  const [resumeText, setResumeText] = useState("");
  const [jdText, setJdText] = useState("");
  const [fileName, setFileName] = useState("");
  const [analysis, setAnalysis] = useState<AnalysisReport | null>(null);
  const [resume, setResume] = useState<StructuredResume>(emptyResume);
  const [templateId, setTemplateId] = useState(resumeTemplates[1].id);
  const [templateLayoutFilter, setTemplateLayoutFilter] = useState("all");
  const [editingResume, setEditingResume] = useState(false);
  const [activeStep, setActiveStep] = useState<StepId>("model");
  const [recruitmentType, setRecruitmentType] = useState<RecruitmentType>("experienced");
  const [html, setHtml] = useState("");
  const [settings, setSettings] = useState<AiSettings>(defaultAiSettings);
  const [settingsHydrated, setSettingsHydrated] = useState(false);
  const [interviewQuestions, setInterviewQuestions] = useState<InterviewQuestion[]>([]);
  const [interviewIndex, setInterviewIndex] = useState(0);
  const [interviewAnswers, setInterviewAnswers] = useState<string[]>([]);
  const [interviewFeedbacks, setInterviewFeedbacks] = useState<Array<InterviewFeedback | null>>([]);
  const [busy, setBusy] = useState<"parse" | "photo" | "analyze" | "generate" | "preview" | "export" | "question" | "feedback" | null>(null);
  const [error, setError] = useState("");

  const selectedTemplate = useMemo(
    () => resumeTemplates.find((template) => template.id === templateId) ?? resumeTemplates[0],
    [templateId]
  );
  const filteredTemplates = useMemo(
    () => resumeTemplates.filter((template) => templateLayoutFilter === "all" || template.layout === templateLayoutFilter),
    [templateLayoutFilter]
  );
  const currentInterviewQuestion = interviewQuestions[interviewIndex] ?? null;
  const currentInterviewAnswer = interviewAnswers[interviewIndex] ?? "";
  const currentInterviewFeedback = interviewFeedbacks[interviewIndex] ?? null;
  const selectedRecruitment = recruitmentOptions.find((option) => option.id === recruitmentType) ?? recruitmentOptions[2];
  const modelReady = settings.apiKey.trim().length > 0;
  const importReady = resumeText.trim().length >= 30 && jdText.trim().length >= 30;
  const analysisReady = Boolean(analysis);
  const resumeReady = Boolean(html);
  const canAnalyze = modelReady && importReady && busy === null;

  useEffect(() => {
    const hydrateTimer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem("resume-studio-ai-settings");
        if (saved) setSettings({ ...defaultAiSettings, ...JSON.parse(saved) });
      } catch {
        setSettings(defaultAiSettings);
      } finally {
        setSettingsHydrated(true);
      }
    }, 0);

    return () => window.clearTimeout(hydrateTimer);
  }, []);

  useEffect(() => {
    if (!settingsHydrated) return;
    window.localStorage.setItem("resume-studio-ai-settings", JSON.stringify(settings));
  }, [settings, settingsHydrated]);

  function aiConfig() {
    return {
      apiKey: settings.apiKey.trim(),
      baseURL: settings.baseURL.trim() || defaultAiSettings.baseURL,
      model: settings.model.trim() || defaultAiSettings.model
    };
  }

  async function parseFile(file: File) {
    setBusy("parse");
    setError("");
    try {
      const form = new FormData();
      form.append("file", file);
      const response = await fetch("/api/parse-resume", { method: "POST", body: form });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "文件解析失败");
      setFileName(data.fileName);
      setResumeText(data.text);
    } catch (event) {
      setError(event instanceof Error ? event.message : "文件解析失败");
    } finally {
      setBusy(null);
    }
  }

  async function uploadPhoto(file: File) {
    setBusy("photo");
    setError("");
    try {
      const photoUrl = await readPhoto(file);
      const nextResume = { ...resume, photoUrl };
      setResume(nextResume);
      if (html) await renderPreview(nextResume, false);
    } catch {
      setError("照片读取失败，请换一张 JPG、PNG 或 WebP。");
    } finally {
      setBusy(null);
    }
  }

  async function analyze() {
    setBusy("analyze");
    setError("");
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ resumeText, jdText, fileName, recruitmentType, aiConfig: aiConfig() })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(`${data.error}${data.detail ? `：${data.detail}` : ""}`);
      setAnalysis(data.report);
      setActiveStep("analysis");
    } catch (event) {
      setError(event instanceof Error ? event.message : "分析失败");
    } finally {
      setBusy(null);
    }
  }

  async function generate() {
    if (!analysis) return;
    setBusy("generate");
    setError("");
    try {
      const response = await fetch("/api/generate-resume", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ resumeText, jdText, report: analysis, templateId, recruitmentType, aiConfig: aiConfig() })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(`${data.error}${data.detail ? `：${data.detail}` : ""}`);
      const nextResume = { ...data.resume, photoUrl: resume.photoUrl || data.resume.photoUrl || "" };
      setResume(nextResume);
      await renderPreview(nextResume, false);
      setActiveStep("preview");
    } catch (event) {
      setError(event instanceof Error ? event.message : "生成失败");
    } finally {
      setBusy(null);
    }
  }

  async function renderPreview(nextResume = resume, markBusy = true, nextTemplateId = templateId) {
    if (markBusy) setBusy("preview");
    setError("");
    try {
      const response = await fetch("/api/export-html", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ resume: nextResume, templateId: nextTemplateId })
      });
      const text = await response.text();
      if (!response.ok) {
        const data = JSON.parse(text);
        throw new Error(data.error || "预览生成失败");
      }
      setHtml(text);
      return text;
    } catch (event) {
      setError(event instanceof Error ? event.message : "预览生成失败");
      return "";
    } finally {
      if (markBusy) setBusy(null);
    }
  }

  async function exportPdf() {
    setBusy("export");
    setError("");
    try {
      const response = await fetch("/api/export-pdf", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ resume, templateId })
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(`${data.error}${data.detail ? `：${data.detail}` : ""}`);
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${resume.name || "resume"}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (event) {
      setError(event instanceof Error ? event.message : "PDF 导出失败");
    } finally {
      setBusy(null);
    }
  }

  function chooseTemplate(nextTemplateId: string) {
    setTemplateId(nextTemplateId);
    if (html) renderPreview(resume, false, nextTemplateId);
  }

  function updateResumeField<K extends keyof StructuredResume>(key: K, value: StructuredResume[K]) {
    setResume((current) => ({ ...current, [key]: value }));
  }

  function updateResumeLines(key: "links" | "skills" | "certifications", value: string) {
    setResume((current) => ({ ...current, [key]: splitLines(value) }));
  }

  function updateSection(group: ResumeSectionGroup, index: number, nextSection: ResumeSection) {
    setResume((current) => ({
      ...current,
      [group]: current[group].map((section, sectionIndex) => (sectionIndex === index ? nextSection : section))
    }));
  }

  function updateSectionTitle(group: ResumeSectionGroup, index: number, title: string) {
    const section = resume[group][index];
    if (!section) return;
    updateSection(group, index, { ...section, title });
  }

  function updateSectionItems(group: ResumeSectionGroup, index: number, value: string) {
    const section = resume[group][index];
    if (!section) return;
    updateSection(group, index, { ...section, items: splitLines(value) });
  }

  function addSection(group: ResumeSectionGroup) {
    const titleMap: Record<ResumeSectionGroup, string> = {
      experience: "公司 / 职位｜时间",
      projects: "项目名称｜角色",
      education: "学校 / 专业｜学历"
    };
    const itemMap: Record<ResumeSectionGroup, string> = {
      experience: "新增工作内容：负责...",
      projects: "新增项目内容：完成...",
      education: "新增教育经历：主修课程 / 荣誉 / 相关经历..."
    };
    setResume((current) => ({
      ...current,
      [group]: [...current[group], { title: titleMap[group], items: [itemMap[group]] }]
    }));
  }

  function removeSection(group: ResumeSectionGroup, index: number) {
    setResume((current) => ({
      ...current,
      [group]: current[group].filter((_, sectionIndex) => sectionIndex !== index)
    }));
  }

  function addSectionItem(group: ResumeSectionGroup, index: number) {
    const section = resume[group][index];
    if (!section) return;
    updateSection(group, index, { ...section, items: [...section.items, "新增内容要点："] });
  }

  async function applyResumeEdits() {
    await renderPreview(resume, false);
    setEditingResume(false);
  }

  async function generateInterviewPrompt() {
    if (!resumeReady) {
      setError("请先完成“优化并生成新简历”，再生成面试题。");
      return;
    }
    if (jdText.trim().length < 30) {
      setError("请先提供更完整的 JD 文本，至少 30 个字。");
      return;
    }

    setBusy("question");
    setError("");
    try {
      const response = await fetch("/api/interview-question", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ jdText, resume: compactResumeForAi(resume), aiConfig: aiConfig() })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(`${data.error}${data.detail ? `：${data.detail}` : ""}`);
      const questions: InterviewQuestion[] = data.questions || [];
      if (!questions.length) throw new Error("AI 没有返回可用的面试题，请稍后重试或换一个模型。");
      setInterviewQuestions(questions);
      setInterviewIndex(0);
      setInterviewAnswers(Array.from({ length: questions.length }, () => ""));
      setInterviewFeedbacks(Array.from({ length: questions.length }, () => null));
    } catch (event) {
      setError(event instanceof Error ? event.message : "面试题生成失败");
    } finally {
      setBusy(null);
    }
  }

  async function reviewAnswer() {
    if (!currentInterviewQuestion) {
      setError("请先生成一组面试题。");
      return;
    }
    if (currentInterviewAnswer.trim().length < 10) {
      setError("请先输入更完整的回答，至少 10 个字。");
      return;
    }

    setBusy("feedback");
    setError("");
    try {
      const response = await fetch("/api/interview-feedback", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          question: currentInterviewQuestion.question,
          answer: currentInterviewAnswer,
          jdText,
          resume: compactResumeForAi(resume),
          aiConfig: aiConfig()
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(`${data.error}${data.detail ? `：${data.detail}` : ""}`);
      setInterviewFeedbacks((current) => current.map((item, index) => index === interviewIndex ? data.feedback : item));
    } catch (event) {
      setError(event instanceof Error ? event.message : "回答分析失败");
    } finally {
      setBusy(null);
    }
  }

  function updateInterviewAnswer(value: string) {
    setInterviewAnswers((current) => {
      const next = current.length ? [...current] : Array.from({ length: interviewQuestions.length }, () => "");
      next[interviewIndex] = value;
      return next;
    });
  }

  function goNextInterviewQuestion() {
    setInterviewIndex((current) => Math.min(current + 1, interviewQuestions.length - 1));
  }

  function goPreviousInterviewQuestion() {
    setInterviewIndex((current) => Math.max(current - 1, 0));
  }

  function canOpenStep(stepId: StepId) {
    if (stepId === "model") return true;
    if (stepId === "import") return modelReady;
    if (stepId === "analysis") return modelReady && importReady;
    if (stepId === "generate") return modelReady && importReady && analysisReady;
    if (stepId === "preview") return modelReady && importReady && analysisReady && resumeReady;
    return modelReady && importReady && analysisReady && resumeReady;
  }

  function openStep(stepId: StepId) {
    if (canOpenStep(stepId)) setActiveStep(stepId);
  }

  const flowSteps: Array<{ id: StepId; title: string; description: string; status: string; ready: boolean }> = [
    { id: "model", title: "模型接入", description: "填写 DeepSeek 或 OpenAI 兼容接口，只保存在当前浏览器。", status: modelReady ? "已配置" : "待配置", ready: modelReady },
    { id: "import", title: "资料导入", description: `选择${selectedRecruitment.label}路径，上传或粘贴原简历、照片和目标 JD。`, status: importReady ? `${selectedRecruitment.label} · 资料完整` : `${selectedRecruitment.label} · 待补充`, ready: importReady },
    { id: "analysis", title: "分析匹配度", description: "提取 JD 要求，查看已有覆盖、缺口和改写重点。", status: analysis ? `${analysis.score} 分` : "待分析", ready: analysisReady },
    { id: "generate", title: "优化并生成新简历", description: "基于真实经历生成岗位定制版简历。", status: resumeReady ? "已生成" : analysis ? "可生成" : "待分析", ready: resumeReady },
    { id: "preview", title: "简历预览与模板", description: "切换模板、编辑文字并导出 PDF。", status: selectedTemplate.name, ready: resumeReady },
    { id: "interview", title: "模拟面试", description: "结合 JD 和优化后的简历连续练习面试题。", status: interviewQuestions.length ? `${interviewIndex + 1}/${interviewQuestions.length}` : "训练模式", ready: interviewQuestions.length > 0 }
  ];

  return (
    <div className="space-y-8">
      <section className="vercel-hero vercel-sweep overflow-hidden rounded-2xl border border-neutral-200 bg-white">
        <div className="px-6 py-14 text-center">
          <div className="mx-auto mb-5 inline-flex rounded-full border border-neutral-200 bg-white/90 px-3 py-1 text-xs font-medium text-neutral-600 backdrop-blur">OfferFit · 本地浏览器运行</div>
          <h1 className="mx-auto max-w-3xl text-4xl font-semibold tracking-[-0.04em] text-black md:text-6xl">让简历适配目标岗位</h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-neutral-600">按实习、校招、社招不同路径导入资料、分析匹配度、生成定制简历，再预览模板并练习面试。</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button onClick={() => setActiveStep("model")}>开始配置</Button>
          </div>
          <div className="mx-auto mt-7 flex max-w-2xl flex-wrap items-center justify-center gap-2 text-xs text-neutral-500">
            <span className="mr-1">关注 HalfAI：</span>
            {socialLinks.map((item) => (
              <a
                key={item.label}
                className="inline-flex items-center gap-1 rounded-full border border-neutral-200 bg-white/80 px-3 py-1.5 font-medium text-neutral-600 transition hover:border-neutral-300 hover:bg-white hover:text-black"
                href={item.href}
                target="_blank"
                rel="noreferrer"
              >
                {item.label}
                <ExternalLink className="size-3" />
              </a>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl space-y-3">
        {flowSteps.map((step, index) => (
          <StepPanel
            key={step.id}
            index={index + 1}
            title={step.title}
            description={step.description}
            status={step.status}
            ready={step.ready}
            disabled={!canOpenStep(step.id)}
            open={activeStep === step.id}
            onToggle={() => openStep(step.id)}
          >
            {step.id === "model" && (
              <div className="grid gap-4">
                <div className="grid gap-3 md:grid-cols-[1fr_1fr_180px]">
                  <div className="md:col-span-3">
                    <FieldLabel>API Key</FieldLabel>
                    <Input type="password" placeholder="sk-..." value={settings.apiKey} onChange={(event) => setSettings((current) => ({ ...current, apiKey: event.target.value }))} />
                  </div>
                  <div className="md:col-span-2">
                    <FieldLabel>接口地址</FieldLabel>
                    <Input value={settings.baseURL} onChange={(event) => setSettings((current) => ({ ...current, baseURL: event.target.value }))} />
                  </div>
                  <div>
                    <FieldLabel>模型</FieldLabel>
                    <Input value={settings.model} onChange={(event) => setSettings((current) => ({ ...current, model: event.target.value }))} />
                  </div>
                </div>
                <div className="flex justify-end">
                  <Button onClick={() => openStep("import")} disabled={!modelReady}>下一步：资料导入</Button>
                </div>
              </div>
            )}

            {step.id === "import" && (
              <div className="grid gap-5">
                <div>
                  <FieldLabel>招聘方式</FieldLabel>
                  <div className="grid gap-2 md:grid-cols-3">
                    {recruitmentOptions.map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setRecruitmentType(option.id)}
                        className={`rounded-xl border p-4 text-left transition ${recruitmentType === option.id ? "border-black bg-black text-white shadow-sm" : "border-neutral-200 bg-white text-black hover:border-neutral-300 hover:bg-neutral-50"}`}
                      >
                        <span className="block text-sm font-semibold">{option.label}</span>
                        <span className={`mt-1 block text-xs leading-5 ${recruitmentType === option.id ? "text-neutral-300" : "text-neutral-500"}`}>{option.description}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
                  <div className="space-y-4">
                    <div>
                      <FieldLabel>原始简历文件</FieldLabel>
                      <label className="group flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed border-neutral-300 bg-white px-4 py-4 transition hover:border-neutral-500 hover:bg-neutral-50">
                        <span className="flex min-w-0 items-center gap-3">
                          <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-neutral-200 bg-neutral-50">
                            <UploadCloud className="size-5 text-neutral-500" />
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-medium text-black">{fileName || "选择 PDF / DOCX / TXT"}</span>
                            <span className="mt-0.5 block text-xs text-neutral-500">点击上传，解析后也可以继续编辑文本</span>
                          </span>
                        </span>
                        <span className="shrink-0 rounded-md border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 group-hover:border-neutral-300">浏览</span>
                        <input className="hidden" type="file" accept=".pdf,.docx,.txt" onChange={(event) => event.target.files?.[0] && parseFile(event.target.files[0])} />
                      </label>
                      <div className="mt-2 text-xs text-neutral-400">{fileName || "支持 PDF / DOCX / TXT。"}</div>
                    </div>
                    <div>
                      <FieldLabel>个人照片</FieldLabel>
                      <div className="flex items-center gap-3">
                        <label className="flex h-24 w-20 cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-neutral-200 bg-neutral-50 transition hover:border-neutral-400">
                          {resume.photoUrl ? (
                            <span aria-label="用户头像" className="block h-full w-full bg-cover bg-center" style={{ backgroundImage: `url(${resume.photoUrl})` }} />
                          ) : (
                            <span className="grid h-full w-full place-items-center bg-neutral-50">
                              <UserRound className="size-7 text-neutral-400" />
                            </span>
                          )}
                          <input className="hidden" type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => event.target.files?.[0] && uploadPhoto(event.target.files[0])} />
                        </label>
                        <p className="text-sm leading-6 text-neutral-500">模板会自动适配照片位置。</p>
                      </div>
                    </div>
                  </div>
                  <div className="grid gap-4">
                    <div>
                      <FieldLabel>原始简历文本</FieldLabel>
                      <TextArea placeholder="粘贴原始简历文本，至少 30 个字" value={resumeText} onChange={(event) => setResumeText(event.target.value)} />
                      <div className="mt-1 text-xs text-neutral-400">当前 {resumeText.trim().length} 字</div>
                    </div>
                    <div>
                      <FieldLabel>目标岗位 JD</FieldLabel>
                      <TextArea placeholder="粘贴岗位描述 JD，至少 30 个字" value={jdText} onChange={(event) => setJdText(event.target.value)} />
                      <div className="mt-1 text-xs text-neutral-400">当前 {jdText.trim().length} 字</div>
                    </div>
                  </div>
                </div>
                {error && <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm leading-6 text-amber-800">{error}</div>}
                <div className="flex flex-wrap justify-end gap-2">
                  <Button variant="secondary" onClick={() => setActiveStep("model")}>上一步</Button>
                  <Button onClick={analyze} disabled={!canAnalyze}>
                    {busy === "analyze" ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />} 分析匹配度
                  </Button>
                </div>
              </div>
            )}

            {step.id === "analysis" && (
              <div className="space-y-5">
                {analysis ? (
                  <div className="grid gap-5 md:grid-cols-[180px_1fr]">
                    <div className="rounded-lg border border-neutral-200 bg-gradient-to-b from-neutral-950 to-neutral-800 p-5 text-white">
                      <div className="text-5xl font-semibold tracking-[-0.04em]">{analysis.score}</div>
                      <div className="mt-2 text-sm text-neutral-300">岗位匹配度</div>
                      <div className="mt-4 text-xs leading-5 text-neutral-400">{analysis.company} · {analysis.roleTitle}</div>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <h2 className="text-lg font-semibold text-black">优化方案</h2>
                        <p className="mt-1 text-sm text-neutral-500">系统会围绕 JD 关键词、已有经历证据和缺口风险重写简历。</p>
                      </div>
                      <div className="grid gap-4 md:grid-cols-2">
                        <ReportBlock title="核心要求" items={analysis.mustHaveRequirements} />
                        <ReportBlock title="已有覆盖" items={analysis.coveredStrengths} />
                        <ReportBlock title="待补缺口" items={analysis.missingGaps} />
                        <ReportBlock title="改写重点" items={analysis.rewritePriorities} />
                      </div>
                      {analysis.riskWarnings.length > 0 && (
                        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
                          <div className="font-semibold">优化前需确认</div>
                          <ul className="mt-2 space-y-1">
                            {analysis.riskWarnings.map((item) => <li key={item}>• {item}</li>)}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-neutral-200 bg-neutral-50 p-5 text-sm leading-6 text-neutral-500">请先完成资料导入，然后点击“分析匹配度”。</div>
                )}
                <div className="flex flex-wrap justify-end gap-2">
                  <Button variant="secondary" onClick={() => setActiveStep("import")}>上一步</Button>
                  <Button onClick={analysis ? () => openStep("generate") : analyze} disabled={analysis ? !canOpenStep("generate") : !canAnalyze}>
                    {analysis ? "下一步：优化生成" : "分析匹配度"}
                  </Button>
                </div>
              </div>
            )}

            {step.id === "generate" && (
              <div className="space-y-5">
                <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-5">
                  <div className="text-sm font-semibold text-black">生成岗位定制简历</div>
                  <p className="mt-2 text-sm leading-6 text-neutral-600">基于上一步的匹配报告和原始简历生成新版内容，保留真实经历，不凭空添加公司、学历、证书或结果。</p>
                </div>
                <div className="flex flex-wrap justify-end gap-2">
                  <Button variant="secondary" onClick={() => setActiveStep("analysis")}>上一步</Button>
                  <Button onClick={generate} disabled={busy !== null || !analysis}>
                    {busy === "generate" ? <Loader2 className="size-4 animate-spin" /> : <Wand2 className="size-4" />} 优化并生成新简历
                  </Button>
                  {html && <Button variant="secondary" onClick={() => openStep("preview")}>查看预览</Button>}
                </div>
              </div>
            )}

            {step.id === "preview" && (
              <div className="space-y-5">
                <div className="grid gap-5 xl:grid-cols-[320px_1fr]">
                  <div className="space-y-4">
                    <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3">
                      <MiniTemplate templateId={selectedTemplate.id} />
                      <div className="mt-3 flex items-start justify-between gap-3">
                        <div>
                          <div className="text-sm font-semibold text-black">{selectedTemplate.name}</div>
                          <div className="mt-1 text-xs leading-5 text-neutral-500">{selectedTemplate.audience}</div>
                        </div>
                        <span className="shrink-0 rounded-full border border-neutral-200 bg-white px-2 py-1 text-[11px] text-neutral-600">{selectedTemplate.density === "dense" ? "紧凑" : selectedTemplate.density === "airy" ? "舒展" : "均衡"}</span>
                      </div>
                    </div>
                    <div>
                      <FieldLabel>模板样式</FieldLabel>
                      <select
                        value={templateId}
                        onChange={(event) => chooseTemplate(event.target.value)}
                        className="min-h-11 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-black outline-none transition focus:border-neutral-400"
                      >
                        {resumeTemplates.map((template) => (
                          <option key={template.id} value={template.id}>{template.name} · {layoutName(template.layout)}</option>
                        ))}
                      </select>
                    </div>
                    <div className="flex gap-1 overflow-x-auto pb-1">
                      {[
                        ["all", "全部"],
                        ["single", "单栏"],
                        ["sidebar", "侧栏"],
                        ["split", "双栏"],
                        ["editorial", "杂志"],
                        ["timeline", "时间线"],
                        ["card", "卡片"]
                      ].map(([value, label]) => (
                        <button
                          key={value}
                          onClick={() => setTemplateLayoutFilter(value)}
                          className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition ${templateLayoutFilter === value ? "border-black bg-black text-white" : "border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300"}`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                      {filteredTemplates.map((template) => (
                        <button
                          key={template.id}
                          onClick={() => chooseTemplate(template.id)}
                          className={`flex w-full items-center gap-3 rounded-lg border p-2 text-left transition hover:border-neutral-400 ${template.id === templateId ? "border-black bg-neutral-50 text-black shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)]" : "border-neutral-200 bg-white text-neutral-700"}`}
                        >
                          <div className="w-24 shrink-0">
                            <MiniTemplate templateId={template.id} small />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-sm font-semibold">{template.name}</div>
                            <div className={template.id === templateId ? "mt-1 line-clamp-2 text-xs leading-5 text-neutral-600" : "mt-1 line-clamp-2 text-xs leading-5 text-neutral-500"}>{template.audience}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 px-5 py-4">
                      <div>
                        <h2 className="text-lg font-semibold text-black">A4 简历预览</h2>
                        <p className="mt-1 text-sm text-neutral-500">切换模板、编辑文字后再导出 PDF。</p>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="secondary" onClick={() => setEditingResume((current) => !current)} disabled={busy !== null}>
                          <PencilLine className="size-4" /> {editingResume ? "收起编辑" : "编辑简历"}
                        </Button>
                        <Button onClick={exportPdf} disabled={busy !== null}>
                          {busy === "export" ? <Loader2 className="size-4 animate-spin" /> : <FileDown className="size-4" />} 导出 PDF
                        </Button>
                      </div>
                    </div>
                    {editingResume && (
                      <ResumeEditPanel
                        resume={resume}
                        onFieldChange={updateResumeField}
                        onLinesChange={updateResumeLines}
                        onSectionTitleChange={updateSectionTitle}
                        onSectionItemsChange={updateSectionItems}
                        onAddSection={addSection}
                        onRemoveSection={removeSection}
                        onAddSectionItem={addSectionItem}
                        onCancel={() => setEditingResume(false)}
                        onApply={applyResumeEdits}
                        disabled={busy !== null}
                      />
                    )}
                    <div className="resume-preview-frame h-[900px] overflow-hidden">
                      {html ? (
                        <iframe title="简历预览" className="h-full w-full border-0" srcDoc={html} />
                      ) : (
                        <div className="grid h-full place-items-center p-8 text-center text-sm text-neutral-500">
                          完成“优化并生成新简历”后，这里会出现 A4 简历。
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap justify-end gap-2">
                  <Button variant="secondary" onClick={() => setActiveStep("generate")}>上一步</Button>
                  <Button onClick={() => openStep("interview")} disabled={!canOpenStep("interview")}>下一步：模拟面试</Button>
                </div>
              </div>
            )}

            {step.id === "interview" && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-3 py-1 text-xs font-medium text-neutral-600">
                      <MessageSquareText className="size-3.5" /> 独立功能
                    </div>
                    <h2 className="text-lg font-semibold text-black">模拟面试</h2>
                    <p className="mt-1 text-sm leading-6 text-neutral-500">结合目标 JD 和当前优化简历生成面试题；你回答后，AI 会分析更好的作答方式。</p>
                  </div>
                  <StatusPill tone={interviewFeedbacks.some(Boolean) ? "success" : "neutral"}>
                    {interviewQuestions.length ? `${interviewIndex + 1}/${interviewQuestions.length}` : "训练模式"}
                  </StatusPill>
                </div>

                <Button onClick={generateInterviewPrompt} disabled={busy !== null || jdText.trim().length < 30 || !resumeReady}>
                  {busy === "question" ? <Loader2 className="size-4 animate-spin" /> : <MessageSquareText className="size-4" />} 生成 5 道面试题
                </Button>
                {error && (
                  <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm leading-6 text-amber-800">
                    {error}
                  </div>
                )}

                {currentInterviewQuestion ? (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex gap-1">
                        {interviewQuestions.map((question, index) => (
                          <button
                            key={question.question}
                            onClick={() => setInterviewIndex(index)}
                            className={`h-2.5 rounded-full transition-all ${index === interviewIndex ? "w-8 bg-black" : interviewFeedbacks[index] ? "w-2.5 bg-emerald-500" : "w-2.5 bg-neutral-300"}`}
                            aria-label={`第 ${index + 1} 题`}
                          />
                        ))}
                      </div>
                      <div className="text-xs text-neutral-500">回答当前题后点击“分析回答”，再进入下一题。</div>
                    </div>

                    <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4">
                      <div className="text-xs font-medium text-neutral-500">第 {interviewIndex + 1} 题 · 面试官问题</div>
                      <div className="mt-2 text-base font-semibold leading-7 text-black">{currentInterviewQuestion.question}</div>
                      <div className="mt-3 text-sm leading-6 text-neutral-600">{currentInterviewQuestion.intent}</div>
                    </div>

                    <div className="grid gap-3 md:grid-cols-2">
                      <ReportBlock title="考察重点" items={currentInterviewQuestion.focus} />
                      <ReportBlock title="回答结构" items={currentInterviewQuestion.suggestedStructure} />
                    </div>

                    <div>
                      <FieldLabel>你的回答</FieldLabel>
                      <TextArea
                        placeholder="像真实面试一样回答，例如：我会先从项目背景、我的动作、结果和复盘四部分说明..."
                        value={currentInterviewAnswer}
                        onChange={(event) => updateInterviewAnswer(event.target.value)}
                      />
                      <div className="mt-1 text-xs text-neutral-400">当前 {currentInterviewAnswer.trim().length} 字</div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Button variant="secondary" onClick={goPreviousInterviewQuestion} disabled={busy !== null || interviewIndex === 0}>上一题</Button>
                      <Button variant="secondary" onClick={reviewAnswer} disabled={busy !== null || currentInterviewAnswer.trim().length < 10}>
                        {busy === "feedback" ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />} 分析回答
                      </Button>
                      <Button onClick={goNextInterviewQuestion} disabled={busy !== null || interviewIndex >= interviewQuestions.length - 1 || !currentInterviewFeedback}>下一题</Button>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-neutral-200 bg-neutral-50 p-5 text-sm leading-6 text-neutral-500">
                    {resumeReady ? "点击上方按钮生成 5 道连续面试题。" : "请先完成“分析匹配度”和“优化并生成新简历”，再生成 5 道连续面试题。"}
                  </div>
                )}

                {currentInterviewFeedback && (
                  <div className="rounded-xl border border-neutral-200 bg-white p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div className="text-sm font-semibold text-black">回答评分</div>
                        <div className="mt-1 text-xs text-neutral-500">重点看相关性、证据完整度和表达结构。</div>
                      </div>
                      <div className="text-3xl font-semibold tracking-[-0.04em] text-black">{currentInterviewFeedback.score}</div>
                    </div>
                    <div className="mt-4 grid gap-4 md:grid-cols-2">
                      <ReportBlock title="回答亮点" items={currentInterviewFeedback.strengths} />
                      <ReportBlock title="需要补强" items={currentInterviewFeedback.gaps} />
                    </div>
                    <div className="mt-4 rounded-lg border border-neutral-200 bg-neutral-50 p-4">
                      <div className="mb-2 text-sm font-semibold text-black">更好的作答示范</div>
                      <p className="whitespace-pre-wrap text-sm leading-7 text-neutral-700">{currentInterviewFeedback.betterAnswer}</p>
                    </div>
                    <div className="mt-4">
                      <ReportBlock title="可能追问" items={currentInterviewFeedback.followUpQuestions} />
                    </div>
                  </div>
                )}
              </div>
            )}
          </StepPanel>
        ))}
      </div>
    </div>
  );
}

function StepPanel({
  index,
  title,
  description,
  status,
  ready,
  disabled,
  open,
  onToggle,
  children
}: {
  index: number;
  title: string;
  description: string;
  status: string;
  ready: boolean;
  disabled: boolean;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <Card className={`soft-rise overflow-hidden p-0 transition ${open ? "border-black shadow-sm" : ""} ${disabled ? "opacity-60" : ""}`}>
      <button
        type="button"
        disabled={disabled}
        onClick={onToggle}
        className="flex w-full items-center gap-4 px-5 py-4 text-left transition hover:bg-neutral-50 disabled:cursor-not-allowed disabled:hover:bg-transparent"
      >
        <span className={`grid size-8 shrink-0 place-items-center rounded-full border text-sm font-semibold ${open ? "border-black bg-black text-white" : ready ? "border-black bg-white text-black" : "border-neutral-200 bg-white text-neutral-500"}`}>
          {String(index).padStart(2, "0")}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-base font-semibold text-black">{title}</span>
          <span className="mt-1 block text-sm leading-6 text-neutral-500">{description}</span>
        </span>
        <StatusPill tone={ready ? "success" : "neutral"}>{status}</StatusPill>
      </button>
      {open && <div className="border-t border-neutral-200 px-5 py-5">{children}</div>}
    </Card>
  );
}

function ResumeEditPanel({
  resume,
  onFieldChange,
  onLinesChange,
  onSectionTitleChange,
  onSectionItemsChange,
  onAddSection,
  onRemoveSection,
  onAddSectionItem,
  onCancel,
  onApply,
  disabled
}: {
  resume: StructuredResume;
  onFieldChange: <K extends keyof StructuredResume>(key: K, value: StructuredResume[K]) => void;
  onLinesChange: (key: "links" | "skills" | "certifications", value: string) => void;
  onSectionTitleChange: (group: ResumeSectionGroup, index: number, title: string) => void;
  onSectionItemsChange: (group: ResumeSectionGroup, index: number, value: string) => void;
  onAddSection: (group: ResumeSectionGroup) => void;
  onRemoveSection: (group: ResumeSectionGroup, index: number) => void;
  onAddSectionItem: (group: ResumeSectionGroup, index: number) => void;
  onCancel: () => void;
  onApply: () => void;
  disabled: boolean;
}) {
  return (
    <div className="border-b border-neutral-200 bg-neutral-50/70 px-5 py-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-black">编辑简历文字</h3>
          <p className="mt-1 text-sm text-neutral-500">修改这里的内容后点击“更新预览”，PDF 会按最新文字导出。</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={onCancel} disabled={disabled}>取消</Button>
          <Button onClick={onApply} disabled={disabled}>更新预览</Button>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-4">
          <div className="rounded-xl border border-neutral-200 bg-white p-4">
            <div className="mb-3 text-sm font-semibold text-black">基础信息</div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <FieldLabel>姓名</FieldLabel>
                <Input value={resume.name} onChange={(event) => onFieldChange("name", event.target.value)} />
              </div>
              <div>
                <FieldLabel>标题 / 求职方向</FieldLabel>
                <Input value={resume.headline} onChange={(event) => onFieldChange("headline", event.target.value)} />
              </div>
              <div>
                <FieldLabel>城市</FieldLabel>
                <Input value={resume.location || ""} onChange={(event) => onFieldChange("location", event.target.value)} />
              </div>
              <div>
                <FieldLabel>电话</FieldLabel>
                <Input value={resume.phone || ""} onChange={(event) => onFieldChange("phone", event.target.value)} />
              </div>
              <div className="sm:col-span-2">
                <FieldLabel>邮箱</FieldLabel>
                <Input value={resume.email || ""} onChange={(event) => onFieldChange("email", event.target.value)} />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-neutral-200 bg-white p-4">
            <div className="mb-3 text-sm font-semibold text-black">个人简介</div>
            <TextArea
              className="min-h-28"
              value={resume.summary}
              onChange={(event) => onFieldChange("summary", event.target.value)}
              placeholder="用 2-4 句概括你的岗位方向、核心能力和真实成果。"
            />
          </div>

          <div className="rounded-xl border border-neutral-200 bg-white p-4">
            <div className="mb-3 text-sm font-semibold text-black">技能、证书与链接</div>
            <div className="space-y-3">
              <div>
                <FieldLabel>核心技能（一行一个）</FieldLabel>
                <TextArea className="min-h-28" value={resume.skills.join("\n")} onChange={(event) => onLinesChange("skills", event.target.value)} />
              </div>
              <div>
                <FieldLabel>证书 / 奖项（一行一个）</FieldLabel>
                <TextArea className="min-h-24" value={resume.certifications.join("\n")} onChange={(event) => onLinesChange("certifications", event.target.value)} />
              </div>
              <div>
                <FieldLabel>作品集 / 个人链接（一行一个）</FieldLabel>
                <TextArea className="min-h-20" value={resume.links.join("\n")} onChange={(event) => onLinesChange("links", event.target.value)} />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <EditableSectionGroup
            title="工作经历"
            group="experience"
            sections={resume.experience}
            onSectionTitleChange={onSectionTitleChange}
            onSectionItemsChange={onSectionItemsChange}
            onAddSection={onAddSection}
            onRemoveSection={onRemoveSection}
            onAddSectionItem={onAddSectionItem}
          />
          <EditableSectionGroup
            title="项目经历"
            group="projects"
            sections={resume.projects}
            onSectionTitleChange={onSectionTitleChange}
            onSectionItemsChange={onSectionItemsChange}
            onAddSection={onAddSection}
            onRemoveSection={onRemoveSection}
            onAddSectionItem={onAddSectionItem}
          />
          <EditableSectionGroup
            title="教育背景"
            group="education"
            sections={resume.education}
            onSectionTitleChange={onSectionTitleChange}
            onSectionItemsChange={onSectionItemsChange}
            onAddSection={onAddSection}
            onRemoveSection={onRemoveSection}
            onAddSectionItem={onAddSectionItem}
          />
        </div>
      </div>
    </div>
  );
}

function EditableSectionGroup({
  title,
  group,
  sections,
  onSectionTitleChange,
  onSectionItemsChange,
  onAddSection,
  onRemoveSection,
  onAddSectionItem
}: {
  title: string;
  group: ResumeSectionGroup;
  sections: ResumeSection[];
  onSectionTitleChange: (group: ResumeSectionGroup, index: number, title: string) => void;
  onSectionItemsChange: (group: ResumeSectionGroup, index: number, value: string) => void;
  onAddSection: (group: ResumeSectionGroup) => void;
  onRemoveSection: (group: ResumeSectionGroup, index: number) => void;
  onAddSectionItem: (group: ResumeSectionGroup, index: number) => void;
}) {
  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="text-sm font-semibold text-black">{title}</div>
        <button
          type="button"
          onClick={() => onAddSection(group)}
          className="inline-flex items-center gap-1 rounded-md border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-black transition hover:border-neutral-300 hover:bg-neutral-50"
        >
          <Plus className="size-3.5" /> 新增
        </button>
      </div>
      <div className="space-y-4">
        {sections.map((section, index) => (
          <div key={`${group}-${index}`} className="rounded-lg border border-neutral-200 bg-neutral-50 p-3">
            <div className="mb-2 flex items-center justify-between gap-3">
              <FieldLabel>{title} {index + 1} 标题</FieldLabel>
              <button
                type="button"
                onClick={() => onRemoveSection(group, index)}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-neutral-500 transition hover:bg-white hover:text-red-600"
              >
                <Trash2 className="size-3.5" /> 删除本段
              </button>
            </div>
            <Input value={section.title} onChange={(event) => onSectionTitleChange(group, index, event.target.value)} />
            <div className="mt-3">
              <FieldLabel>内容要点（一行一个）</FieldLabel>
              <TextArea className="min-h-28 bg-white" value={section.items.join("\n")} onChange={(event) => onSectionItemsChange(group, index, event.target.value)} />
              <button
                type="button"
                onClick={() => onAddSectionItem(group, index)}
                className="mt-2 inline-flex items-center gap-1 rounded-md border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 transition hover:border-neutral-300 hover:text-black"
              >
                <Plus className="size-3.5" /> 添加一条内容
              </button>
            </div>
          </div>
        ))}
        {sections.length === 0 && (
          <div className="rounded-lg border border-dashed border-neutral-200 bg-neutral-50 p-4 text-sm leading-6 text-neutral-500">
            当前没有这一类内容，点击右上角“新增”即可添加。
          </div>
        )}
      </div>
    </div>
  );
}

function layoutName(layout: string) {
  return {
    single: "单栏",
    sidebar: "侧栏",
    split: "双栏",
    editorial: "杂志",
    timeline: "时间线",
    card: "卡片"
  }[layout] ?? "全部";
}

function MiniTemplate({ templateId, small = false }: { templateId: string; small?: boolean }) {
  const template = resumeTemplates.find((item) => item.id === templateId) ?? resumeTemplates[0];
  const split = template.layout === "sidebar" || template.layout === "split" || template.layout === "timeline";
  return (
    <div className={`overflow-hidden rounded-md border bg-white text-neutral-950 ${small ? "h-28 p-2" : "h-40 p-3"}`} style={{ borderColor: template.accent }}>
      <div className={template.layout === "card" ? "rounded-md p-2 text-white" : ""} style={template.layout === "card" ? { background: template.ink } : undefined}>
        <div className="flex gap-2">
          {template.photo !== "none" && (
            <div
              aria-label="模板头像示例"
              className={`${template.photo === "circle" ? "h-7 w-7 shrink-0 rounded-full" : template.photo === "rounded" ? "h-8 w-7 shrink-0 rounded-md" : "h-8 w-7 shrink-0 rounded-sm"} border bg-cover bg-center`}
              style={{ backgroundImage: "url(/avatar-placeholder-160.jpg)", borderColor: `${template.accent}66` }}
            />
          )}
          <div className="min-w-0 flex-1">
            <div className={`truncate text-[10px] font-bold leading-none ${template.layout === "card" ? "text-white" : "text-black"}`}>陈一鸣</div>
            <div className={`mt-1 truncate text-[8px] ${template.layout === "card" ? "text-white/70" : "text-neutral-500"}`}>AI 产品经理｜增长与效率工具</div>
          </div>
        </div>
      </div>
      <div className={`mt-2 grid gap-2 ${split ? "grid-cols-[.76fr_1fr]" : "grid-cols-1"}`}>
        <div className={`space-y-1 ${template.layout === "sidebar" ? "rounded-md p-1.5" : ""}`} style={template.layout === "sidebar" ? { background: `${template.accent}16` } : undefined}>
          <div className="text-[7px] font-bold tracking-wide" style={{ color: template.accent }}>核心技能</div>
          <div className="flex flex-wrap gap-1">
            <span className="rounded border px-1 text-[7px]" style={{ borderColor: `${template.accent}55`, color: template.accent }}>AI 工作流</span>
            <span className="rounded border px-1 text-[7px]" style={{ borderColor: `${template.accent}55`, color: template.accent }}>数据分析</span>
          </div>
          {!small && <div className="text-[7px] leading-3 text-neutral-500">上海 · chen@example.com</div>}
        </div>
        <div className="min-w-0 space-y-1">
          <div className="text-[7px] font-bold tracking-wide" style={{ color: template.accent }}>项目经历</div>
          <div className="text-[7px] leading-3 text-neutral-600">上线岗位匹配分析与结构化简历生成流程。</div>
          <div className="text-[7px] leading-3 text-neutral-600">将新用户激活率提升 28%，沉淀模板导出链路。</div>
        </div>
      </div>
    </div>
  );
}

function ReportBlock({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-lg border border-neutral-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-neutral-300">
      <h3 className="mb-2 text-sm font-semibold text-black">{title}</h3>
      <ul className="space-y-1.5 text-sm leading-6 text-neutral-600">
        {items.map((item) => <li key={item}>• {item}</li>)}
      </ul>
    </div>
  );
}
