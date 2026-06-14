import { z } from "zod";
import { analysisSchema, interviewFeedbackSchema, interviewQuestionSetSchema, structuredResumeSchema } from "@/lib/schemas";
import type { AnalysisReport, InterviewFeedback, InterviewQuestionSet, StructuredResume } from "@/lib/types";

const SYSTEM_GUARDRAILS = [
  "你是一名专业中文简历顾问。",
  "除非用户输入明确要求英文，否则所有可见内容必须使用简体中文。",
  "不得编造原简历中不存在的公司、学校、证书、日期、职位、指标或工具。",
  "如果 JD 要求的能力在简历中缺失，只能写入缺口或真实性备注，不能假装候选人具备。",
  "只返回严格 JSON，不要返回 Markdown 代码块。"
].join(" ");

export type AiConfig = {
  apiKey?: string;
  baseURL?: string;
  model?: string;
};

type RecruitmentType = "internship" | "campus" | "experienced";

function apiKey(config?: AiConfig) {
  const apiKey = config?.apiKey || process.env.DEEPSEEK_API_KEY;
  if (!apiKey) {
    throw new Error("缺少 API Key。请在页面里的“模型接入”中填写 DeepSeek API Key。");
  }
  return apiKey;
}

function baseUrl(config?: AiConfig) {
  return (config?.baseURL || process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com").replace(/\/+$/, "");
}

function model(config?: AiConfig) {
  return config?.model || process.env.DEEPSEEK_MODEL || "deepseek-v4-flash";
}

function extractJson(content: string) {
  const trimmed = content.trim();
  const first = trimmed.indexOf("{");
  const last = trimmed.lastIndexOf("}");
  if (first === -1 || last === -1) return trimmed;
  return trimmed.slice(first, last + 1);
}

function recruitmentGuidance(type?: RecruitmentType | string) {
  if (type === "internship") {
    return [
      "招聘方式：实习。",
      "候选人可能缺少正式工作经历，应优先挖掘课程项目、校园项目、社团/学生组织、竞赛、实验室、志愿活动、兼职、个人作品和可迁移能力。",
      "分析匹配度时，不要因为没有社招级工作经历而过度扣分；重点判断校园经历是否能证明 JD 所需能力。",
      "生成简历时，可以把校园项目放入项目经历或教育背景中强化，但不得编造实习、公司、指标或证书。"
    ].join("\n");
  }
  if (type === "campus") {
    return [
      "招聘方式：校招。",
      "应平衡教育背景、实习实践、课程/科研/竞赛项目、社团经历和岗位潜力。",
      "分析匹配度时，重点看基础能力、学习能力、项目相关性和表达完整度，而不是只看多年工作结果。",
      "生成简历时，优先强化与 JD 能力相近的校园项目、实习片段和技能证据；不得虚构公司、奖项或量化结果。"
    ].join("\n");
  }
  return [
    "招聘方式：社招。",
    "应重点关注正式工作经历、岗位职责、业务成果、协作范围、工具方法和可验证指标。",
    "分析匹配度时，优先评估 JD 核心职责与已有工作成果之间的证据强度。",
    "生成简历时，突出最近和最相关的工作经历，保留真实指标，不得新增原简历没有的结果。"
  ].join("\n");
}

async function completeJson<T>(prompt: string, schema: z.ZodSchema<T>, config?: AiConfig): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 90_000);
  let response: Response;

  try {
    response = await fetch(`${baseUrl(config)}/chat/completions`, {
      method: "POST",
      signal: controller.signal,
      headers: {
        "content-type": "application/json",
        "authorization": `Bearer ${apiKey(config)}`
      },
      body: JSON.stringify({
        model: model(config),
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM_GUARDRAILS },
          { role: "user", content: prompt }
        ]
      })
    });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error(`连接 ${baseUrl(config)} 超时，请稍后重试，或换一个 OpenAI 兼容接口地址。`);
    }
    throw new Error(`无法连接 ${baseUrl(config)}，当前部署环境可能访问不到该接口。请检查接口地址，或换一个可从 Cloudflare 访问的 OpenAI 兼容网关。`);
  } finally {
    clearTimeout(timeout);
  }

  const rawText = await response.text();
  if (!response.ok) {
    let detail = rawText;
    try {
      const data = JSON.parse(rawText) as { error?: { message?: string } | string; message?: string };
      detail = typeof data.error === "string" ? data.error : data.error?.message || data.message || rawText;
    } catch {
      detail = rawText;
    }
    throw new Error(`DeepSeek 返回 ${response.status}：${detail || response.statusText}`);
  }

  const data = JSON.parse(rawText) as { choices?: Array<{ message?: { content?: string } }> };
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error("AI 返回了空内容。");
  return schema.parse(JSON.parse(extractJson(content)));
}

