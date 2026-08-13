# AI 菜谱生成器 - 做菜时钟功能实现计划

## [ ] Task 1: 创建计时 composable (useTimer.ts)
- **Priority**: high
- **Depends On**: None
- **Description**:
  - 在 `frontend/src/composables/` 下新建 `useTimer.ts`
  - 管理计时器核心状态：`activeStepIndex`、`totalSeconds`、`remainingSeconds`、`running`、`completedSteps`、`collapsed`
  - 实现 `start(stepIndex, durationMinutes)` 方法：解析分钟为秒，启动 `setInterval`
  - 实现 `pause()` / `resume()` 方法
  - 实现 `reset()` 方法：清除所有状态
  - 实现 `completeStep(stepIndex)` 方法：标记完成，返回是否应自动开始下一步
  - 实现 `markCompleted(stepIndex)` 方法：手动标记完成
  - 实现 `formatTime(seconds)` 工具方法：MM:SS 格式
  - 倒计时归零时触发 `onComplete` 回调
- **Acceptance Criteria Addressed**: AC-3, AC-4, AC-5, AC-6, AC-10
- **Test Requirements**:
  - `programmatic` TR-1.1: `start()` 后 `remainingSeconds` 每秒递减 1
  - `programmatic` TR-1.2: `pause()` 后 `remainingSeconds` 不再变化，`running` 为 false
  - `programmatic` TR-1.3: `resume()` 后 `remainingSeconds` 继续递减
  - `programmatic` TR-1.4: `reset()` 后所有状态恢复初始值
  - `programmatic` TR-1.5: `formatTime(0)` 返回 `"00:00"`，`formatTime(65)` 返回 `"01:05"`
  - `programmatic` TR-1.6: 倒计时归零时 `activeStepIndex` 步骤被加入 `completedSteps`
- **Notes**: 计时器使用模块级单例模式，与 `useRecipeGeneration` 保持一致。`setInterval` 在 `onUnmounted` 中清理。

## [ ] Task 2: 创建悬浮计时条组件 (TimerBar.vue)
- **Priority**: high
- **Depends On**: Task 1
- **Description**:
  - 在 `frontend/src/components/` 下新建 `TimerBar.vue`
  - Props: `visible`、`stepName`、`remainingSeconds`、`running`、`collapsed`
  - Emits: `togglePause`、`reset`、`complete`、`toggleCollapse`
  - 固定定位在视口底部居中，`z-index: 100`
  - 显示当前步骤名称、剩余时间（等宽字体）、暂停/继续/重置/完成按钮
  - 支持滑入/滑出动画（CSS transition）
  - 支持收起/展开状态
  - 桌面端 `max-width: 640px`，移动端自适应
  - 使用 `aria-live="polite"` 和合适的 `aria-label`
  - 倒计时归零成功完成状态给予视觉反馈
- **Acceptance Criteria Addressed**: AC-8, AC-11
- **Test Requirements**:
  - `human-judgement` TR-2.1: 悬浮条在计时进行中时显示于底部，不遮挡主要内容
  - `human-judgement` TR-2.2: 收起状态仅保留小圆按钮，展开后完整显示
  - `programmatic` TR-2.3: 悬浮条有 `aria-live="polite"` 属性
  - `human-judgement` TR-2.4: 暂停/重置/完成按钮均有 `aria-label`

## [ ] Task 3: 改造步骤卡片渲染，增加计时交互
- **Priority**: high
- **Depends On**: Task 1, Task 2
- **Description**:
  - 修改 `RecipeDetail.vue` 中的步骤渲染模板
  - 每个步骤根据状态展示不同 UI：
    - 默认：序号圆圈、步骤描述、预计时长、「开始计时」按钮
    - 进行中：剩余时间按钮（主色背景）、暂停图标、卡片高亮
    - 暂停中：剩余时间按钮、播放图标
    - 已完成：绿色勾选图标、透明度 0.72、「已完成」标签
  - 引入 `useTimer` composable
  - `duration > 0` 的步骤显示计时按钮
  - `duration === 0` 的步骤仅显示序号和描述
  - 点击「开始计时」触发 `timer.start(step.index, step.duration)`
  - 切换菜谱（`recipe.id` 变化）时调用 `timer.reset()`
