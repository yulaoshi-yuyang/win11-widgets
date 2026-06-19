# Win11 Widgets

> 一款精美的 Windows 11 风格桌面小组件应用，采用 Electron 构建，支持时钟、日历、天气、系统状态、待办事项等多种小组件，兼具灵动的视觉效果与实用功能。

---

## ✨ 功能特性

### 🎯 核心小组件

| 组件 | 功能说明 |
|------|----------|
| **天气** | 多数据源交叉验证（和风天气/OpenWeather/心知天气），自动计算可信度，支持模拟数据 |
| **日历** | 公历/农历双显示，节日标注（春节/端午/中秋等），月份切换 |
| **待办事项** | 添加/完成/删除任务，拖拽排序，本地持久化存储 |
| **系统状态** | CPU/内存/网络/电量实时监控，托盘图标常驻 |

### 🎨 界面特性

- **Windows 11 设计语言**：圆角卡片、毛玻璃效果、渐变色彩
- **双主题支持**：自动适配系统明暗主题（`prefers-color-scheme`）
- **灵动动效**：组件入场动画、悬停抬升效果、平滑过渡
- **双布局模式**：
  - 正常模式：双列自适应布局（900px 宽度）
  - 紧凑模式：单列紧凑布局（420px 宽度）
- **自定义显示**：可独立开关每个小组件

### ⚡ 交互特性

- **全局快捷键**：`Win + W` / `Ctrl + Alt + W` 快速唤出
- **系统托盘**：最小化到托盘，右键菜单操作
- **置顶显示**：窗口始终置顶，不遮挡工作区
- **无边框设计**：28px 圆角窗口，沉浸式体验

---

## 🏗️ 技术架构深度解析

### 整体架构图

```
┌─────────────────────────────────────────────────┐
│                   Electron 主进程               │
│  ┌─────────────┐  ┌────────────┐  ┌──────────┐ │
│  │  BrowserWin │  │  Tray 托盘 │  │  系统监控 │ │
│  └──────┬──────┘  └─────┬──────┘  └────┬─────┘ │
│         │  IPC 通信     │              │       │
└─────────┼───────────────┼──────────────┼───────┘
          │               │              │
┌─────────▼───────────────▼──────────────▼───────┐
│                  渲染进程 (index.html)          │
│  ┌──────────┐ ┌──────────┐ ┌───────┐ ┌──────┐  │
│  │  天气模块 │ │ 日历模块 │ │ 待办  │ │系统  │  │
│  └──────────┘ └──────────┘ └───────┘ └──────┘  │
│  ┌──────────────────────────────────────────┐  │
│  │        设置面板 + 布局管理器              │  │
│  └──────────────────────────────────────────┘  │
└─────────────────────────────────────────────────┘
```

### 核心技术栈

| 层级 | 技术 | 用途 |
|------|------|------|
| **运行时** | Electron 28 | 跨平台桌面应用框架 |
| **构建** | electron-builder | NSIS 安装包打包 |
| **UI 层** | 原生 HTML/CSS/JS | 零依赖，高性能渲染 |
| **模块系统** | ES Modules | 前端模块化（js/ 目录） |
| **状态持久化** | localStorage | 用户配置与数据存储 |
| **系统 API** | Node.js `os` 模块 | CPU/内存/网络信息采集 |

### 关键设计决策

#### 1. 三层布局结构

```
body (padding: 16px, flex column)
  └── .header (固定顶部)
  └── .widget-container-wrapper (滚动容器, overflow: hidden)
       └── .widget-container (flex wrap, gap: 16px)
            └── .widget × N
```

**设计考量**：
- `widget-container-wrapper` 负责隐藏滚动条，避免滚动条占用空间
- 外层 `overflow: hidden` + 内层 `flex-wrap` 解决布局挤压问题
- Header 固定不滚动，保持操作可达性

#### 2. 天气多源融合算法

采用 **"多数投票 + 可信度加权"** 策略：

```javascript
// 可信度计算
sources.length === 0 → 100% (模拟数据)
sources.length === 1 → 70%  (单源)
sources.length > 1   → maxCount / total * 100% (一致性比例)

// 数据融合
温度：算术平均
天气描述：众数投票
湿度：算术平均（可选）
```

#### 3. 紧凑布局切换机制

- **渲染进程**：切换 `.compact` class → 改变 flex 方向与组件尺寸
- **主进程**：通过 IPC 接收 `set-compact-mode` → 调用 `setSize()` 调整窗口
- **动画**：使用 `setImmediate` 替代 `requestAnimationFrame`（主进程不可用）

#### 4. 系统监控实现

**CPU 使用率计算**：两次采样间隔法
```javascript
// 采样 cpu.times 中的 user/nice/sys/idle/irq
// 间隔 1-2 秒计算差值
cpuUsage = 1 - (idleDiff / totalDiff)
```

**性能优化**：
- 仅在窗口显示时启动监控（`show` 事件启动，`hide` 事件停止）
- 2 秒刷新频率，平衡实时性与资源占用

---

## 📁 项目结构

