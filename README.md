# 技术笔记 Agent

一个面向个人学习的本机 Markdown 笔记 Agent MVP。它使用 Next.js 提供 Web 入口，用本地 JSON 数据文件保存索引和历史记录，用 OpenAI-compatible embedding API 做本地向量检索，用 DeepSeek API 生成问答和复盘报告。

## 功能

- 管理 `NOTES_ROOT` 下的 Markdown 笔记：浏览、新建、编辑、删除。
- 手动同步本地向量索引：Markdown 分块、调用 embedding API、保存到本地 JSON 数据文件。
- 知识库问答：先检索相关笔记片段，再调用 DeepSeek 生成回答和引用。
- 手动生成学习复盘、错误纠正、笔记整理报告。
- Agent 只生成建议，不自动修改原始笔记。

## 环境变量

复制 `.env.example` 为 `.env.local`，并填写：

```bash
NOTES_ROOT=./notes
DEEPSEEK_API_KEY=your_deepseek_key
DEEPSEEK_BASE_URL=https://api.deepseek.com
DEEPSEEK_MODEL=deepseek-v4-flash

EMBEDDING_BASE_URL=https://your-compatible-provider.example
EMBEDDING_API_KEY=your_embedding_key
EMBEDDING_MODEL=your_embedding_model
EMBEDDING_DIMENSIONS=1024
TOP_K=8
```

`EMBEDDING_BASE_URL` 按 OpenAI-compatible 约定填写服务根地址，应用会请求 `${EMBEDDING_BASE_URL}/v1/embeddings`。

## 启动

```bash
npm install
npm run dev
```

然后打开 `http://localhost:3000`。

## 使用路径

1. 在设置页确认 DeepSeek、embedding 和笔记库配置。
2. 到笔记页创建或编辑 Markdown。
3. 点击“同步索引”。
4. 到问答页提问。
5. 到复盘页手动生成学习复盘、纠错或整理建议。

## 数据位置

- 笔记：由 `NOTES_ROOT` 指定，默认 `./notes`。
- 本地索引与历史：`./data/notes-agent.json`。
- `data/` 不提交到版本控制。
