# Tasks

- [x] Task 1: 调整仓库目录结构，前端迁移至 `frontend/`，保留根目录共享内容
  - [ ] SubTask 1.1: 将根目录下的 `src/` `index.html` `package.json` `package-lock.json` `vite.config.ts` `tsconfig.json` `tsconfig.app.json` `tsconfig.node.json` `tailwind.config.js` `postcss.config.js` `env.d.ts` 迁移至 `frontend/` 子目录
  - [ ] SubTask 1.2: 调整 `frontend/vite.config.ts` 中 `@` 别名指向 `./src`（迁移后路径仍正确），新增 `server.proxy` 将 `/api` 代理到 `http://localhost:3001`
  - [ ] SubTask 1.3: 调整 `frontend/tsconfig*.json` 路径引用，确保 `vue-tsc` 与 `vite build` 在 `frontend/` 下可正常运行
  - [ ] SubTask 1.4: 更新根目录 `.gitignore` 适配新结构（`frontend/node_modules` `server/node_modules` `server/.env` 等），更新根目录 `README.md` 简要说明前后端目录
  - [ ] SubTask 1.5: 在 `frontend/` 执行 `npm install && npm run dev` 验证前端原功能（食材输入、偏好选择、生成按钮占位）行为不变

- [x] Task 2: 新建 `server/` 后端工程骨架（Node.js + Express + TS）
  - [ ] SubTask 2.1: 在 `server/` 新建 `package.json`（依赖 `express` `dotenv` `openai`，dev 依赖 `typescript` `tsx` `@types/express` `@types/node`），脚本含 `dev`（tsx watch）与 `build`（tsc）
  - [ ] SubTask 2.2: 新建 `server/tsconfig.json`（`outDir: dist`、`module: ESNext`、`target: ES2022`、`strict: true`）
  - [ ] SubTask 2.3: 新建 `server/.env.example`（含 `PORT=3001` `AI_API_KEY=` `AI_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1` `AI_MODEL=qwen3.7-max` `AI_REQUEST_TIMEOUT_MS=30000`）
  - [ ] SubTask 2.4: 新建 `server/src/config.ts` 加载并校验环境变量，缺失 `AI_API_KEY` 时打印告警
  - [ ] SubTask 2.5: 新建 `server/src/index.ts` 创建 Express app，启用 JSON body 解析、CORS（开发态允许 `localhost:5173`）、路由挂载、统一错误处理中间件、健康检查 `GET /api/health`
  - [ ] SubTask 2.6: 在 `server/` 执行 `npm install && npm run dev` 验证服务启动且 `/api/health` 返回 200

- [x] Task 3: 定义后端类型与共享菜谱结构
  - [ ] SubTask 3.1: 新建 `server/src/types/recipe.ts` 定义 `RecipeCandidate` `GenerateRequest` `GenerateResponse` `FeedbackRequest` `FeedbackResponse` 等类型
  - [ ] SubTask 3.2: 在 `frontend/src/types/recipe.ts` 复刻菜谱结构类型（供前端使用，与后端结构保持一致）
  - [ ] SubTask 3.3: 定义偏好白名单与食材校验常量（食材数量上限 20、名称正则 `/^[a-zA-Z0-9\u4e00-\u9fa5]+$/`）

- [x] Task 4: 实现后端 AI 集成层与 Prompt 工程
  - [ ] SubTask 4.1: 新建 `server/src/services/aiClient.ts`，封装 OpenAI 兼容客户端（`baseURL` / `apiKey` / `model` / `timeout` 来自 config），暴露 `chat(messages, options)` 方法
  - [ ] SubTask 4.2: 新建 `server/src/prompts/recipePrompt.ts`，构建系统提示词（约束输出严格 JSON、字段结构、辅助信息、emoji、多候选数量 2-3）与用户提示词（注入食材列表 + 偏好映射为中文描述）
  - [ ] SubTask 4.3: 新建 `server/src/services/recipeService.ts`，实现 `generateRecipes(request)`：构建 prompt → 调用 aiClient → 解析 JSON → 字段补齐降级（缺失辅助信息用默认值）→ 为每个候选分配 UUID → 返回

