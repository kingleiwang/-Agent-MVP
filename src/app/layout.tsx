import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "技术笔记 Agent",
  description: "本地 Markdown 笔记库 + DeepSeek 的个人学习 Agent"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>
        <div className="shell">
          <aside className="sidebar">
            <Link href="/" className="brand">
              技术笔记 Agent
            </Link>
            <nav>
              <Link href="/notes">笔记</Link>
              <Link href="/ask">问答</Link>
              <Link href="/review">复盘</Link>
              <Link href="/settings">设置</Link>
            </nav>
          </aside>
          <main className="content">{children}</main>
        </div>
      </body>
    </html>
  );
}
