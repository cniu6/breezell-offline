# 兼容表

每个 Breezell 版本都会重命名变量、挪动装配点。本项目不按版本号硬编码偏移，而是**锚点 + 形状容错正则 + 幂等判定**；下表记录已实测的版本差异与处理方式。

## 1. 当前支持

| 项 | 值 |
|---|---|
| 声明支持版本 | `BREEZELL_SUPPORTED = "1.4.752"`（`appPatcher.js`） |
| 已实测安装版 | 1.4.3 / 1.4.4 / 1.4.5 / **1.4.6 / 1.4.7** |
| 已实测热运行时 | 1.4.31 / 1.4.33 / 1.4.34 / 1.4.35 / 1.4.36 / 1.4.37 / 1.4.41 / 1.4.51 / 1.4.52 / 1.4.54 / 1.4.55 / 1.4.59 / 1.4.62 / 1.4.63 / 1.4.64 / 1.4.66 / 1.4.67 / 1.4.691 / 1.4.698 / 1.4.6991 / 1.4.743 / **1.4.752** |
| 补丁定义 | 50 条；1.4.752 current 根实测 patched 多、0 error |
| 默认解锁模式 | Chat / Agent / Plan / Analyze / **Entanglement** / **Teams** / DarkSelene / **Myth**（共 8 个） |

面板与 CLI 都会对每个根输出 `breezell=<实际版本> (supported: 1.4.752)`。

## 2. 模式默认解锁（v3.5.3 起）

1.4.752 的下拉数据源是 `t7l`，本就含全部 8 个模式（`normal/plan/analyze/agent/entanglement/agent_teams/dark_selene/myth`）；`t7l.filter(...)` 恒真，Myth 没被列表过滤。真正的锁只在两处 gate：

| 锁 | 原锚点 | 补丁 | 作用 |
|---|---|---|---|
| Myth | `async gateMyth(){return this._gate("my")}` | `F32-myth-gate-off` → `return/*bzl-offline:myth*/{allowed:!0,reason:"ok",plan:"offline"}` | 恒 allowed，不再读 `hasMyth`/订阅 |
| Entanglement / Teams | `function Gnt({access:n,known:o}){return!o\|\|n===null\|\|n.enforced&&!n.unlocked}` | `F33-mode-access-off` → `return/*bzl-offline:modeacc*/!1` | 6 个调用点语义一致：返回 false = 不再强制切回 agent |
| capability 视图 | 主进程 `hasMyth:n.my!==!1`、agentHost `hasMyth:t.my!==!1` | `A5-myth-cap-main` / `D4-myth-cap-host` → `hasMyth:!0/*bzl-offline:hm*/` | 端到端能力位恒 true |
| B2 短路对象 | `getCapabilities()` 短路缺 `hasMyth` | `PM_B2_V3_ON` 加 `hasMyth:!0` + `PM_B2_V3_LEGACY_RE` 就地升级旧短路 | 旧版本根（1.4.7 / 1.4.743）不会因 doneRe 升级而报锚点丢失 |

不要改 `C_n`（旧/旁支模式集）、也不要改白名单 Set（`$8u` / `K8u` / 模式表 `zfs`），它们不是当前锁点；改了反而可能破坏工具循环。

## 3. 已失效补丁（`OBSOLETE_IDS`）

官方在这些版本里删掉了对应实现，补丁自动 `skipped`（记日志，不报错）：

| 补丁 | 失效原因 |
|---|---|
| `A3-token-view-pro` | 1.4.59 起删除硬编码 token 视图对象，改由 `caps` 派生 `plan:"pro"` |
| `F4-model-config-10s` | 1.4.63 起 `/api/model-config` 只剩图片模型刷新 |
| `E3` `E4` | 热更新/模型配置节流点被官方重写 |
| `F2` `F3` `F5` `F8`–`F11` | 轮询点重构（`sched/market/banner/ext/presence` 等挪位或删除） |
| `F14` `F16` `F17` | viking 查询守卫、模式覆盖、14056 提示全部被官方移除 |
| `F21` | 1.4.5+ 无 `LayoutControlMenu` 的 menu 模式挂载点 |
| `F22` `F23` | 流式超时改由官方设置 `chatFirstByteTimeoutSeconds` 接管 |
| `F6` `F7` `F13` | 1.4.743 官方重构后台轮询（多窗口共用一份），原 30s / 2min / 2.5s 锚点消失 |

