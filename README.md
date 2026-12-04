# 边画边讲 · GeoGebra 桌面版

把 `dsh-geochat-narrated` 的 beat 编排层做成**独立应用**，不再是 DSH 插件：打开就是 GeoGebra 画布，底部一条播放控制条，AI 讲解逐句、逐笔在画布上真算出来。

**GitHub**：https://github.com/mxa-123/geogebra-narrated-app
**安装包下载**：https://github.com/mxa-123/geogebra-narrated-app/releases/tag/v1.0.0

## 安装 / 运行

三种方式，任选：

| 方式 | 文件 | 说明 |
|---|---|---|
| **安装版**（推荐） | `边画边讲-安装版.exe`（76MB） | 双击安装，开始菜单/桌面快捷方式，走标准卸载流程 |
| **便携版** | `边画边讲-便携版.zip`（100MB） | 解压后双击 `边画边讲.exe`，不写注册表 |
| **源码启动** | `启动.bat` | 需本机 Python + Chromium（Playwright 缓存），自动起本地服务 |

首次加载 GeoGebra 需联网从官方 CDN 取 applet；之后走浏览器缓存。

> 打包遇到 GitHub release 下载被墙时，用 npmmirror 镜像：
> `ELECTRON_BUILDER_BINARIES_MIRROR=https://npmmirror.com/mirrors/electron-builder-binaries/` + PATH 加 `node_modules/7zip-bin/win/x64`，并设 `signAndEditExecutable:false` 绕开 winCodeSign 的 macOS 符号链接权限问题。

## 演示了什么

内置脚本 `demo.js` 讲 `f(x)=x²−3x` 的极小值，16 个 beat：

```
say   出题 → draw 抛物线 → say 开口向上 → draw 导数 g(x)=2x−3
→ focus 导数 → draw x=1.5 → draw P=Extremum(f) → say 代入得 −2.25
→ focus P → draw 切线 y=−2.25 → say 结论 → clearFocus → 收尾
```

所有图形由 GeoGebra 内核真算：`Extremum(f)` 返回 `(1.5, −2.25)`，不是预设动画。

## 操作

| 操作 | 方式 |
|---|---|
| 播放 / 暂停 | 底部按钮，或空格 |
| 单步 | ◀ / ▶ 按钮，或方向键 ← → |
| 停止并清空画布 | 停止按钮 |
| 进度 | 底部进度条 |

## 结构

| 文件 | 作用 |
|---|---|
| `index.html` | 页面骨架 + GGBApplet 参数 |
| `player.js` | beat 播放器：`say/draw/focus/clearFocus/pause` → GeoGebra Apps API |
| `demo.js` | 演示脚本（16 beats） |
| `launcher.pyw` | 启动器：本地 HTTP 服务 + Chromium `--app` 窗口 |
| `启动.bat` | 双击入口 |

## 自定义讲解

改 `demo.js` 的 `window.DEMO_BEATS`。beat schema 与插件版一致：

| 类型 | 字段 | 作用 |
|---|---|---|
| `say` | `text`, `holdMs` | 字幕 + 语音（系统有中文语音包时） |
| `draw` | `commands[]`, `resetBefore` | 逐条执行 GeoGebra 命令 |
| `focus` | `objects[]`, `color`, `lineWidth`, `pointSize` | 高亮对象（记录原样） |
| `clearFocus` | — | 恢复高亮前状态 |
| `pause` | `ms` | 等待 |

GeoGebra 命令语法参考官方手册；例：`f(x)=x^2-3x`、`P=Extremum(f)`、`Tangent(1.5, f)`。

## 与插件版的关系

- 插件版：`dsh-geochat-narrated`（DSH 内运行，host 工具 + client runtime）
- 桌面版：本仓（独立应用，同一个 beat schema，底层换成 GeoGebra Apps API）
- 共同点：讲解 = 一串 beat；图形由 GeoGebra 真算；无语音时自动降级为纯字幕

## 许可

GeoGebra  applet 及 `deployggb.js` 受 GeoGebra 非商业许可约束，**非商业用途**。本项目自身代码可自由使用；分发时须遵守 GeoGebra 条款。
