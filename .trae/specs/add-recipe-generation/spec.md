# 菜谱生成（后端服务 + 前端展示）Spec

## Why
食材输入 spec 已让用户能在数秒内完成"冰箱里有什么"的选择，但点击"生成菜谱"按钮后没有任何 AI 能力发生。本 spec 接入后端 AI 服务，把已选食材与口味偏好转化为**可执行、带步骤时间、多候选、含辅助信息**的菜谱方案，并支持点赞 / 评价反馈闭环，从而完成"AI 菜谱生成器"的核心价值链路。

菜谱生成逻辑 SHALL 在后端服务进行，前端只负责请求与展示，不内置任何 AI 调用或密钥。

## What Changes
- **BREAKING**：调整仓库目录结构，将根目录下的前端工程迁移至 `frontend/` 子目录，使前后端在根目录下并列共存
- 新建 `server/` 后端工程：Node.js + Express + TypeScript，独立 `package.json` 与 `tsconfig`
- 实现后端 AI 集成层：通过 OpenAI 兼容协议对接国内大模型（默认阿里百炼的 qwen3.7-max，base URL / model / api key 通过 `.env` 注入），支持模型来源切换
- 实现 `POST /api/recipes/generate` 接口：接收食材列表 + 口味偏好，调用大模型一次性返回多个候选菜谱（含菜名、步骤式做法、每步时间、总时间、辅助信息）
- 实现 `POST /api/recipes/feedback` 接口：接收菜谱 ID 与反馈（点赞 / 不点赞 + 可选评价），POC 阶段以内存存储
- 实现菜谱 Prompt 工程：结构化系统提示词 + 用户提示词，约束大模型输出严格 JSON（菜谱数组），并做响应解析与降级处理
- 前端新增"菜谱结果"区域：展示多候选卡片 → 用户选择 → 展示详细步骤（含每步时间、总时间、辅助信息）→ 反馈交互（点赞 / 不点赞 + 评价）
- 前端新增 API 客户端封装（`fetch` 调用后端接口），开发环境通过 Vite proxy 转发 `/api` 到后端，避免 CORS
- 前端"生成菜谱"按钮接入真实后端调用，替换原占位逻辑；增加加载态、错误态、重试入口
- 前端 `useFridge` 扩展为可对外暴露"生成请求参数"的形态（食材名数组 + 偏好状态）

