import type { ResumeTemplate, StructuredResume } from "@/lib/types";

export const resumeTemplates: ResumeTemplate[] = [
  { id: "minimal-executive", name: "黑白留白", audience: "克制单栏 / 强信息秩序", accent: "#111827", paper: "#ffffff", ink: "#111827", muted: "#667085", density: "balanced", layout: "single", photo: "circle" },
  { id: "product-manager", name: "蓝紫双栏", audience: "柔和科技感 / 左右分区", accent: "#5e6ad2", paper: "#fbfbff", ink: "#151628", muted: "#6c6f85", density: "balanced", layout: "split", photo: "rounded" },
  { id: "software-engineer", name: "蓝调侧栏", audience: "高密度 / 技能侧栏突出", accent: "#2563eb", paper: "#f8fbff", ink: "#102033", muted: "#5d6b80", density: "dense", layout: "sidebar", photo: "square" },
  { id: "data-analyst", name: "青色时间线", audience: "项目路径清晰 / 节点感", accent: "#0891b2", paper: "#f7fcfd", ink: "#102a33", muted: "#5a7179", density: "dense", layout: "timeline", photo: "circle" },
  { id: "ai-research", name: "紫调论文", audience: "无头像 / 研究型信息层级", accent: "#7c3aed", paper: "#fbf8ff", ink: "#1f1733", muted: "#6d6185", density: "dense", layout: "single", photo: "none" },
  { id: "consulting", name: "琥珀杂志", audience: "顾问感 / 大块摘要区", accent: "#b45309", paper: "#fffaf3", ink: "#2f2114", muted: "#7c6957", density: "balanced", layout: "editorial", photo: "rounded" },
  { id: "finance", name: "墨绿窄页", audience: "稳重单栏 / 指标友好", accent: "#166534", paper: "#f8fbf7", ink: "#102116", muted: "#60705f", density: "dense", layout: "single", photo: "square" },
  { id: "marketing-growth", name: "玫红卡片", audience: "模块化 / 成果醒目", accent: "#db2777", paper: "#fff7fb", ink: "#301523", muted: "#7b6170", density: "balanced", layout: "card", photo: "circle" },
  { id: "operations", name: "绿松石侧栏", audience: "流程型 / 左栏快速扫描", accent: "#0f766e", paper: "#f7fcfb", ink: "#102927", muted: "#58716d", density: "balanced", layout: "sidebar", photo: "rounded" },
  { id: "designer-portfolio", name: "橙色画册", audience: "轻作品集 / 视觉叙事", accent: "#ea580c", paper: "#fff9f4", ink: "#2f1e12", muted: "#7a6354", density: "airy", layout: "editorial", photo: "circle" },
  { id: "fresh-graduate", name: "靛蓝卡片", audience: "轻量模块 / 经历较少也饱满", accent: "#4f46e5", paper: "#fafaff", ink: "#171733", muted: "#686887", density: "airy", layout: "card", photo: "rounded" },
  { id: "career-switcher", name: "紫色路径", audience: "转型叙事 / 章节推进", accent: "#9333ea", paper: "#fbf7ff", ink: "#281439", muted: "#716079", density: "balanced", layout: "timeline", photo: "circle" },
  { id: "bilingual-cn-en", name: "黑白双语", audience: "极简双栏 / 中英信息并列", accent: "#0f172a", paper: "#ffffff", ink: "#0f172a", muted: "#64748b", density: "dense", layout: "split", photo: "square" },
  { id: "academic", name: "灰阶档案", audience: "论文式 / 无头像严肃版", accent: "#475569", paper: "#fafafa", ink: "#1f2937", muted: "#6b7280", density: "dense", layout: "single", photo: "none" },
  { id: "startup", name: "绿色全栈", audience: "活力侧栏 / 复合能力展示", accent: "#16a34a", paper: "#f8fff9", ink: "#102418", muted: "#5b705e", density: "balanced", layout: "sidebar", photo: "circle" },
  { id: "corporate-classic", name: "企业蓝线", audience: "经典单栏 / 传统投递友好", accent: "#1d4ed8", paper: "#ffffff", ink: "#14213d", muted: "#5f6f89", density: "balanced", layout: "single", photo: "rounded" },
  { id: "sales-consultant", name: "红色动能", audience: "强结果 / 成交数字突出", accent: "#dc2626", paper: "#fffafa", ink: "#2f1313", muted: "#7f5f5f", density: "balanced", layout: "sidebar", photo: "circle" },
  { id: "teacher-education", name: "蓝白课堂", audience: "亲和留白 / 经历时间感", accent: "#2563eb", paper: "#f8fbff", ink: "#15243d", muted: "#607089", density: "airy", layout: "timeline", photo: "rounded" },
  { id: "medical-nursing", name: "薄荷双栏", audience: "干净专业 / 证书信息清晰", accent: "#059669", paper: "#f7fdfb", ink: "#102b23", muted: "#5b736b", density: "dense", layout: "split", photo: "square" },
  { id: "hr-admin", name: "紫白模块", audience: "亲和卡片 / 组织能力呈现", accent: "#7c3aed", paper: "#fbf8ff", ink: "#26163d", muted: "#70637f", density: "balanced", layout: "card", photo: "circle" },
  { id: "legal-compliance", name: "深灰条文", audience: "严谨单栏 / 风险与规范感", accent: "#334155", paper: "#fbfbfb", ink: "#172033", muted: "#687385", density: "dense", layout: "single", photo: "none" },
  { id: "customer-success", name: "青绿服务", audience: "客户导向 / 侧栏亮点", accent: "#0d9488", paper: "#f7fffd", ink: "#102b2a", muted: "#5c7471", density: "balanced", layout: "sidebar", photo: "rounded" },
  { id: "foreign-trade", name: "海军蓝栏", audience: "国际感 / 双栏语言能力", accent: "#1d4ed8", paper: "#f8fbff", ink: "#102040", muted: "#5f6f8a", density: "dense", layout: "split", photo: "square" },
  { id: "ecommerce-operator", name: "橙色货架", audience: "运营指标 / 卡片分组", accent: "#ea580c", paper: "#fff8f2", ink: "#321b0e", muted: "#7a6658", density: "dense", layout: "card", photo: "circle" },
  { id: "content-editor", name: "粉色刊物", audience: "文字叙事 / 章节呼吸感", accent: "#be185d", paper: "#fff8fb", ink: "#321423", muted: "#7a6270", density: "airy", layout: "editorial", photo: "rounded" },
  { id: "project-manager", name: "靛蓝节点", audience: "里程碑 / 项目推进感", accent: "#4f46e5", paper: "#fafaff", ink: "#171633", muted: "#666987", density: "balanced", layout: "timeline", photo: "square" },
  { id: "mechanical-engineer", name: "工业灰栏", audience: "参数化 / 技术信息密集", accent: "#475569", paper: "#fafafa", ink: "#202734", muted: "#66707f", density: "dense", layout: "sidebar", photo: "square" },
  { id: "civil-engineering", name: "砂岩单栏", audience: "稳重工程 / 长经历友好", accent: "#92400e", paper: "#fffaf2", ink: "#2c2115", muted: "#796a58", density: "dense", layout: "single", photo: "rounded" },
  { id: "quality-engineer", name: "天蓝质检", audience: "标准体系 / 双栏审阅", accent: "#0369a1", paper: "#f7fbff", ink: "#102334", muted: "#5c7080", density: "dense", layout: "split", photo: "none" },
  { id: "public-service", name: "公文黑线", audience: "朴素正式 / 审核友好", accent: "#1f2937", paper: "#ffffff", ink: "#111827", muted: "#667085", density: "balanced", layout: "single", photo: "circle" },
  { id: "banking", name: "深绿柜台", audience: "稳健侧栏 / 资质突出", accent: "#14532d", paper: "#f8fbf8", ink: "#102116", muted: "#5f725f", density: "dense", layout: "sidebar", photo: "rounded" },
  { id: "accounting", name: "青绿账本", audience: "数字清楚 / 单栏紧凑", accent: "#0f766e", paper: "#f7fcfb", ink: "#102927", muted: "#5b716e", density: "dense", layout: "single", photo: "square" },
  { id: "translator", name: "蓝紫译页", audience: "语言信息 / 杂志式排版", accent: "#4338ca", paper: "#fafaff", ink: "#1b1834", muted: "#696780", density: "balanced", layout: "editorial", photo: "circle" },
  { id: "event-planner", name: "暖橙舞台", audience: "活动成果 / 卡片节奏", accent: "#c2410c", paper: "#fff8f2", ink: "#331b0f", muted: "#7d6657", density: "balanced", layout: "card", photo: "rounded" },
  { id: "real-estate", name: "金棕侧栏", audience: "商务外向 / 业绩展示", accent: "#854d0e", paper: "#fffaf0", ink: "#2e2111", muted: "#766957", density: "balanced", layout: "sidebar", photo: "circle" },
  { id: "cover-letter", name: "自荐封面", audience: "封面式 / 留白叙事", accent: "#111827", paper: "#ffffff", ink: "#111827", muted: "#667085", density: "airy", layout: "editorial", photo: "rounded" }
];