export async function analyzeResumeForJd(resumeText: string, jdText: string, config?: AiConfig, recruitmentType?: RecruitmentType | string): Promise<AnalysisReport> {
  return completeJson(
    `请用简体中文分析这份简历与目标 JD 的匹配度。返回 JSON，结构如下：
{
  "score": number,
  "roleTitle": string,
  "company": string,
  "jdKeywords": string[],
  "mustHaveRequirements": string[],
  "coveredStrengths": string[],
  "missingGaps": string[],
  "rewritePriorities": string[],
  "riskWarnings": string[]
}

招聘优化策略：
${recruitmentGuidance(recruitmentType)}

原始简历：
${resumeText}

目标 JD：
${jdText}`,
    analysisSchema,
    config
  );
}

export async function generateTailoredResume(resumeText: string, jdText: string, report: AnalysisReport, config?: AiConfig, recruitmentType?: RecruitmentType | string): Promise<StructuredResume> {
  return completeJson(
    `请根据目标 JD 改写一份简体中文简历，只能使用原始简历中已有事实。返回 JSON，结构如下：
{
  "name": string,
  "headline": string,
  "photoUrl": string,
  "location": string,
  "email": string,
  "phone": string,
  "links": string[],
  "summary": string,
  "skills": string[],
  "experience": [{"title": string, "items": string[]}],
  "projects": [{"title": string, "items": string[]}],
  "education": [{"title": string, "items": string[]}],
  "certifications": string[],
  "truthNotes": string[]
}

请根据分析报告排序和强化相关经历。不要编造。photoUrl 如果原始信息中没有，请返回空字符串。

招聘优化策略：
${recruitmentGuidance(recruitmentType)}

分析报告：
${JSON.stringify(report)}

原始简历：
${resumeText}

目标 JD：
${jdText}`,
    structuredResumeSchema,
    config
  );
}

export async function rewriteResumeSection(sectionText: string, jdText: string, config?: AiConfig) {
  const result = await completeJson(
    `请用简体中文重写一个简历段落，只能使用提供的事实。返回 {"items": string[], "truthNotes": string[]}。

段落：
${sectionText}

JD:
${jdText}`,
    z.object({ items: z.array(z.string()), truthNotes: z.array(z.string()) }),
    config
  );
  return result;
}

export async function generateInterviewQuestions(jdText: string, resume: StructuredResume, config?: AiConfig): Promise<InterviewQuestionSet> {
  return completeJson(
    `请基于目标 JD 和用户已经优化后的简历，生成 5 个真实面试中很可能出现的问题。返回 JSON，结构如下：
{
  "questions": [
    {
      "question": string,
      "intent": string,
      "focus": string[],
      "suggestedStructure": string[]
    }
  ]
}

要求：
1. 必须使用简体中文。
2. 5 个问题要覆盖：自我介绍/动机、核心项目、岗位能力、压力或冲突、反问或职业规划。
3. 不要假设候选人有简历中不存在的经历。
4. 每个问题都要和 JD 的核心要求、简历里已有经历强相关。
5. suggestedStructure 给出回答框架，不要替用户编造细节。

目标 JD：
${jdText}

优化后的简历：
${JSON.stringify(resume)}`,
    interviewQuestionSetSchema,
    config
  );
}

export async function reviewInterviewAnswer(
  question: string,
  answer: string,
  jdText: string,
  resume: StructuredResume,
  config?: AiConfig
): Promise<InterviewFeedback> {
  return completeJson(
    `请作为中文求职面试教练，基于目标 JD、优化后的简历、面试问题和用户回答，分析用户应该怎样回答会更好。返回 JSON，结构如下：
{
  "score": number,
  "strengths": string[],
  "gaps": string[],
  "betterAnswer": string,
  "followUpQuestions": string[]
}

要求：
1. 必须使用简体中文。
2. betterAnswer 必须只使用简历和用户回答中已经出现的事实，不得编造公司、项目、数据、工具、证书或经历。
3. 如果缺少关键事实，请在 gaps 中指出，并在 betterAnswer 中用“可补充：...”提示用户需要补充，而不是直接虚构。
4. 回答要像真实面试口径，结构清楚、自然，不要像简历条目。

目标 JD：
${jdText}

优化后的简历：
${JSON.stringify(resume)}

面试问题：
${question}

用户回答：
${answer}`,
    interviewFeedbackSchema,
    config
  );
}
