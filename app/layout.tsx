import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OfferFit",
  description: "AI 简历定制、岗位匹配与模拟面试工具"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