export const sampleResume: StructuredResume = {
  name: "陈一鸣",
  headline: "AI 产品经理｜简历智能化与招聘效率优化",
  location: "上海",
  email: "chen@example.com",
  phone: "+86 138 0000 0000",
  photoUrl: "",
  links: ["作品集：chen.example.com", "GitHub：github.com/chen"],
  summary: "专注 AI 工作流产品、用户研究与增长指标优化，擅长把招聘、简历和效率类的模糊问题拆解为可落地的软件流程。",
  skills: ["AI 产品设计", "JD 匹配分析", "提示词工程", "用户研究", "数据分析", "A/B 测试"],
  experience: [
    {
      title: "高级产品经理｜未来招聘科技",
      items: [
        "负责 AI 简历定制工作流从 0 到 1 上线，两个月内将新用户激活率提升 28%。",
        "与工程团队定义结构化生成、人工确认状态和可导出模板的数据协议。",
        "基于 JD 关键词抽取、经历覆盖映射和招聘反馈，搭建岗位匹配评分模型。"
      ]
    }
  ],
  projects: [
    {
      title: "简历智能工作台",
      items: [
        "设计简历/JD 对比链路，在改写前提示缺失证据，降低 AI 编造风险。",
        "创建多套适合 A4 打印的中文简历模板，支持头像、移动端预览和 HTML 导出。"
      ]
    }
  ],
  education: [{ title: "计算机科学本科｜示例大学", items: ["主修课程：自然语言处理、人机交互、数据挖掘"] }],
  certifications: ["深度学习专项课程", "敏捷产品负责人认证"],
  truthNotes: []
};

export function getTemplate(id?: string) {
  return resumeTemplates.find((template) => template.id === id) ?? resumeTemplates[0];
}