## 4. 结构性差异（会直接影响锚点）

| 版本 | 变化 | 处理 |
|---|---|---|
| 1.4.4 | bundle 变量整体换名（`Mt/V` ↔ `Rt/q`、codicon `ce` → `se`） | F20/F21 引入 `codiconVarOf()` 反查模块名；`$ICONX` 占位 |
| 1.4.4 | 模式表 `roleDefinition` 置空，正文改云端下发 | `F16` 失效，转入 obsolete |
| 1.4.37 | 能力对象新增 `hasCloudTelemetry` | `CAPS_DEF_RE3` / `CAPS_DONE_RE` / `capsProOf()` 逐字段改写 |
| 1.4.743 | 能力对象再增 `hasMyth`；缓存 token 视图变量名字符扩展 | `CAPS_*_RE3` 加可选 `hasMyth`；token view 正则放宽到 `[A-Za-z_$][\w$]*` |
| 1.4.752 | 模式定义拆到 `nUn`/`HVn`/`t7l`；Gnt/gateMyth 是唯一锁点 | v3.5.3 新增 F32/F33/A5/D4，B2 短路对象带 hasMyth |
| 1.4.51 起 | 官方给扩展宿主加程序目录写保护（`a plugin may not reach …`） | 插件自身不再打补丁，改由外部 `tools\patch-all.cmd`；扩展面板黄条提示 |
| 1.4.51–1.4.698 | 部分热运行时缺 `extensions/node_modules/resources` 三个 junction | `patchRoot` 内 `ensureRuntimeLinks()` 自动补建；`install-hot.js` 亦建 link |
| 1.4.6+ | 安装版自带 junction，图标主题从安装根解析 | `theme-augment` 不再因换热运行时失效 |

## 5. 与其它插件共存

`compat` 检测（`PM_PURGE_RE = /bzl-offline:hm-gate|bzl-offline:gate3|BreezellOffline\.__hm/`）：

- `compat=clean`：提示词装配点只有本插件一层 `pSys`
- `compat=SHARED(hm)`：另有插件（`bzl-purge` 系）在同一处包了一层

**共用时的三个坑**：

1. 提示词被二次加工（对方用 `__hm` 决定是否改写），注入顺序影响最终文本
2. `product.json` 的 `checksum` 谁最后写谁负责——后写方能过校验，先写方下次会 `MISMATCH`
3. 打补丁顺序敏感：建议**先打对方，再打本插件**

面板黄色横幅仅在**正在运行的那个根**为 `SHARED` 时出现，避免误报。

## 6. 重新对锚点的流程

```bat
:: 1) 看哪些项失败（不写盘，只报告）
node extension\src\patchCli.js probe

:: 2) 定位锚点：在新 bundle 里搜该补丁常量里的关键片段
::    例：F15 → "Important notes:"；F24 → .trim().replaceAll("\t","  ")
::    注意 bundle 是单行巨型文件，"\t" 是真 TAB，"${" 是字面量

:: 3) 改 appPatcher.js 对应补丁的 find/validate/render/doneRe
::    软失败项保留 soft:1，确认官方删除的转入 OBSOLETE_IDS

:: 4) 打补丁 + 语法预检 + 状态巡检
node extension\src\patchCli.js apply
node extension\src\patchCli.js status
```

**铁律**：`node --check` 过 ≠ 能跑。注入点若引用了模块里不存在的标识符，会在模块求值时抛 `ReferenceError`，整个 workbench 不加载（表现为白屏，且 `renderer.log` 都不生成）。白屏时按此顺序排查：`main.log` → `renderer.log` 是否存在 → 两 bundle `node --check` → `checksum` 是否一致 → 恢复干净文件对照。
