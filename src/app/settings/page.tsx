"use client";

import { useEffect, useState } from "react";

type Settings = {
  notesRoot: string;
  deepseek: { baseUrl: string; model: string; configured: boolean };
  embedding: { baseUrl: string; model: string; dimensions?: number; configured: boolean };
  index: { files: Array<{ status: string; count: number }>; chunks: number };
};

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings | null>(null);

  useEffect(() => {
    fetch("/api/settings")
      .then((response) => response.json())
      .then(setSettings);
  }, []);

  return (
    <div className="page">
      <section className="hero">
        <div>
          <h1>设置</h1>
          <p>配置通过环境变量读取；修改后重启开发服务器生效。</p>
        </div>
      </section>
      <section className="grid two">
        <div className="panel">
          <h2>笔记库</h2>
          <p>
            <code>NOTES_ROOT</code>
          </p>
          <p>{settings?.notesRoot || "加载中..."}</p>
        </div>
        <div className="panel">
          <h2>索引</h2>
          <p>Chunks: {settings?.index.chunks ?? 0}</p>
          <pre>{JSON.stringify(settings?.index.files || [], null, 2)}</pre>
        </div>
        <div className="panel">
          <h2>DeepSeek</h2>
          <p>Base URL: {settings?.deepseek.baseUrl}</p>
          <p>Model: {settings?.deepseek.model}</p>
          <p>API Key: {settings?.deepseek.configured ? "已配置" : "未配置"}</p>
        </div>
        <div className="panel">
          <h2>Embedding</h2>
          <p>Base URL: {settings?.embedding.baseUrl || "未配置"}</p>
          <p>Model: {settings?.embedding.model || "未配置"}</p>
          <p>Dimensions: {settings?.embedding.dimensions || "默认"}</p>
          <p>API Key: {settings?.embedding.configured ? "已配置" : "未配置"}</p>
        </div>
      </section>
    </div>
  );
}
