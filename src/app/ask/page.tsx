"use client";

import { useState } from "react";

type Citation = {
  notePath: string;
  headingPath: string;
  preview: string;
  score: number;
};

export default function AskPage() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [citations, setCitations] = useState<Citation[]>([]);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function ask() {
    setBusy(true);
    setStatus("检索笔记并调用 DeepSeek...");
    setAnswer("");
    setCitations([]);
    const response = await fetch("/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question })
    });
    const json = await response.json();
    setBusy(false);
    if (!response.ok) {
      setStatus(json.error || "问答失败");
      return;
    }
    setStatus("完成");
    setAnswer(json.answer);
    setCitations(json.citations || []);
  }

  return (
    <div className="page">
      <section className="hero">
        <div>
          <h1>知识库问答</h1>
          <p>先向量检索本地 Markdown，再把相关片段交给 DeepSeek 回答。</p>
        </div>
      </section>
      <section className="panel">
        <textarea
          style={{ minHeight: 130 }}
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="例如：我最近关于 React Server Components 记了哪些坑？"
        />
        <div className="toolbar" style={{ marginTop: 12 }}>
          <button disabled={busy || !question.trim()} onClick={ask}>
            提问
          </button>
          <span className={`status ${status.includes("失败") ? "error" : ""}`}>{status}</span>
        </div>
      </section>
      {answer ? (
        <section className="panel">
          <h2>回答</h2>
          <div className="answer">{answer}</div>
        </section>
      ) : null}
      {citations.length ? (
        <section className="panel">
          <h2>引用</h2>
          <div className="grid">
            {citations.map((citation, index) => (
              <div className="citation" key={`${citation.notePath}-${index}`}>
                <strong>{citation.notePath}</strong>
                <div className="meta">
                  {citation.headingPath} / score {citation.score}
                </div>
                <div>{citation.preview}</div>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
