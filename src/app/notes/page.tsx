"use client";

import { useEffect, useState } from "react";

type TreeNode = {
  name: string;
  path: string;
  type: "file" | "directory";
  children?: TreeNode[];
};

export default function NotesPage() {
  const [tree, setTree] = useState<TreeNode[]>([]);
  const [path, setPath] = useState("inbox.md");
  const [content, setContent] = useState("# Inbox\n\n");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    refreshTree();
  }, []);

  async function refreshTree() {
    const response = await fetch("/api/notes/tree");
    const json = await response.json();
    setTree(json.tree || []);
  }

  async function openNote(notePath: string) {
    setStatus("");
    const response = await fetch(`/api/notes?path=${encodeURIComponent(notePath)}`);
    const json = await response.json();
    if (!response.ok) {
      setStatus(json.error || "打开失败");
      return;
    }
    setPath(json.path);
    setContent(json.content);
  }

  async function saveNote() {
    setBusy(true);
    setStatus("保存中...");
    const response = await fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path, content })
    });
    const json = await response.json();
    setBusy(false);
    if (!response.ok) {
      setStatus(json.error || "保存失败");
      return;
    }
    setStatus("已保存，索引状态为 pending。");
    await refreshTree();
  }

  async function deleteCurrentNote() {
    if (!confirm(`删除 ${path}？`)) return;
    setBusy(true);
    const response = await fetch("/api/notes", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path })
    });
    const json = await response.json();
    setBusy(false);
    if (!response.ok) {
      setStatus(json.error || "删除失败");
      return;
    }
    setPath("inbox.md");
    setContent("# Inbox\n\n");
    setStatus("已删除。");
    await refreshTree();
  }

  async function syncIndex() {
    setBusy(true);
    setStatus("同步索引中...");
    const response = await fetch("/api/index/sync", { method: "POST" });
    const json = await response.json();
    setBusy(false);
    if (!response.ok) {
      setStatus(json.error || "同步失败");
      return;
    }
    setStatus(`索引完成：新增/更新 ${json.indexed}，跳过 ${json.skipped}，删除 ${json.deleted}，失败 ${json.failed.length}。`);
  }

  return (
    <div className="page">
      <section className="hero">
        <div>
          <h1>笔记</h1>
          <p>读写本地 Markdown，并手动同步到本地向量索引。</p>
        </div>
        <button disabled={busy} onClick={syncIndex}>
          同步索引
        </button>
      </section>
      <section className="grid two">
        <div className="panel">
          <h2>目录</h2>
          <div className="tree">
            <Tree nodes={tree} onOpen={openNote} />
          </div>
        </div>
        <div className="panel">
          <div className="toolbar">
            <input value={path} onChange={(event) => setPath(event.target.value)} placeholder="notes/path.md" />
            <button disabled={busy} onClick={saveNote}>
              保存
            </button>
            <button className="danger" disabled={busy} onClick={deleteCurrentNote}>
              删除
            </button>
          </div>
          <p className={`status ${status.includes("失败") ? "error" : ""}`}>{status}</p>
          <textarea value={content} onChange={(event) => setContent(event.target.value)} />
        </div>
      </section>
    </div>
  );
}

function Tree({ nodes, onOpen }: { nodes: TreeNode[]; onOpen: (path: string) => void }) {
  return (
    <>
      {nodes.map((node) =>
        node.type === "directory" ? (
          <div key={node.path}>
            <div className="directory">{node.name}</div>
            <div style={{ paddingLeft: 12 }}>
              <Tree nodes={node.children || []} onOpen={onOpen} />
            </div>
          </div>
        ) : (
          <button key={node.path} onClick={() => onOpen(node.path)}>
            {node.name}
          </button>
        )
      )}
    </>
  );
}
