# harness-engineering-demo

AI 菜谱生成器 — 一个基于 AI 的菜谱生成 Web 小应用（POC / Demo）。

## 目录结构

- `frontend/` — 前端工程（Vite + Vue 3 + TypeScript + Tailwind CSS）
- `server/` — 后端工程（Node.js + Express + TypeScript，对接大模型生成菜谱）
- `docs/` — 需求文档
- `.trae/specs/` — 规格文档（spec / tasks / checklist）

## 开发

### 前端
```bash
cd frontend
npm install
npm run dev
```

### 后端
```bash
cd server
npm install
npm run dev
```

前端开发服务器默认在 `http://localhost:5173`，后端在 `http://localhost:3001`。前端的 `/api` 请求会通过 Vite proxy 转发到后端。
