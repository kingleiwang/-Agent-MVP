import Link from "next/link";

export default function HomePage() {
  return (
    <div className="page">
      <section className="hero">
        <div>
          <h1>技术笔记 Agent</h1>
          <p>管理本地 Markdown，手动同步索引，用 DeepSeek 做问答、复盘和纠错建议。</p>
        </div>
        <Link href="/notes">
          <button>打开笔记</button>
        </Link>
      </section>
      <section className="grid two">
        <div className="panel">
          <h2>工作流</h2>
          <p>先在设置页确认环境变量，再编辑笔记，同步索引，然后进入问答或复盘。</p>
        </div>
        <div className="panel">
          <h2>边界</h2>
          <p>Agent 只生成答案和建议报告，不会自动改写你的 Markdown 原文。</p>
        </div>
      </section>
    </div>
  );
}