## Impact
- Affected specs: [add-ingredient-input spec](file:///Users/lames/githome/harness-engineering-demo/.trae/specs/add-ingredient-input/spec.md)（前端目录迁移会影响其工程配置路径，但功能行为不变）
- Affected code:
  - 全量迁移：根目录 `src/` `index.html` `package.json` `vite.config.ts` `tsconfig*.json` `tailwind.config.js` `postcss.config.js` → `frontend/`
  - 新建后端：`server/` 目录全部内容
  - 前端改动：`frontend/src/App.vue`（新增菜谱结果分段）、`frontend/src/components/IngredientsSection.vue`（生成按钮接入真实调用）、新建菜谱展示与反馈组件、新建 API 客户端
- 需求来源：[docs/菜谱生成器.md](file:///Users/lames/githome/harness-engineering-demo/docs/菜谱生成器.md) 第 5.2 节（菜谱生成核心能力）、5.4 节（方案选择）、5.5 节（辅助信息）、5.7 节（反馈与互动）、7 节（技术与业务约束）

## 目录结构

```text
harness-engineering-demo/
├── frontend/                # 前端工程（Vite + Vue 3 + TS + Tailwind）
│   ├── src/
│   │   ├── api/             # 后端 API 客户端封装
│   │   ├── components/
│   │   ├── composables/
│   │   ├── data/
│   │   ├── types/           # 前后端共享类型（菜谱结构等）
│   │   ├── App.vue
│   │   ├── main.ts
│   │   └── env.d.ts
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts       # 含 /api proxy 到后端
│   ├── tsconfig.json
│   ├── tailwind.config.js
│   └── postcss.config.js
├── server/                  # 后端工程（Node.js + Express + TS）
│   ├── src/
│   │   ├── routes/          # Express 路由
│   │   │   ├── recipes.ts   # /api/recipes/generate, /api/recipes/feedback
│   │   ├── services/        # 业务逻辑
│   │   │   ├── aiClient.ts  # OpenAI 兼容客户端封装
│   │   │   ├── recipeService.ts  # Prompt 构建 + 调用 + 解析 + 降级
│   │   │   └── feedbackStore.ts  # 内存反馈存储（POC）
│   │   ├── prompts/         # Prompt 模板
│   │   │   └── recipePrompt.ts
│   │   ├── types/           # 后端类型定义（与前端共享结构）
│   │   │   └── recipe.ts
│   │   ├── utils/           # 校验、错误处理等工具
│   │   ├── config.ts        # 环境变量加载与校验
│   │   └── index.ts         # Express app 入口
│   ├── .env.example         # 环境变量示例（API key 占位）
│   ├── package.json
│   └── tsconfig.json
├── docs/
├── .trae/
├── .gitignore
└── README.md
```

## API 设计

### `POST /api/recipes/generate`
请求体：
```json
{
  "ingredients": ["番茄", "鸡蛋"],
  "preferences": { "spice": "none", "health": "balanced", "scene": "solo" }
}
```
响应体（200）：
```json
{
  "candidates": [
    {
      "id": "uuid-1",
      "name": "番茄炒蛋",
      "emoji": "🍳",
      "description": "快手家常菜，酸甜下饭",
      "totalTime": 10,
      "difficulty": 1,
      "funScore": 3,
      "calories": 220,
      "tags": ["一人食", "快手菜"],
      "ingredients": [{ "name": "番茄", "amount": "2 个" }, { "name": "鸡蛋", "amount": "3 个" }],
      "steps": [
        { "index": 1, "description": "番茄切块，鸡蛋打散", "duration": 2 },
        { "index": 2, "description": "热油炒蛋至凝固盛出", "duration": 3 }
      ],
      "nutrition": { "protein": "12g", "carbs": "8g", "fat": "14g" }
    }
  ]
}
```
错误响应（400 / 500）：
```json
{ "error": "INGREDIENTS_REQUIRED", "message": "请至少选择一种食材" }
```

### `POST /api/recipes/feedback`
请求体：
```json
{ "recipeId": "uuid-1", "liked": true, "comment": "步骤清晰，很好做" }
```
响应体（200）：`{ "success": true }`
错误响应（400）：`{ "error": "RECIPE_NOT_FOUND", "message": "菜谱不存在或已过期" }`

## ADDED Requirements

### Requirement: 仓库目录结构
系统 SHALL 将前端工程迁移至 `frontend/` 子目录，并在根目录新建 `server/` 后端工程，使前后端代码在同一根目录下并列、目录边界清晰；根目录保留 `docs/` `.trae/` `.gitignore` `README.md` 等共享内容。

#### Scenario: 前端迁移后可独立运行
- **WHEN** 在 `frontend/` 目录执行 `npm install && npm run dev`
- **THEN** 前端开发服务器正常启动，原有食材输入与偏好功能行为不变

#### Scenario: 后端可独立运行
- **WHEN** 在 `server/` 目录执行 `npm install && npm run dev`
- **THEN** 后端 Express 服务在配置端口（默认 3001）启动并监听 `/api/*` 路由

### Requirement: 后端 AI 集成层
系统 SHALL 通过 OpenAI 兼容协议对接国内大模型（默认阿里百炼的 qwen3.7-max），`baseURL` / `apiKey` / `model` 通过 `server/.env` 注入；调用失败时返回明确错误而非崩溃。

#### Scenario: 正常调用
- **WHEN** 后端收到合法生成请求且 AI 调用成功
- **THEN** 返回结构化菜谱候选数组，HTTP 200

#### Scenario: API 密钥缺失
- **WHEN** `.env` 中未配置 `AI_API_KEY`
- **THEN** 后端启动时打印明确告警；生成请求返回 500 与 `"AI 服务未配置"` 提示

#### Scenario: AI 调用失败
- **WHEN** 大模型 API 超时、限流或返回非预期内容
- **THEN** 后端返回 500 与友好错误信息，不向前端泄露原始错误堆栈

### Requirement: 菜谱生成核心能力（5.2）
系统 SHALL 根据用户提交的食材列表与口味偏好，调用大模型生成至少 2 个、至多 3 个候选菜谱；每个菜谱 MUST 包含：菜名、emoji、一句话简介、步骤式做法（每步含描述与大致时间分钟数）、菜谱整体时间（分钟）。

#### Scenario: 成功生成多候选
- **WHEN** 用户提交 2 种以上食材与偏好
- **THEN** 返回 2-3 个候选菜谱，每个菜谱含菜名、步骤、每步时间、总时间

#### Scenario: 食材不足校验
- **WHEN** 请求 `ingredients` 为空数组或缺失
- **THEN** 返回 400 与 `"请至少选择一种食材"`，不调用 AI

#### Scenario: 偏好作为生成条件
- **WHEN** 用户偏好为重辣
- **THEN** 生成的菜谱应体现辣味倾向（在 prompt 中注入偏好作为条件）

### Requirement: 多候选方案选择（5.4）
系统 SHALL 一次生成请求返回多个候选菜谱；前端展示候选卡片供用户选择，选择后展开详细步骤。

#### Scenario: 候选卡片展示
- **WHEN** 生成请求成功返回
- **THEN** 前端以卡片形式展示每个候选（菜名 + emoji + 总时间 + 难度 + 标签），供用户点选

#### Scenario: 进入详情
- **WHEN** 用户点击某个候选卡片
- **THEN** 展开该菜谱的完整步骤、食材用量、辅助信息，并可继续切换其他候选

### Requirement: 辅助信息（5.5）
系统 SHALL 在每个候选菜谱中附带辅助信息：难度评分（1-5）、趣味度评分（1-5）、预估热量（千卡）、场景标签、营养预估（蛋白质 / 碳水 / 脂肪）。辅助信息作为增强项，缺失时不应阻塞菜谱展示。

#### Scenario: 辅助信息展示
- **WHEN** 渲染菜谱详情
- **THEN** 展示难度、趣味度、热量、标签、营养预估，且视觉上与核心步骤区分

#### Scenario: 辅助信息缺失降级
- **WHEN** AI 返回的菜谱缺少部分辅助字段
- **THEN** 后端用默认值（如难度 0、热量 0、空标签数组）补齐，仍正常返回菜谱

### Requirement: 反馈与互动（5.7）
系统 SHALL 支持用户对已生成菜谱提交反馈（点赞 / 不点赞 + 可选文字评价）；后端以内存存储反馈（POC 阶段不持久化）。

#### Scenario: 提交点赞
- **WHEN** 用户在菜谱详情点击"赞"
- **THEN** 前端调用 `/api/recipes/feedback` 提交 `{ recipeId, liked: true }`，按钮变为已点赞态

#### Scenario: 提交评价
- **WHEN** 用户在反馈区输入文字并提交
- **THEN** 文字随点赞状态一并提交，后端记录并返回成功

#### Scenario: 菜谱已过期
- **WHEN** 提交反馈时 `recipeId` 不在后端内存中（如服务重启后）
- **THEN** 返回 400 与 `"菜谱不存在或已过期"`，前端提示用户重新生成

### Requirement: 前端菜谱展示与交互
系统 SHALL 在前端新增"菜谱结果"分段，接入后端生成接口，提供加载态、错误态、重试、候选选择、详情展开、反馈交互的完整链路。

#### Scenario: 生成加载态
- **WHEN** 用户点击"生成菜谱"并等待响应
- **THEN** 按钮变为加载态（禁用 + 指示器），期间不可重复点击

#### Scenario: 生成失败可重试
- **WHEN** 生成请求失败
- **THEN** 展示错误提示与"重试"按钮，点击重试重新发起请求

#### Scenario: 返回再进入
- **WHEN** 用户从菜谱结果页返回食材输入页修改食材后再次生成
- **THEN** 重新调用后端，覆盖上一次的候选结果

### Requirement: 开发环境联调
系统 SHALL 在前端 Vite 配置中代理 `/api` 请求到后端开发端口，使前后端可独立启动又无缝联调；生产构建时前端可配置后端地址。

#### Scenario: 开发联调
- **WHEN** 前端 dev server 与后端 dev server 同时运行
- **THEN** 前端发出的 `/api/recipes/generate` 请求被代理到后端并正常返回

### Requirement: 输入校验与安全约束（7）
系统 SHALL 在后端对生成请求做基础校验：食材数量上限（不超过 20 种）、食材名称字符校验（仅中文 / 英文 / 数字）、偏好值白名单校验；超出范围返回 400。

#### Scenario: 食材过多
- **WHEN** 请求食材数量超过 20
- **THEN** 返回 400 与 `"食材数量超出上限"`

#### Scenario: 非法食材名
- **WHEN** 食材名包含特殊字符或脚本
- **THEN** 返回 400，不进入 AI 调用流程
