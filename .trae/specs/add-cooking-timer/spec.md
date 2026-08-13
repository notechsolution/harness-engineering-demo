# AI 菜谱生成器 - 做菜时钟功能 PRD

## Overview
- **Summary**: 为 AI 菜谱生成器的菜谱详情页增加「步骤级做菜计时器」，支持用户在烹饪过程中按步骤追踪预计用时、一键启动/暂停倒计时、随时可见剩余时间、完成后自动标记步骤并引导进入下一步。
- **Purpose**: 用户在烹饪过程中需要准确把握每一步的时间，避免烹饪过度或不足。内置计时器让用户无需额外计时工具即可专注烹饪，提升下厨体验。
- **Target Users**: 使用 AI 菜谱生成器查询菜谱的家庭烹饪者、一人食用户和带饭上班族。

## Goals
- 在菜谱详情页的每个步骤上提供「开始计时」功能，倒计时精确到秒
- 提供悬浮计时条，确保用户滚动页面时仍能看到剩余时间
- 倒计时归零后自动标记步骤完成，并自动开始下一步计时（如有时长）
- 支持暂停/继续/重置/手动标记完成等灵活操作
- 步骤完成后提供清晰的视觉反馈（勾选图标、颜色变化）
- 遵循现有 Apple/Pinguo 设计系统，保持界面一致性

## Non-Goals (Out of Scope)
- 声音/震动提醒功能（后续迭代）
- 全屏一步一屏的做菜模式
- 多步骤总进度条
- 后台运行/通知提醒
- 用户自定义每步时间
- 持久化计时器状态（刷新页面后重置）

## Background & Context
- 当前项目为 Vue 3 + TypeScript + Tailwind CSS 前端应用
- `RecipeStep` 类型已定义 `index: number`、`description: string`、`duration: number`（分钟）
- `RecipeDetail.vue` 组件负责渲染菜谱详情，包括步骤列表
- 步骤目前仅以静态列表形式展示，无计时交互
- 现有设计系统使用 CSS 变量（`--primary`、`--success`、`--radius` 等）
- 已使用 lucide-vue-next 图标库

## Functional Requirements
- **FR-1**: 每个步骤卡片在 `duration > 0` 时显示「开始计时」按钮
- **FR-2**: 点击「开始计时」后启动倒计时，按钮显示剩余时间（MM:SS 格式）和暂停图标，步骤卡片高亮
- **FR-3**: 提供悬浮计时条，固定在视口底部，显示当前步骤名称、剩余时间和操作按钮
- **FR-4**: 支持暂停/继续倒计时
- **FR-5**: 支持重置计时器（停止当前计时，清除状态，隐藏悬浮条）
- **FR-6**: 倒计时归零后自动标记当前步骤完成，0.8 秒后自动开始下一步计时（如有时长）
- **FR-7**: 用户可手动「标记完成」当前步骤
- **FR-8**: 步骤完成后序号圆圈变为绿色勾选图标，卡片透明度降低，显示「已完成」
- **FR-9**: 切换菜谱时（`recipe.id` 变化）自动重置所有计时状态
- **FR-10**: 悬浮计时条支持收起/展开

## Non-Functional Requirements
- **NFR-1**: 计时精度在正常使用下保持 1 秒误差内
- **NFR-2**: 悬浮计时条在滚动页面时始终可见，不遮挡主要内容
- **NFR-3**: 所有交互按钮使用 `<button>` 元素，具备 `aria-label`
- **NFR-4**: 悬浮计时条具备 `aria-live="polite"`
- **NFR-5**: 时间显示使用等宽字体，避免数字跳动

## Constraints
- **Technical**: Vue 3 Composition API、TypeScript、Tailwind CSS、lucide-vue-next
- **Dependencies**: 仅依赖现有技术栈，不引入新库
- **UI**: 必须遵循现有 Pinguo/Apple 设计系统的颜色、圆角、间距规范

## Assumptions
- `RecipeStep.duration` 单位为分钟，为正整数时显示计时按钮，为 0 或未解析时隐藏
- 计时器状态存储在组件级 `ref` 中，不做持久化
- 用户可能同时计时多个步骤，但同一时刻仅允许一个步骤处于计时中

## Acceptance Criteria

### AC-1: 步骤计时按钮显示
- **Given**: 用户查看菜谱详情页
- **When**: 某步骤 `duration > 0`
- **Then**: 该步骤卡片显示「开始计时」按钮，带播放图标
- **Verification**: `human-judgment`
- **Notes**: 按钮样式与设计系统一致

### AC-2: 倒计时启动
- **Given**: 用户点击「开始计时」
- **When**: 倒计时启动
- **Then**: 按钮显示剩余时间（MM:SS）和暂停图标，步骤卡片高亮边框，悬浮计时条从底部滑入
- **Verification**: `human-judgment`

### AC-3: 暂停与继续
- **Given**: 倒计时进行中
- **When**: 用户点击暂停
- **Then**: 倒计时暂停，按钮和悬浮条显示播放图标
- **Verification**: `programmatic`

### AC-4: 重置
- **Given**: 倒计时进行中或暂停
- **When**: 用户点击悬浮条「重置」
- **Then**: 计时器停止，悬浮条滑出，步骤恢复默认状态
- **Verification**: `human-judgment`

### AC-5: 倒计时归零自动完成
- **Given**: 倒计时运行中
- **When**: 倒计时归零
- **Then**: 当前步骤自动标记完成，停止计时，延迟 0.8 秒后自动开始下一步计时（如有 duration）
- **Verification**: `programmatic`

### AC-6: 手动标记完成
- **Given**: 任意步骤
- **When**: 用户点击「标记完成」
- **Then**: 该步骤标记为完成，序号变绿色勾选，如有时长则自动开始下一步计时
- **Verification**: `human-judgment`

### AC-7: 步骤完成视觉反馈
- **Given**: 步骤已完成
- **When**: 用户查看步骤
- **Then**: 序号圆圈显示绿色勾选图标，卡片透明度降低至 0.72，背景完成态
- **Verification**: `human-judgment`

### AC-8: 悬浮计时条
- **Given**: 有步骤正在计时
- **When**: 用户滚动页面
- **Then**: 悬浮计时条始终固定在视口底部居中，显示步骤名、剩余时间、暂停/重置/完成按钮
- **Verification**: `human-judgment`

### AC-9: 切换菜谱重置
- **Given**: 用户在菜谱详情页计时中
- **When**: 用户返回并选择另一个菜谱
- **Then**: 计时器自动重置，完成步骤清空，悬浮条隐藏
- **Verification**: `programmatic`

### AC-10: 时间格式
- **Given**: 任意倒计时显示
- **When**: 用户查看时间
- **Then**: 以 MM:SS 格式显示，使用等宽字体
- **Verification**: `human-judgment`

### AC-11: 无障碍
- **Given**: 计时器组件
- **When**: 使用辅助技术
- **Then**: 所有交互按钮有 `aria-label`，悬浮条有 `aria-live="polite"`，聚焦状态可见
- **Verification**: `programmatic`
