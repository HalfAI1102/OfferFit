import { getTemplate } from "@/lib/templates";
import type { ResumeSection, StructuredResume } from "@/lib/types";

function escapeHtml(value = "") {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char] ?? char);
}

function list(items: string[]) {
  return `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
}

function block(title: string, html: string) {
  if (!html.trim()) return "";
  return `<section class="section"><h2>${escapeHtml(title)}</h2>${html}</section>`;
}

function entries(items: ResumeSection[]) {
  return items.map((entry) => `<article class="entry"><h3>${escapeHtml(entry.title)}</h3>${list(entry.items)}</article>`).join("");
}

function chips(items: string[]) {
  return `<div class="chips">${items.map((item) => `<span>${escapeHtml(item)}</span>`).join("")}</div>`;
}

function photo(resume: StructuredResume, shape: string) {
  if (shape === "none") return "";
  if (resume.photoUrl) {
    return `<div class="photo-slot"><img class="photo photo-${shape}" src="${escapeHtml(resume.photoUrl)}" alt="${escapeHtml(resume.name)}的照片" /></div>`;
  }
  return `<div class="photo-slot"><div class="photo photo-${shape} placeholder">${escapeHtml(resume.name.slice(0, 1) || "照")}</div></div>`;
}

function header(resume: StructuredResume, photoHtml: string, meta: string) {
  return `<header class="${photoHtml ? "has-photo" : "no-photo"}">
    <div class="profile-label">个人简历</div>
    <div class="identity">
      <div class="identity-text">
        <h1>${escapeHtml(resume.name)}</h1>
        <p class="headline">${escapeHtml(resume.headline)}</p>
        <p class="meta">${meta}</p>
      </div>
      ${photoHtml}
    </div>
  </header>`;
}

function variantFor(id: string) {
  let hash = 0;
  for (const char of id) hash = (hash + char.charCodeAt(0)) % 6;
  return hash;
}

export function renderResumeHtml(resume: StructuredResume, templateId: string) {
  const template = getTemplate(templateId);
  const variant = variantFor(template.id);
  const meta = [resume.location, resume.email, resume.phone, ...resume.links].filter(Boolean).map((item) => escapeHtml(String(item))).join(" · ");
  const photoHtml = photo(resume, template.photo);
  const left = [
    block("求职意向", `<p>${escapeHtml(resume.headline)}</p>`),
    block("专业优势", `<p>${escapeHtml(resume.summary)}</p>`),
    block("教育背景", entries(resume.education)),
    block("技能证书", chips([...resume.skills, ...resume.certifications]))
  ].join("");
  const right = [
    block("工作经历", entries(resume.experience)),
    block("项目经历", entries(resume.projects))
  ].join("");

  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(resume.name)} - ${escapeHtml(template.name)}</title>
  <style>
    :root {
      --accent: ${template.accent};
      --paper: ${template.paper};
      --ink: ${template.ink};
      --muted: ${template.muted};
      --soft: color-mix(in srgb, var(--accent) 9%, white);
      --line: color-mix(in srgb, var(--accent) 18%, #d8dee8);
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: #edf0f5;
      color: var(--ink);
      font-family: "PingFang SC", "Microsoft YaHei", "Noto Sans SC", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }
    .page {
      width: min(100%, 794px);
      min-height: 1123px;
      margin: 24px auto;
      background: var(--paper);
      padding: 46px 50px;
      box-shadow: 0 26px 80px rgba(15, 23, 42, .18);
      position: relative;
      overflow: visible;
    }
    .page::before { content: ""; position: absolute; inset: 0 0 auto 0; height: 4px; background: var(--accent); }
    header { position: relative; padding-bottom: 22px; margin-bottom: 24px; border-bottom: 1px solid var(--line); z-index: 1; overflow: visible; }
    .profile-label { margin-bottom: 12px; color: var(--accent); font-size: 13px; font-weight: 850; letter-spacing: .18em; }
    .identity { display: grid; grid-template-columns: minmax(0, 1fr); gap: 22px; align-items: start; }
    .has-photo .identity { grid-template-columns: minmax(0, 1fr) 116px; }
    .no-photo .identity { max-width: 100%; }
    .identity-text { min-width: 0; padding-top: 2px; }
    h1 { margin: 0; font-size: 36px; line-height: 1.08; letter-spacing: 0; font-weight: 850; }
    .headline { margin: 8px 0 0; color: var(--accent); font-size: 15px; font-weight: 750; }
    .meta { margin: 10px 0 0; color: var(--muted); font-size: 11.5px; line-height: 1.7; overflow-wrap: anywhere; }
    .photo-slot { position: relative; z-index: 3; display: grid; width: 116px; min-height: 116px; place-items: center; justify-self: end; align-self: start; padding: 6px; overflow: visible; }
    .photo-slot::before { content: ""; position: absolute; inset: 0; border-radius: 18px; background: color-mix(in srgb, var(--accent) 5%, white); opacity: .72; }
    .photo { position: relative; z-index: 2; display: block; flex: 0 0 auto; width: 82px; height: 102px; object-fit: cover; object-position: center top; border: 3px solid white; box-shadow: 0 12px 28px rgba(15,23,42,.14); background: white; }
    .photo-circle { width: 90px; height: 90px; border-radius: 999px; }
    .photo-rounded { border-radius: 14px; }
    .photo-square { border-radius: 4px; }
    .placeholder { display: grid; place-items: center; color: var(--accent); font-size: 34px; font-weight: 850; }
    .content { display: grid; gap: 26px; }
    .main, .side { min-width: 0; }
    h2 { margin: 0 0 11px; color: var(--accent); font-size: 12px; font-weight: 850; letter-spacing: .12em; text-transform: uppercase; }
    h3 { margin: 0 0 7px; font-size: 14px; line-height: 1.45; font-weight: 800; }
    .section { break-inside: avoid; margin-bottom: 20px; }
    p, li { color: #273244; font-size: 12.2px; line-height: 1.64; }
    ul { margin: 0; padding-left: 16px; }
    li + li { margin-top: 5px; }
    .entry + .entry { margin-top: 15px; }
    .chips { display: flex; flex-wrap: wrap; gap: 8px; }
    .chips span { border: 1px solid var(--line); background: var(--soft); color: var(--ink); border-radius: 999px; padding: 5px 9px; font-size: 10.5px; font-weight: 650; }
    .layout-sidebar { padding-left: 34px; }
    .layout-sidebar .content { grid-template-columns: 228px 1fr; gap: 28px; }
    .layout-sidebar .side { background: var(--soft); border-radius: 18px; padding: 22px 20px; margin-left: 0; }
    .layout-sidebar header { border-bottom: 0; }
    .layout-sidebar::after { content: ""; position: absolute; top: 86px; left: 18px; width: 4px; height: 118px; border-radius: 999px; background: var(--accent); z-index: 0; }

    .layout-split .content { grid-template-columns: .86fr 1.34fr; gap: 30px; }
    .layout-split .side { border-right: 1px solid var(--line); padding-right: 24px; }
    .layout-split header { padding: 0 0 22px; }

    .layout-editorial header { background: var(--soft); margin: -18px -20px 28px; padding: 32px 34px 28px; border-radius: 18px; border: 0; }
    .layout-editorial .content { grid-template-columns: 1.25fr .9fr; }
    .layout-editorial h2 { font-size: 12px; color: var(--ink); }
    .layout-editorial h2::after { content: ""; display: block; width: 42px; height: 3px; margin-top: 8px; background: var(--accent); }
    .layout-editorial h1 { font-size: 42px; }

    .layout-timeline .content { grid-template-columns: .86fr 1.34fr; }
    .layout-timeline .main .entry { position: relative; padding-left: 24px; border-left: 2px solid var(--line); }
    .layout-timeline .main .entry::before { content: ""; position: absolute; left: -6px; top: 4px; width: 10px; height: 10px; border-radius: 999px; background: var(--accent); box-shadow: 0 0 0 5px var(--soft); }
    .layout-timeline .main h2 { padding-left: 24px; }

    .layout-card .content { grid-template-columns: 1fr 1fr; }
    .layout-card .section { border: 1px solid var(--line); border-radius: 8px; padding: 15px; background: rgba(255,255,255,.72); box-shadow: none; }
    .layout-card header { border: 1px solid var(--line); background: var(--soft); color: var(--ink); padding: 24px; border-radius: 8px; }
    .layout-card header .headline { color: var(--accent); }
    .layout-card header .meta { color: var(--muted); }

    .variant-1 header { border-bottom: 0; }
    .variant-1 h2 { display: flex; align-items: center; gap: 9px; }
    .variant-1 h2::before { content: ""; width: 18px; height: 2px; background: var(--accent); }

    .variant-2::before { height: 0; }
    .variant-2 header { margin: -24px -26px 28px; padding: 28px 30px 24px; background: var(--soft); color: var(--ink); border: 1px solid var(--line); border-radius: 8px; }
    .variant-2 header .headline { color: var(--accent); }
    .variant-2 header .meta { color: var(--muted); }
    .variant-2 .photo { border-color: white; }

    .variant-3 .section { border-top: 1px solid var(--line); padding-top: 12px; }
    .variant-3 .side .section:first-child, .variant-3 .main .section:first-child { border-top: 0; padding-top: 0; }
    .variant-3 h2 { color: var(--ink); }

    .variant-4::before { inset: 24px 24px auto; height: 1px; background: var(--line); }
    .variant-4 header { text-align: center; }
    .variant-4 .identity, .variant-4 .has-photo .identity { grid-template-columns: 1fr; justify-items: center; }
    .variant-4 .identity-text { order: 2; }
    .variant-4 .photo-slot { order: 1; justify-self: center; margin-bottom: 10px; }
    .variant-4 h2 { color: var(--ink); border-bottom: 1px solid var(--line); padding-bottom: 7px; }

    .variant-5 .side .section { background: var(--soft); border-radius: 14px; padding: 14px; }
    .variant-5 .main .section { padding-left: 16px; border-left: 3px solid var(--line); }

    .density-airy .page { padding: 56px; }
    .density-airy p, .density-airy li { font-size: 14px; line-height: 1.82; }
    .density-dense .page { padding: 40px; }
    .density-dense p, .density-dense li { font-size: 12px; line-height: 1.58; }
    .density-dense .section { margin-bottom: 16px; }

    @page { size: A4; margin: 12mm; }
    @media print {
      body { background: white; }
      .page { width: auto; min-height: auto; margin: 0; padding: 0; box-shadow: none; overflow: visible; }
      .page::before { display: none; }
    }
    @media (max-width: 760px) {
      .page { margin: 0; padding: 28px; min-height: auto; }
      .content, .layout-sidebar .content, .layout-split .content, .layout-editorial .content, .layout-timeline .content, .layout-card .content { grid-template-columns: 1fr; }
      .layout-split .side { border-right: 0; padding-right: 0; }
      .layout-sidebar { padding-left: 28px; }
      .layout-sidebar .side { margin-left: 0; border-radius: 18px; padding: 18px; }
      .layout-sidebar::after { display: none; }
      .variant-2 header { margin: -28px -28px 24px; padding: 30px 28px 24px; }
      .has-photo .identity { grid-template-columns: minmax(0, 1fr) 92px; align-items: flex-start; gap: 14px; }
      h1 { font-size: 30px; }
      .photo-slot { width: 92px; min-height: 92px; padding: 4px; }
      .photo { width: 68px; height: 82px; }
      .photo-circle { width: 74px; height: 74px; }
    }
  </style>
</head>
<body>
  <main class="page density-${template.density} layout-${template.layout} variant-${variant}">
    ${header(resume, photoHtml, meta)}
    <div class="content">
      <aside class="side">${left}</aside>
      <div class="main">${right}</div>
    </div>
  </main>
</body>
</html>`;
}