```
win11-widgets/
├── index.html              # 主界面（HTML + 内联 CSS + 核心逻辑）
├── package.json            # 项目配置与依赖
├── .gitignore              # Git 忽略规则
│
├── electron/
│   └── main.js             # Electron 主进程（窗口/托盘/系统监控）
│
└── js/                     # ES Modules 模块化脚本
    ├── app.js              # 应用入口，初始化各模块
    ├── dateTime.js         # 日期时间模块
    ├── calendar.js         # 日历与农历计算模块
    ├── systemInfo.js       # 系统信息展示模块
    └── todos.js            # 待办事项模块
```

### 文件职责说明

| 文件 | 行数 | 核心职责 |
|------|------|----------|
| [index.html](file:///D:/代码/win11%20小组件/index.html) | ~1200+ | UI 结构、样式系统、天气逻辑、设置管理、布局控制 |
| [electron/main.js](file:///D:/代码/win11%20小组件/electron/main.js) | 206 | 窗口管理、托盘、全局快捷键、系统信息采集、IPC 通信 |
| [js/app.js](file:///D:/代码/win11%20小组件/js/app.js) | 11 | 模块组装入口，DOMContentLoaded 时初始化各组件 |
| [js/calendar.js](file:///D:/代码/win11%20小组件/js/calendar.js) | - | 农历算法（1900-2099 年数据）、节日映射 |

---

## 🚀 快速开始

### 环境要求

- Node.js >= 16
- Windows 10/11（推荐）

### 安装与运行

```bash
# 安装依赖
npm install

# 开发模式运行
npm start

# 打包安装程序
npm run package
```

### 打包产物

执行 `npm run package` 后，安装包将生成在 `dist/` 目录：
- 安装程序：`Win11 Widgets Setup x.x.x.exe`
- 格式：NSIS 安装器

---

## ⚙️ 配置说明

### 天气数据源配置

在设置面板中可配置以下天气 API：

| 数据源 | 注册地址 | 免费额度 |
|--------|----------|----------|
| 和风天气 | https://dev.qweather.com/ | 每日 1000 次 |
| OpenWeather | https://openweathermap.org/api | 每日 1000 次 |
| 心知天气 | https://www.seniverse.com/ | 每日 20 次 |

> 💡 启用多个数据源可提高天气信息的可信度，系统会自动交叉验证。

### 本地存储数据

所有配置保存在浏览器 `localStorage` 中：

| Key | 内容 |
|-----|------|
| `widgetSettings` | 组件开关状态、紧凑布局偏好 |
| `weatherConfig` | 城市、数据源、API Key |
| `todos` | 待办事项列表 |

---

## 🎯 核心模块解析

### 天气模块（Weather Module）

**多源并发获取**：
```javascript
const results = await Promise.all(
  enabledSources.map(key => fetchers[key]())
);
```
- 并行请求所有启用的数据源
- 失败的源自动过滤，不影响其他源
- 30 分钟缓存机制，避免频繁请求

### 日历模块（Calendar Module）

**农历算法**：
- 内置 1900-2099 年农历数据（`lunarInfo` 数组，十六进制编码）
- 支持闰月计算、节气节日映射
- 公历/农历双向转换

**节日系统**：
- 公历节日：元旦、情人节、劳动节、国庆节等 12 个
- 农历节日：春节、元宵、端午、中秋、重阳等 10 个
- 节日当天日期标红显示

### 系统监控模块（System Monitor）

**采集指标**：
- CPU 使用率（时间差值法）
- 内存使用率（已用/总量）
- 网络连接状态（检测非回环 IPv4 地址）
- 系统运行时间（`os.uptime()`）

**IPC 通信流程**：
```
主进程 (setInterval 2s)
    ↓ webContents.send('system-info-update')
渲染进程 (ipcRenderer.on)
    ↓ 更新 DOM
UI 实时刷新
```

---

## 🎨 设计规范

### 色彩系统

| 变量 | 浅色值 | 深色值 | 用途 |
|------|--------|--------|------|
| `--accent-color` | `#667eea` | `#667eea` | 主题色（紫蓝渐变） |
| `--bg-color` | `#f3f3f3` | `#1c1c1c` | 背景色 |
| `--card-bg` | `#ffffff` | `#2d2d2d` | 卡片背景 |
| `--text-primary` | `#1f1f1f` | `#ffffff` | 主文字 |

### 动效规范

- **缓动函数**：`cubic-bezier(0.4, 0, 0.2, 1)`（Material Design 标准）
- **过渡时长**：0.25s - 0.3s
- **悬停效果**：`translateY(-3px) scale(1.01)` + 阴影增强
- **入场动画**：错位延迟（0.05s 步进）+ 从下往上滑入

### 圆角规范

- 窗口：28px
- 卡片：16px
- 按钮/输入框：8px
- 小圆角：6px

---

## 📝 开发注意事项

### 已知约束

1. **主进程无 `requestAnimationFrame`**：动画需使用 `setImmediate` 替代
2. **`body` 上的 `display: flex` 风险**：可能导致布局计算错误，flex 仅用于子容器
3. **Electron 28 兼容性**：需 Node.js >= 16

### 性能优化点

- 窗口隐藏时暂停系统监控，降低 CPU 占用
- 天气数据 30 分钟缓存，减少 API 调用
- CSS 变量实现主题切换，无需重绘

---

## 📄 License

MIT License
