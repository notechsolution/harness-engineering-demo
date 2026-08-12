# Tasks

- [ ] Task 1: 初始化 Vite + Vue 3 + TypeScript 项目骨架并集成 Tailwind CSS 与设计令牌
  - [ ] SubTask 1.1: 在仓库根目录初始化 Vite + Vue 3 + TS 项目（package.json / vite.config / tsconfig / index.html）
  - [ ] SubTask 1.2: 集成 Tailwind CSS，将原型 design tokens（Pinguo 主题：色彩 / 圆角 / 阴影 / 字体）迁移为 Tailwind 主题配置
  - [ ] SubTask 1.3: 集成 Lucide 图标库，配置 src 目录结构与路径别名
  - [ ] SubTask 1.4: 启动 dev server 验证页面可正常加载与热更新

- [ ] Task 2: 实现落地页（Hero）与页面分段导航框架
  - [ ] SubTask 2.1: 实现全局导航栏（品牌名 + 帮助链接，sticky + 毛玻璃背景）
  - [ ] SubTask 2.2: 实现落地页 Hero（eyebrow / 标题 / 文案 / 开始体验按钮 / 视觉装饰区）
  - [ ] SubTask 2.3: 实现页面分段切换逻辑（Hero ↔ 食材输入页），切换时平滑滚动到顶部

- [ ] Task 3: 实现食材分类选择与小冰箱
  - [ ] SubTask 3.1: 定义食材分类数据（蔬菜 / 蛋白质 / 主食 / 调味料）与对应分类 emoji，并为每种食材配置贴合含义的 emoji
  - [ ] SubTask 3.2: 实现分类卡片（标题带分类 emoji）+ 食材 chip 选择组件（名称前带食材 emoji，点击加入 / 取消，选中态高亮样式）
  - [ ] SubTask 3.3: 实现小冰箱区域（🧊 装饰 + 已选标签含 emoji + 移除按钮 + 计数 pill + 空状态提示）
  - [ ] SubTask 3.4: 建立食材选中状态管理，保证 chip 选中态与小冰箱双向联动

- [ ] Task 4: 实现手动补充输入与校验
  - [ ] SubTask 4.1: 实现手动输入框 + 添加按钮 + 回车确认
  - [ ] SubTask 4.2: 实现输入校验（仅允许中文 / 英文 / 数字；空输入忽略）与校验提示文案

- [ ] Task 5: 实现口味偏好设置
  - [ ] SubTask 5.1: 定义偏好选项数据（辣度 / 健康倾向 / 用餐场景）与默认值，每个选项配置语义 emoji（🌶️ / 🥗 / 🍽️ 等）
  - [ ] SubTask 5.2: 实现偏好 chip 单选组件（选项文案前带 emoji），切换时更新选中态并保持同组互斥

- [ ] Task 6: 实现生成入口与整体校验
  - [ ] SubTask 6.1: 实现"生成菜谱"按钮，根据已选食材数量启用 / 禁用
  - [ ] SubTask 6.2: 实现校验提示区域（aria-live="polite"）与"返回"按钮

- [ ] Task 7: 视觉打磨与响应式适配
  - [ ] SubTask 7.1: 在原型基础上优化视觉细节（间距层级、阴影、hover / focus-visible 态、过渡动效），落地页 Hero 使用 emoji / 图标作为视觉装饰提升首屏吸引力
  - [ ] SubTask 7.2: 实现窄屏（≤832px）响应式布局适配（网格单列、标题字号、操作区堆叠），emoji 在窄屏下保持清晰
  - [ ] SubTask 7.3: 验证亮 / 暗主题令牌在所有组件中正确生效，emoji 与主题色搭配协调

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 2]
- [Task 4] depends on [Task 3]
- [Task 5] depends on [Task 2]
- [Task 6] depends on [Task 3]
- [Task 7] depends on [Task 2], [Task 3], [Task 4], [Task 5], [Task 6]