- **Acceptance Criteria Addressed**: AC-1, AC-2, AC-6, AC-7, AC-9
- **Test Requirements**:
  - `human-judgement` TR-3.1: `duration > 0` 的步骤显示「开始计时」按钮
  - `human-judgement` TR-3.2: 点击「开始计时」后按钮变主色、显示剩余时间和暂停图标
  - `human-judgement` TR-3.3: 进行中的步骤卡片有主色高亮边框
  - `human-judgement` TR-3.4: 已完成步骤显示绿色勾选，透明度降低
  - `programmatic` TR-3.5: `recipe.id` 变化时 `timer.reset()` 被调用

## [ ] Task 4: 集成悬浮计时条到菜谱详情页
- **Priority**: high
- **Depends On**: Task 2, Task 3
- **Description**:
  - 在 `RecipeDetail.vue` 中引入 `TimerBar` 组件
  - 根据 `timer.activeStepIndex !== null` 控制悬浮条显示
  - 悬浮条的 pause/resume/reset/complete 操作联动 `useTimer`
  - 倒计时归零自动完成后延迟 0.8 秒自动开始下一步（如有时长）
  - 将 `timer.completedSteps` 同步到步骤卡片渲染
- **Acceptance Criteria Addressed**: AC-2, AC-3, AC-4, AC-5, AC-6
- **Test Requirements**:
  - `human-judgement` TR-4.1: 悬浮条在计时启动后滑入
  - `human-judgement` TR-4.2: 悬浮条按钮操作正确联动计时器
  - `programmatic` TR-4.3: 倒计时归零后自动完成当前步骤
  - `programmatic` TR-4.4: 下一步有 duration 时在 0.8 秒后自动开始

## [ ] Task 5: 样式细节与响应式适配
- **Priority**: medium
- **Depends On**: Task 3, Task 4
- **Description**:
  - 步骤卡片高亮态：主色边框 + 1px 外描边
  - 完成态：`opacity: 0.72`、绿色勾选 `CheckCircle` 图标
  - 按钮样式：小尺寸胶囊按钮，与现有设计系统一致
  - 悬浮计时条：桌面 `max-width: 640px`，移动端 `calc(100% - 32px)`
  - 时间显示使用等宽字体（`font-variant-numeric: tabular-nums`）
  - 响应式适配：`3xl`(1920px) 和 `5xl`(3024px) 断点下调整间距
  - 倒计时结束视觉反馈：悬浮条短暂闪烁
- **Acceptance Criteria Addressed**: AC-7, AC-8, AC-10
- **Test Requirements**:
  - `human-judgement` TR-5.1: 完成态视觉反馈清晰（勾选+透明度变化）
  - `human-judgement` TR-5.2: 时间显示无数字跳动
  - `human-judgement` TR-5.3: 1920px 和 3024px 下悬浮条位置合理
  - `human-judgement` TR-5.4: 悬浮条不遮挡主要内容

## [ ] Task 6: 构建验证与浏览器测试
- **Priority**: high
- **Depends On**: Task 1-5
- **Description**:
  - 运行 `npm run build` 确保 TypeScript 类型检查和构建通过
  - 启动开发服务器，在浏览器中验证完整交互流程
  - 测试场景：开始计时 → 暂停 → 继续 → 归零自动完成 → 自动下一步 → 切换菜谱重置
- **Acceptance Criteria Addressed**: AC-1 through AC-11
- **Test Requirements**:
  - `programmatic` TR-6.1: `npm run build` 无错误
  - `human-judgement` TR-6.2: 浏览器中完整流程可操作
