"use client";

import { useEffect, useState } from "react";

type Report = {
  id: number;
  type: string;
  scope: string;
  scopePath?: string | null;
  summaryMarkdown: string;
  createdAt: string;
};

export default function ReviewPage() {
  const [type, setType] = useState("daily");
  const [scope, setScope] = useState("today");
  const [scopePath, setScopePath] = useState("");
  const [report, setReport] = useState("");
  const [reports, setReports] = useState<Report[]>([]);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    loadReports();
  }, []);

  async function loadReports() {
    const response = await fetch("/api/reports");
    const json = await response.json();
    setReports(json.reports || []);
  }

  async function createReport() {
    setBusy(true);
    setStatus("生成报告中...");
    setReport("");
    const response = await fetch("/api/review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, scope, scopePath: scope === "directory" ? scopePath : undefined })
    });
    const json = await response.json();
    setBusy(false);
    if (!response.ok) {
      setStatus(json.error || "生成失败");
      return;
    }
    setStatus("完成");
    setReport(json.summaryMarkdown);
    await loadReports();
  }

  function downloadCurrent() {
    const blob = new Blob([report], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `review-${Date.now()}.md`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="page">
      <section className="hero">
        <div>
          <h1>复盘与纠错</h1>
          <p>手动生成学习复盘、错误纠正和整理建议，报告不会修改原笔记。</p>
        </div>
      </section>
      <section className="panel">
        <div className="grid two">
          <label>
            报告类型
            <select value={type} onChange={(event) => setType(event.target.value)}>
              <option value="daily">学习复盘</option>
              <option value="correction">错误纠正</option>
              <option value="organize">笔记整理</option>
            </select>
          </label>
          <label>
            范围
            <select value={scope} onChange={(event) => setScope(event.target.value)}>
              <option value="today">今日修改</option>
              <option value="week">最近 7 天</option>
              <option value="all">全部笔记</option>
              <option value="directory">指定目录</option>
            </select>
          </label>
        </div>
        {scope === "directory" ? (
          <label>
            目录路径
            <input value={scopePath} onChange={(event) => setScopePath(event.target.value)} placeholder="例如 frontend/react" />
          </label>
        ) : null}
        <div className="toolbar" style={{ marginTop: 12 }}>
          <button disabled={busy} onClick={createReport}>
            生成报告
          </button>
          <button className="secondary" disabled={!report} onClick={downloadCurrent}>
            导出 Markdown
          </button>
          <span className={`status ${status.includes("失败") ? "error" : ""}`}>{status}</span>
        </div>
      </section>
      {report ? (
        <section className="panel">
          <h2>当前报告</h2>
          <div className="report">{report}</div>
        </section>
      ) : null}
      <section className="panel">
        <h2>历史报告</h2>
        <div className="grid">
          {reports.map((item) => (
            <button className="secondary" key={item.id} onClick={() => setReport(item.summaryMarkdown)}>
              #{item.id} {item.type} / {item.scope} / {new Date(item.createdAt).toLocaleString()}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