- [x] Task 5: 实现后端菜谱生成路由与校验
  - [ ] SubTask 5.1: 新建 `server/src/routes/recipes.ts`，定义 `POST /api/recipes/generate` 路由
  - [ ] SubTask 5.2: 实现请求校验中间件：食材非空、数量 ≤ 20、名称字符合法、偏好值在白名单内；失败返回 400 与错误码
  - [ ] SubTask 5.3: 调用 `recipeService.generateRecipes`，成功返回 200 + `{ candidates }`，AI 调用失败返回 500 与友好信息
  - [ ] SubTask 5.4: 将生成的菜谱候选以 `id → candidate` 写入内存（供反馈接口校验存在性）

- [x] Task 6: 实现后端反馈接口与内存存储
  - [ ] SubTask 6.1: 新建 `server/src/services/feedbackStore.ts`，实现内存 Map 存储（`recipeId → { liked, comment, createdAt }`），提供 `recordFeedback` 与 `recipeExists` 方法
  - [ ] SubTask 6.2: 在 `server/src/routes/recipes.ts` 新增 `POST /api/recipes/feedback` 路由，校验 `recipeId` 存在性（不存在返回 400 `RECIPE_NOT_FOUND`），记录反馈后返回 `{ success: true }`

- [x] Task 7: 前端新增 API 客户端与生成请求接入
  - [ ] SubTask 7.1: 新建 `frontend/src/api/recipes.ts`，封装 `generateRecipes(params)` 与 `submitFeedback(params)` 两个 fetch 调用，统一错误处理与类型映射
  - [ ] SubTask 7.2: 新建 `frontend/src/composables/useRecipeGeneration.ts`，管理生成状态（idle / loading / success / error）、候选列表、当前选中、错误信息、重试入口
  - [ ] SubTask 7.3: 修改 `frontend/src/components/IngredientsSection.vue`，"生成菜谱"按钮调用 `useRecipeGeneration`，触发后切换到菜谱结果分段（替换原 `emit('back')` 占位逻辑）
  - [ ] SubTask 7.4: 在 `frontend/src/App.vue` 新增 `'recipes'` 分段，承载菜谱结果页，支持从食材页进入与返回

- [x] Task 8: 前端实现菜谱结果展示（多候选 + 详情 + 辅助信息）
  - [ ] SubTask 8.1: 新建 `frontend/src/components/RecipeCandidates.vue`，展示候选卡片列表（菜名 + emoji + 总时间 + 难度 + 标签），点击切换选中
  - [ ] SubTask 8.2: 新建 `frontend/src/components/RecipeDetail.vue`，展示选中菜谱的完整步骤（编号 + 描述 + 每步时间）、食材用量、总时间、辅助信息（难度 / 趣味度 / 热量 / 营养 / 标签）
  - [ ] SubTask 8.3: 新建 `frontend/src/components/RecipeResultsSection.vue`，组合候选列表与详情，处理加载态、错误态与重试按钮、空状态
  - [ ] SubTask 8.4: 实现候选切换时详情平滑更新，并保持响应式与可访问性（aria-live 播报加载 / 错误状态）

- [x] Task 9: 前端实现反馈交互
  - [ ] SubTask 9.1: 在 `RecipeDetail.vue` 底部新增反馈区：点赞 / 不点赞按钮（互斥切换）+ 文字评价输入框 + 提交按钮
  - [ ] SubTask 9.2: 提交时调用 `submitFeedback`，成功后展示已提交态（按钮高亮、评价只读），失败时提示可重试
  - [ ] SubTask 9.3: 切换候选菜谱时重置反馈区状态（新菜谱未提交态）

- [x] Task 10: 联调验证与视觉打磨
  - [ ] SubTask 10.1: 同时启动前后端 dev server，端到端验证：选食材 → 生成 → 多候选展示 → 选择 → 详情 → 反馈 全链路
  - [ ] SubTask 10.2: 验证错误态：未配 API key、AI 超时、食材超限、非法字符、反馈过期等场景的提示与可恢复性
  - [ ] SubTask 10.3: 视觉打磨：菜谱卡片与详情页沿用 Apple-inspired 设计令牌，步骤时间用 emoji（⏱️）点缀，难度 / 趣味度用星级或徽章展示，反馈区按钮态与主题色协调
  - [ ] SubTask 10.4: 验证窄屏（≤832px）响应式：候选卡片单列、详情步骤可读、反馈区操作可点

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 2]
- [Task 4] depends on [Task 3]
- [Task 5] depends on [Task 4]
- [Task 6] depends on [Task 5]
- [Task 7] depends on [Task 1]
- [Task 8] depends on [Task 7]
- [Task 9] depends on [Task 8]
- [Task 10] depends on [Task 6], [Task 9]
