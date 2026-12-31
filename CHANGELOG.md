# CHANGELOG

## 3.6.24 — 2027-01-01
- **适配官方热更新 `1.4.781`（VS Code `1.151.1`）**：修复队列「立即发送」、编辑重发卡顿、复制图片、屏幕操控中断与旧记忆还原等问题。`patchCli plan` 对比 `1.4.780` 共 70 项 **0 差异**；逐项核对 `hasMyth`（6）、`"myth"`（45）、`dark_selene`（634）、`entanglement`（141）、`agent_teams`（39）、`gateMyth`（5）、`selected==="myth"`（1）、`roleDefinition`（8）、`presence.beat`（15s / 75s TTL）及全部周期任务均无漂移；首次应用 `F34-periodic-floor` 完整保留 `register()` 前置 `disposed` 守卫。
- **验证与产物**：`BREEZELL_SUPPORTED` 升至 `1.4.781` 并加入 `BREEZELL_SUPPORTED_LIST`（共 12 个实测版本）；`_test_offline_3619.js`（兼容 `hm-live` 形 C 的 `).__hm=`）**10/10 PASS**；七根（1.4.7 / 1.4.771 / 1.4.773 / 1.4.777 / 1.4.779 / 1.4.780 / 1.4.781）`doctor` 全绿 `OK core=7/7 floor=NET bridgeVer=3.6.24 checksum OK`；`breezell-offline-3.6.24.vsix` **235,986 B** / 22 entries / sha256 `b926cd0a56fce224bda6925c9376f23c4358374f3cf6e0a7ef0be3a9bbda938c`；`sync-repo.js --all --check` **0 差异**；发布 GitHub Release `v3.6.24`。

## 3.6.23 — 2026-12-31
- **适配官方热更新 `1.4.780`**：官方标注「修改了部分核心代码，性能大幅提升」（含实时对话导图、记忆读取与长列表性能优化、修复插件页面 service worker 报错与电脑时间偏差验证失败）。`patchCli plan` 对比 `1.4.779` 共 70 项 **0 差异**；逐项核对 `hasMyth`（6）、`"myth"`（45）、`dark_selene`（634）、`entanglement`（141）、`agent_teams`（39）、`gateMyth`（5）、`selected==="myth"`（1）、`roleDefinition`（8）、`presence.beat`（15s / 75s TTL）及全部周期任务均无漂移；首次应用 `F34-periodic-floor` 完整保留 `register()` 前置 `disposed` 守卫。
- **验证与产物**：`BREEZELL_SUPPORTED` 升至 `1.4.780` 并加入 `BREEZELL_SUPPORTED_LIST`（共 11 个实测版本）；`_test_offline_3619.js` **10/10 PASS**；六根（1.4.7 / 1.4.771 / 1.4.773 / 1.4.777 / 1.4.779 / 1.4.780）`doctor` 全绿 `OK core=7/7 floor=NET bridgeVer=3.6.23 checksum OK`；`breezell-offline-3.6.23.vsix` **235,983 B** / 22 entries / sha256 `5a981ddf9385e46cc426137194d7abb18390b8a2b42301a4ff43a2238fa56be5`；`sync-repo.js --all --check` **0 差异**。

## 3.6.22 — 2026-12-30
- **适配官方热更新 `1.4.779`**：`patchCli plan` 对比 `1.4.777` 共 70 项 **0 差异**；`1.4.779` 为全新解压目录，首次应用 `F34-periodic-floor` 已完整保留 `if(this.disposed||i.token?.isCancellationRequested)return O.None;` 前置守卫；`BREEZELL_SUPPORTED` 升至 `1.4.779` 并加入 `BREEZELL_SUPPORTED_LIST`（共 10 个实测版本）。
- **修复 `B5-net-guard` / `BRIDGE.netGuard` 3 处隐患（`v2`）**：
  - 豁免本机回环地址（`localhost` / `127.0.0.1` / `[::1]` / `::1` / `0.0.0.0`），断网模式下也不误拦本地模型/MCP；
  - 忽略 `AbortError` 及内部 `bzl-offline:net-*` 错误，避免用户手动停止回复触发指数退避；
  - 成功响应即清零 `r.f = 0; r.until = 0`（旧版累计失败 7 次后永久退避 10 分钟）；
  - 新增 `B5b-bridge-netguard-v2`，让旧桥 `netGuard` 在 `g.__bzlNetGuard === 2` 时退让，消除双层包裹。
- **修复 `B6-net-queue` 2 处隐患（`v3`）**：
  - 回环地址直通，不受 `navigator.onLine`、并发上限与超时限制；
  - 并发合并 `GET`/`HEAD` 返回 `r.clone()`（修共用 `Response` 导致的 `body stream already read`）；仅对幂等 `GET`/`HEAD` 施加 20 秒 `AbortController` 超时，避免强制打断慢 `POST` 流式响应。
- **消除 `ui.setState("offline")` 警告刷屏（`src/extension.js`）**：纯 `frame` 页无 `blocks` 时跳过 `api.setState`，清理 `renderer.log` 的 `no block of space "offline"` 警告。
- **验证与产物**：VM 行为单测通过；`_test_offline_3619.js` **10/10 PASS**；五根（1.4.7 / 1.4.771 / 1.4.773 / 1.4.777 / 1.4.779）`doctor` 全绿 `OK core=7/7 bridgeVer=3.6.22 checksum OK`；`breezell-offline-3.6.22.vsix` **235,979 B** / 22 entries / sha256 `ba6ee379ceda2d05aa52ccd7779ad65604b68ac797b4c35ac63211f86f34245b`；`sync-repo.js --all --check` **0 差异**。

## 3.6.21 — 2026-12-30
- **修复多窗口连接报「The project's window did not come up.」**：
  - 根因：`F34-periodic-floor` 原先只豁免 `hiddenWindow|storage\.|memory\.|memoryRelease`，把纯本地的跨窗心跳 `presence.beat`（原 `15s`，过期阈值 `XNe` = `75s`）也误钳成了 `10 分钟`（`600,000ms`）；已打开的项目窗口（如 `baocode`）在启动 75 秒后心跳即过期并被 `getPresenceMap()` 过滤为「已关闭」（实测 `state.vscdb` 中 `breezell.projects.presence/2` 年龄达 `132.8s`），导致 `Agents` 调用 `openUnseen()` 重开/等待 `90s` 超时。
  - 修复（`src/appPatcher.js`）：`F34-periodic-floor` 豁免纯本地心跳与本地回收任务（`presence\.`、`agentTerminals`、`closedFileModels`、`browser\.agentTabs`、`chat\.conversations`），联网轮询（`accountPool.autoTest`、`metrics.alive`、`plugins.market`、`oauth.signIns`、`devTools.gate`、`rooms.*` 等）仍保持 `10 分钟` 下限；补齐 `PERIODIC_FLOOR_OLD_RE` 原地无损升级旧注入（不破坏 `breezell-purge` 标记），并修正 `PERIODIC_ANCHOR_RE` 捕获组 `v: [m[1], m[2] || ""]` 防止新版本丢失 `if(this.disposed||...)return ...;` 前置守卫。
  - 状态展示（`src/appPatcher.js`、`src/patchCli.js`、`pages/app.js`）：`floor=ALL` 改为 `floor=NET`，`presence=10m` 改为 `presence=15s`（`本地窗口心跳：15 秒（防失联）` 绿标），同步更新性能页文案。
- **验证与产物**：`tools/_test_offline_3619.js` 新增本地任务豁免与联网任务仍被钳制的正则断言，**10/10 PASS**；四根（1.4.7 / 1.4.777 / 1.4.771 / 1.4.773）`patchCli apply` 原地升级完成（`SUMMARY changed=8 errors=0`），`doctor` 全绿 `OK core=7/7 bridgeVer=3.6.21`；`breezell-offline-3.6.21.vsix` **235,117 B** / 22 entries / sha256 `f3a06411c185bb697b872b881146e8b83f2adb10e144896c43b2c632fb18fe30`；`sync-repo.js --all --check` **0 差异**。重启 Breezell 或重载窗口后生效。

## 3.6.20 — 2026-12-29
- **修复 `[Image #4]` 切换空间时控制台卡在加载态（`v-` / `适配 -` / `检查中` / `正在检测…`）**：
  - 根因 1（`src/extension.js`）：`registerBreezellSpaces()` 的 `onDidClose` 未判断宿主引用身份就盲删 `spaceHosts[id]`，快速切空间时旧 surface 的关闭回调会误删刚打开的新 surface 宿主，导致后续消息全数丢失；改为 `if (spaceHosts[id] === host) { delete spaceHosts[id]; }`。
  - 根因 2（`src/extension.js`）：`handlePanelMsg()` 忽略了 frame 发来的 `{__breezellSurfaceReady: true}` 握手消息，而 `setTimeout(..., 40)` 往往早于 OOPIF 加载完 `app.js`；现收到 `__breezellSurfaceReady` 立即回推 `pushPanel(false)` 与 `pushVersion(false)`，`reload` 同步回推缓存版本结果。
  - 根因 3（`pages/app.js`）：增加 `_gotState` 标记与 `800ms / 2200ms` 两次轻量 `reload` 兜底重试，消除 `p('reload')` 抢跑桥注入时的首屏空挂。
- **云端版本检测提速与去脏缓存（`src/versioncheck.js`）**：`gcore.jsdelivr.net` 置顶（实时返回最新版本号，避开 `cdn/fastly` 短暂缓存滞后），移除已失效的 `ghfast.top`；`checkPlugin()` 与 `checkPluginForce()` 统一镜像优先（实测 ~1.7s，不再在 `raw.githubusercontent.com` / `api.github.com` 上白等 8–16s）。
- **总览页细节对齐（`pages/app.js`、`pages/style.css`）**：`PLAINGROUP` 补齐 `net: '网络并发'`、`unlock: '核心解锁'` 中文分组名；新增 `#vcbox .row .k { width: 118px; flex: 0 0 118px; white-space: nowrap; }`，防止「官方 Breezell 热更新」折行。
- **验证与产物**：`tools/_test_offline_3619.js` 新增 `__breezellSurfaceReady` / `onDidClose` 竞争守卫 / `#vcbox .row .k` / `PLAINGROUP` / 重试断言并改为动态读取扩展版本，**10/10 PASS**；`patchCli apply` 对齐四根 `bridgeVer=3.6.20`；装机 `local.breezell-offline-3.6.20`（20 文件 **690,164 B**，`extensions.json` 21 条 0 null）；产物 `breezell-offline-3.6.20.vsix` **234,723 B** / 22 entries / sha256 `9c9e58473e8ff270153d9f386ec4a22eaaaaec358e6fc642798daa09c22a4e4c`；`sync-repo.js --all --check` **0 差异**。

## 3.6.19 — 2026-12-29
- **全面代码精简（累计净删 1,779 行 JS，扩展体积 -110.5 KB）**：
  - `extension.js`：`4,420 → 2,690` 行（**-1,730 行**），彻底移除已无外部引用的旧内嵌页面死代码 `maybeIdle(why)` 与 `panelHtml()`（1,727 行）。
  - `pages/app.js`：`1,269 → 1,220` 行（**-49 行**），清理指向已删除 DOM（`#hotnow` / `#hotmsg` / `#hotbar` / `#hotfill` / `#hfol` / `#hbtn1` / `#hbtn2`）的死代码（`renderHot`、`renderFollow`、`hotStage`、`hotBtnBusy`、`hotStatus`、`hotCheck`、`hotSwitch`、`hotRemove`、`hotFollowToggle`、`fmtBytes`），保留并修复 `hotInstall()` 与「立即热更新」链路（补齐 `hot` 消息 `stage` 监听复位 `_hotBusy` 并给 toast 反馈）。
- **真实 Bug 批量修复（含 AST 全量作用域审计清零）**：
  - **修复 6 处未定义/空引用 Bug**：`memAddText()` 与 `memIngestToolResults()` 补 `var mc = c.memory || {};`（修 `ReferenceError: mc is not defined`）；`memProvPick` 补 `var pmc = pc.memory || (pc.memory = {});`；`memSource` 补 `var cmc = cc.memory || (cc.memory = {});`；`saveCfg` 合并重复 `m.data.memory` 分支并前置 `var mc = c.memory || (c.memory = {});`（防 `m.data.memory` 缺省时 `mc.maxChars` 异常）；`runSetSystemPrompt(context)` 补形参并在 `activate` 传参；`officialMemLeft()` 由 `CLOUD.val` 修正为 `CLOUD_CACHE.val`。
  - **消除 7 处 `spacePost` 双发消息**：`spacePost(msg)` 改为单次安全循环并返回布尔 `sent`（顺便修好 `activate` 中 `if (!spacePost(...))` 恒假），移除 `pushNonce` / `pushModels` / `pushPanel` / `pushCloud` / `pushHot` / `pushBrowser` / `pushProfiles` 中的重复 `try { spacePost(msg); } catch (e) {}`。
  - **修复记忆列表标签渲染 `undefined`**：`memStatus()` 去除重复的 `model` 键并在 `bodies` 项补齐 `tag: x.tag || (x.tags && x.tags[0]) || "note"`；`pages/app.js` 的 `renderMemory()` 同步增加兜底并对 `e.id` 安全转义。
  - **修复 `#sup` 同代兼容色**：明确 `verified` / `compatible` 及 `experimental && coreCompat.ok` 均显示绿标。
- **协同提示优化（`#cb`）与统一视觉风格重构**：
  - 当检测到的协作者**只有**自有生态插件 `cniu6.breezell-purge` 时，`#cb` 不再弹橙黄大段撞车警告，改为极简青绿色细边可折叠协同条（`协同模式 · 已与 BZL 破甲 vX 协同运行（按模式门控，互不干扰）`，点「详情」才展开）；仅检测到其他未知第三方改文件插件时才显示琥珀色警告。补丁状态 `#st` 同步显示青色「协同模式：BZL 破甲（按模式门控）」芯片。
  - 对齐「Breezell Box 控制台统一设计规范」：统一 `:root` 语义色 Token（`#22d3ee` → `#34d399` 渐变、绿 `#34d399`、琥珀 `#facc15`、红 `#f87171`、青 `#22d3ee`）、顶部玻璃感 `.hd`、粘性毛玻璃 `.tabs`（`backdrop-filter: blur(10px)` + `150ms` 过渡）、`:focus-visible` 焦点环与 `@media (prefers-reduced-motion: reduce)`；保持 3.6.18 静默 CLI + 隐藏 UAC 提权机制不变，`#gb` 正常时完全隐藏。
  - **修复 DOM 嵌套 Bug**：将 `pages/console.html` 中错误嵌套在「额外追加一段」`.card` 内的「本地长期记忆」`.card.wide` 拆出为平级卡片；清理全部杂乱内联样式（88 处 → 0 处），改用统一 class（`.toolbar` / `.inline-form` / `.radio-group` / `.mem-item` 等）。
- **验证与产物**：
  - 全量 `node --check`（11 个 JS 文件）0 错误；无头自检 `tools\_test_offline_3619.js` **10/10 PASS**（AST 0 未声明/0 重复键、无死代码、HTML 零错配零 `.card` 嵌套零内联样式零 emoji、`memAdd`/`memIngest`/`memProvPick`/`memSource`/`saveCfg` 无异常、`spacePost` 单发、`#cb` 双场景、`stampMatch`/`writeStamp`、四根 `doctor` exit=0 且 `bridgeVer=3.6.19`、`1.4.777` `breezell-purge` 标记完好）。
  - `patchCli apply`：`SUMMARY changed=8 errors=0`；四根（1.4.7 install / 1.4.777 current / 1.4.771 / 1.4.773）`doctor` 全绿 `OK core=7/7 bridgeVer=3.6.19 checksum OK`；`1.4.777` 上 `bzl-offline:hm-gate` / `BreezellOffline.__hm` / `bzl-purge` 计数 `1/1/1` 零破坏。
  - 三处 bump 3.6.19；装机 `local.breezell-offline-3.6.19`（20 文件 **689,674 B**，`extensions.json` 21 条 0 null）；产物 `breezell-offline-3.6.19.vsix` **234,618 B** / 22 entries / sha256 `ed71ed1b1645903fa8f6f13625e2a90a74023c82c71ea32338d0268789aa6c86`；`sync-repo.js --all --check` **0 差异**。

## 3.6.18 — 2026-12-29
- **安装/启动自动静默打补丁 + 隐藏提权兜底（移除丑陋「写保护已拦截」提示框与黑框 `pause` 窗口）**：
  - 根因：Breezell 1.4.51+ 仅在扩展宿主进程内代理拦截 `fs` 写操作（`EACCES: a plugin may not reach`），系统 ACL 本身可写；旧版 `guardCurrent()` 写 `current.json` 被拦即把 `PATCH_GUARD.blocked` 永久置 `true`，导致 `runPatchDeferred()` 直接跳过自动打补丁，且控制台即便在 `全部正常` 状态下也始终显示一大段「写保护已拦截 · 点右边绿色的重新打补丁（弹出命令行注入）」红/黄框；另旧版 `writeInjectCmd()` 用 `cmd.exe /k` + `pause >nul` 挂黑框且无 UAC 提权，且 `runHotInstall()` 在子进程 `node` 成功后引用未定义的 `pr` 变量会抛 `ReferenceError`。
  - **共享版本化补丁戳**：`appPatcher.js` 导出 `STAMP_FILE / STAMP_REL / sigOf / stampMatch / writeStamp / dropStamp`；补丁戳纳入 `version: P.VERSION` 与 `out/main.electron.js`，升级扩展后启动即自动重跑一次 CLI 对齐桥版本；`patchCli.js apply` 成功后直接写戳，并返回 `SUMMARY changed=N errors=M` 与真实退出码（有错返回 `1`），`restore` 先清戳。
  - **静默自动 CLI + 按需无感提权**：`extension.js` 新增 `runCliPatchAsync()`（单飞，先用隐藏子进程 `node` 跑 `patchCli.js`，找不到 `node` 再退回 `Breezell.exe` + `ELECTRON_RUN_AS_NODE=1`），`runPatchDeferred()`（激活后 1.5s）、`runPatch()`、`startWatchdog()`、`runRestore()` 与 `runHotInstall()` 统一走该通道（不再因 `guardCurrent()` 限制而永久锁死 `PATCH_GUARD.blocked`；同步修掉 `runHotInstall` 的 `pr` 未定义异常）。若遇真实 OS 权限/占用错误（`EACCES/EPERM/EBUSY`），自动生成 UTF-8 BOM `.ps1` 脚本经 `Start-Process -Verb RunAs -WindowStyle Hidden` 触发原生 UAC 提权（需要重启时才结束进程、清 `ELECTRON_RUN_AS_NODE` 并经 `explorer.exe` 以普通权限拉起，完成后自动关闭、零 `pause` 黑框）。
  - **控制台 UI 精简**：`pages/console.html` 常用操作改为「重新打补丁」（自动静默 CLI → 必要时提权）与「提权重启注入」；`pages/app.js` 仅在自动补丁与提权都未完成/被取消时才展示紧凑 `#gb` 条，且内置可点的「重试自动补丁」「提权重启注入」按钮；正常/已自动补丁时完全隐藏。
- **验证**：全部 JS `node --check` 通过；生成的 `.ps1` 经 PowerShell AST 解析 0 错误；`patchCli apply` 写戳 + 对齐 `bridgeVer=3.6.18`（`SUMMARY changed=8 errors=0`），四根 `doctor` 全绿 `OK core=7/7 bridgeVer=3.6.18`（退出码 `0`）；`breezell-purge` 复核 `marks` `approveAll 9`、`patch-verify 88/97 ❌=0` 零破坏。删除 `1.4.771` 戳后经 WMI 重启 Breezell 实测：日志 `guardCurrent: skipped` → `auto-patch deferred: 1 root(s) need patch -> running silent CLI` → `cli apply ok via=node changed=0`（无弹窗无黑框），戳已自动重建为 `3.6.18`；CDP 读取 `bridgeVer="3.6.18"`、`#ver="v3.6.18 · Breezell 1.4.777"`、`#sup="适配 1.4.777"`、`#allok="全部正常"`、`#gb` `display="none"`、按钮为 `["重新打补丁","提权重启注入",...]`。
- 三处 bump 3.6.18；装机 `local.breezell-offline-3.6.18`（20 文件 800,188 B，`extensions.json` 21 条 0 null）；产物 `breezell-offline-3.6.18.vsix` 269,386 B / 22 entries / sha256 `871e2102818735af7f1e4ea3ceb4d2a46d29954b6687f7ae30fe4cc8e620a3b6`。

## 3.6.17 — 2026-12-29
- **1.4.777 热更新适配**。官方 `/api/hot-updates/latest` 出新（`current=1.4.773` 时返回清单），sha256 `8546e61ff89be44c949a7e6ab09743c5b94ec45bdfd8885182d4ef82e4698aca`，70,134,388 B；经 `hotfetch.install` 下载校验、解包 7397 项、补建 junction、切流 `current.json -> 1.4.777-8546e61ff89b`（previousVersion 1.4.773）。`patchCli plan` 差集对比 1.4.773：92 个补丁位命中/跳过集合零差异（777 上 `BreezellNotSignedIn` 0→1 属未打补丁原始形态，F37 命中后移除）。
- **修掉 B3 桥注入在 1.4.777 失配（4/5 参构造器通配）**：773 的 capabilityService 构造器是 4 参无 `authenticationService`，777 恢复 5 参且第 5 参不立即赋给 `authenticationService`（`this._auth=new i7e(s,6e4)`），旧 `PM_B3_763_RE`（严格 4 参）与 `PM_B3_V3_RE`（要求 `authenticationService=\5;` 尾缀）双双失配——表现为桥 `bridge=off`、`net queue=off`、`bridgeVer=?`（apply 首轮 core=6/7）。`PM_B3_763_RE` 改为 4/5 参可选通配（只绑定 `settingsService/logService/productService`），773/777 原始锚点均命中；重跑 apply 后 777 `B3-settings-bridge`/`B5-net-guard`/`B6-net-queue` 全部 OK，四根（1.4.7 install / 1.4.777 / 1.4.771 / 1.4.773）`doctor` 全绿 `core=7/7`、`bridgeVer=3.6.17`、checksum OK。
- 三处 bump 3.6.17；`BREEZELL_SUPPORTED=1.4.777`，支持列表扩到 9 个实测版本（1.4.7/753/756/757/763/765/771/773/777）；装机 `local.breezell-offline-3.6.17`（20 文件 796,766 B，extensions.json 21 条 0 null）；产物 `breezell-offline-3.6.17.vsix` 268,332 B / 22 entries / sha256 `ba0c40977acf50d44b87c0fec5d729e9a051239bcf64acbc9807ad74d342619b`。
## 3.6.16 — 2026-12-27
- **修复「官方 Breezell 云端版本检测」误报有新版本（1.4.7 → 1.4.773）**：根因有两处——① `productOf()` 遍历 `targets.allTargets()` 取第一个命中 `breezellBackendEndpoint` 的 `product.json`，而 `allTargets()` 第一个固定是**安装基线 1.4.7**，拿到 `breezellVersion=1.4.7`；② `checkBreezell()` 调 `/api/hot-updates/latest` 时把 `current` 参数硬编码传 `""`，官方接口语义是「告诉我当前热更新版本，有更新的才返回清单」，传空时服务器每次都返回最新热更新清单（实测 `current=""` 返回 1.4.773 清单，`current="1.4.773"` 返回 `manifest=null`）。修复：`extension.js` 新增 `effectiveHotVersion()` 读 `current.json`（核对对应目录 workbench 文件存在），`productOf()` 优先取 current 根 `product.json` 并用 `current.json.version` 覆盖 `breezellVersion`（原基底单独存 `breezellInstallBaseVersion` / `breezellBaseVersion`）；`versioncheck.js` `checkBreezell()` 的 `local` 取 `current.json` 当前热更新版本，`latestVersion` 传 `current: curVer` + `quality`（读 `product.json.quality`），并对服务器清单版本做 `cmpVer > curVer` 校验 + `/versions` 全量列表兜底核对最高未下架版本（自动排除 `withdrawn`）。返回新增 `base`（基底 1.4.7）与 `dir`。
- **版本卡片显示与操作优化**：官方行改名「官方 Breezell 热更新」，显示 `本机 1.4.773（云端最新 1.4.773） · 基底 1.4.7`；若官方真有更新的热更新（`update=true`），右侧直接显示「**立即热更新**」按钮调面板 `hotInstall()` 在面板内下载+打补丁，不再只给一个跳官网整包下载页的「去看看」链接（热更新与整包本来就不是一回事）。插件自身行在 `update=false` 时也统一显示 `（云端最新 X）` 消除歧义。
- **热更新跟进后打补丁走通写保护（防装完热更新补丁丢失/半打）**：3.6.x 之前 `runHotInstall` 下载装完新热更新后直接在扩展宿主里调 `P.patchRoot(res.dir)` 且不看 `pr.errors` 就 `writeStamp`——1.4.51+ 扩展宿主写保护下这一步会失败却仍写「补丁已完成」戳并提示已打好。现改为：先用独立 `node patchCli.js apply <res.dir>` 子进程打补丁（脱离扩展宿主权限上下文，`windowsHide:true`，180s 超时）；子进程失败再退回进程内 `patchRoot` 并严格检查 `errors`；仍失败（被官方写保护拦截）则自动调 `runExternalInject()` 弹外部注入 cmd（关 Breezell → CLI 注入 → 重启）完成落盘。
- **验证**：`versioncheck.check({force:true})` 实测本机当前 1.4.773 返回 `local=1.4.773 remote=1.4.773 update=false base=1.4.7`；模拟 `readCurrent` 为 1.4.771 返回 `local=1.4.771 remote=1.4.773 update=true`；`/api/hot-updates/versions` 确认官方 stable 通道最高未下架版本即 1.4.773（仅 1.4.755 被官方撤回，beta/dev/canary 无额外版本，整包 `/api/releases/latest` 仍 1.4.7）。实机重启 CDP 点击面板「刷新」后读取 `#vcbox`：`官方 Breezell 热更新 已是最新 本机 1.4.773（云端最新 1.4.773） · 基底 1.4.7`、`#ver`=`v3.6.16 · Breezell 1.4.773`、`#allok`=`全部正常`；`doctor` 三根 `OK` / `core=7/7` / `bridgeVer=3.6.16`。
- 三处 bump 3.6.16；装机 `local.breezell-offline-3.6.16`（20 文件 796,528 B，extensions.json 21 条 0 null）；产物 `breezell-offline-3.6.16.vsix` 268,210 B / 22 entries / sha256 `470e5ccef69eca7634c238f4db61c0f513bfe182d176d0164cfc70868340c04a`。
## 3.6.15 — 2026-12-27
- **多版本离线支持增强（三级兼容判定，不再只靠硬编码白名单）**：新增 `supportTier(v)` 返回 `verified`（`BREEZELL_SUPPORTED_LIST` 逐个实测版本，补入本机已实测的安装基线 1.4.7）/ `compatible`（`BREEZELL_SUPPORT_RANGE` 1.4.753–1.4.799 同代锚点区间，基于实测 753/756/757/763/765/771/773 零漂移事实）/ `experimental`（超出区间或未来新版本，如 1.4.8xx / 1.5.x）。CLI `status` 与面板对 `compatible` 显示 `(compatible)` 绿标，不再误报 `untested`；`experimental` 若 `coreCompat()` 核心离线解锁判定全过（B1/B2 能力 PRO + B2 短路 + F35 `_gate` + F36/F33 模式解锁 + F37/F38 免登录 + B6 并发队列 + checksum 一致），判定离线核心可用（`doctor` 给 `AUTO-OK`，面板抬头提示「自适应可用」）。`extension.js buildState` 增加 `supportTier/coreCompat/currentTier` 并纳入 `allOk` 计算。
- **修掉 4 处跨版本参数名硬编码漂移点（未来热更新不改结构只换形参名也能直接打）**：`B3` 构造器正则 `PM_B3_V3_RE`/`PM_B3_763_RE` 原来写死 `e,t` 和 `r,s`（第 3 参已从 `i` 变 `n`，下版换字母就失配），改为 5/4 参数捕获组绑定 `settingsService/logService/productService/authenticationService`；`F35` `GATEALL_ANY_RE` 与 `find` 偏移原来写死 `async _gate(e){` 长度硬切，改为捕获 `_gate(<形参>){` 头部动态算插入位置，`GATEALL_DONE_RE` 同步改形参通配（仿真测试抓出：形参改名后 F35 写入成功但 `inspect` 漏认 `gateAll`）；`F36` `UNLOCKALL_ANCHOR_RE` 解构变量 `{access:o,known:i}` 改为捕获组 `\2/\3` 通配；老一代 B2 锚点 `backend:e,token:t` 与 `_fetchCaps(e,t,...)` 形参也改通配。
- **修掉 B2 补丁残留 `{...OCi,...}` 硬编码变量名隐患**：1.4.7–1.4.773 上 B2 注入代码 `{...OCi,hasSuperMemory:!0,...}` 里的 `OCi` 是压缩期临时变量名（实测 773 里是终端字符串处理函数、1.4.7 里是高亮 grammar 变量），一旦新版 bundle 删掉或改名该标识符，`getCapabilities()` 就会抛 `ReferenceError`。改为不展开任何外部变量的纯字面量 pro 对象（`PM_B2_V3_ON` 与 `PM_B2_763_ON` 对齐），`applyAll` 加幂等清理迁移，本机三根（1.4.7 / 1.4.773 / 1.4.771）旧 `{...OCi` 已全部原地清除并同步 checksum。
- **新增 `patchCli.js doctor` 离线体检命令与一键体检脚本**：`doctor` 逐根输出 `tier` / `verdict`（OK / AUTO-OK / NEED-PATCH）/ `core=7/7` / `bridgeVer`（与当前扩展版本不一致时给出用新 CLI 重跑 apply 的建议）/ checksum / 解锁状态与处置建议，退出码 0=全 OK、1=需补打。仓库 `tools/doctor.cmd` 一键体检；修掉 `tools/patch-all.cmd` 中文乱码并改为 UTF-8 BOM 编码，末尾自动跑 `doctor` 体检。
- **面板芯片显示修复**：`pages/app.js` `chips()` 修掉 `breezell=1.4.773 (supported)` 按空格拆开后半段标红、以及 `unlock`/`net` 组合状态被当成未映射键整串标红的问题；补齐 `PLAINKEY`（能力门控/高级模式锁/免登录/请求并发闸门/后台周期任务）与 `GOOD`/`presence=10m` 映射，新增 `.chip.y` 黄色样式。`extension.js` 内嵌旧版 `panelHtml()` 的 `#sup` 芯片同步支持三级分级。
- **仿真与实机双重验证**：① 在独立临时目录用 1.4.773 原始备份构造未来版 `1.4.800` 仿真根，人为改掉 B2/B3/F35/F36 全部形参与解构变量名，跑完整 `patchRoot`：核心补丁 10/10 命中、`coreCompat.ok=true (7/7)`、`errors=0`、语法预检 OK、`checksum OK`（仿真抓出并修掉了 F35 `doneRe` 漏改问题）。② 实机重启 Breezell 带 `--remote-debugging-port=9222`：加载 `1.4.773-afef150fbb4f`，桥 `BreezellOffline.version="3.6.15"`，`__bzlQReport()` 健康（cap=6, queue=0, timeouts=0, calls=28）；CDP DOM 域读取离线补丁控制台面板：`#ver`=`v3.6.15 · Breezell 1.4.773`、`#sup`=`适配 1.4.773`（chip g）、`#allok`=`全部正常`（badge g），`Breezell 1.4.7 (supported)` / 核心解锁芯片全部正确人话显示为绿（`plugin=3.6.14` 日志字段是云端 remote 版本而非本地版本）。
- 三处 bump 3.6.15；`BREEZELL_SUPPORTED=1.4.773`；`BREEZELL_SUPPORTED_LIST` 扩为 8 个实测版本（含 1.4.7 基线）+ 区间 1.4.753–1.4.799；装机 `local.breezell-offline-3.6.15`（20 文件 791,169 B，extensions.json 21 条 0 null）；产物 `breezell-offline-3.6.15.vsix` 266,238 B / 22 entries / sha256 `683e1dba2506188794ae2802219320c1c989a1e1ca93f94ab879a00439e08820`。
## 3.6.14 — 2026-12-26
- **1.4.773 热更新适配**。官方 `current.json` 切到 `1.4.773-afef150fbb4f`（previousVersion 1.4.771，基线仍 1.4.7，sha256 `afef150fbb4f3846596046f767a2d7ea2dc7ae5082644275b3fa1ba29c0992ab`），打补丁后 workbench 文件 30804634 B。先跑 `patchCli plan` 对比 1.4.771 与 1.4.773：93 个补丁位命中/跳过集合零差异（未命中项全是 1.4.771 起就 `soft` 跳过的旧补丁），F34 周期下限 771 新形态原样命中，无需改锚点。`brt(` 计数 0→2 经核实是 `new brt(` 代码片段编辑类撞了压缩变量名，与模式锁无关。
- **补丁状态全绿**：apply 三根（安装基线 1.4.7 / 1.4.773 / 1.4.771）后 `unlock capsGate=ALLOWED modeLock=OFF signinReq=OFF`、`net queue=6/merge/20s`、`poll2 term=10m presence=10m floor=ALL`（安装基线无 periodic 服务 presence=30s）、`prompts sys=EDITABLE cfgChannel=ON bridge=v2 nonce=HOOK`、`checksum OK`、语法预检 OK；`breezell=1.4.773 (supported)` / 1.4.771 `(supported)`。桥内 `BreezellOffline.version` 已用 3.6.14 CLI 重跑 apply 对齐。
- 三处 bump 3.6.14（`package.json` / `appPatcher.js VERSION` / `extension.vsixmanifest` 两处）；`BREEZELL_SUPPORTED=1.4.773`，支持列表扩到 1.4.753/1.4.756/1.4.757/1.4.763/1.4.765/1.4.771/1.4.773；装机 `local.breezell-offline-3.6.14`（20 文件 782,836 B，extensions.json 21 条 0 null）；产物 `breezell-offline-3.6.14.vsix` 262,266 B / 22 entries / sha256 `78f8d604e4bf3ca540b3f582d800343a9344d56458f9c975e283bbd6e681406a`。
## 3.6.13 — 2026-12-24
- **1.4.771 热更新适配**。官方 `current.json` 切到 `1.4.771-a1c450871df6`（previousVersion 1.4.765，基线仍 1.4.7）；workbench 30,729,084 B。对比 765 锚点：`_gate(` 7/7、`getCapabilities` 32/32、`_requireSignedIn` 9/9、`entanglementAccess` 2/2 一致；变化点是 periodic service `register(i){if(this.disposed||i.token?.isCancellationRequested)return z.None;if(!(i.everyMs>0))...}` 多了前置条件，`BreezellNotSignedIn` 从 0→1。
- **F34-periodic-floor 正则兼容 771 前置语句**：`PERIODIC_ANCHOR_RE` 用第二捕获组吃可选的 `if(this.disposed||...)return ...;`，render 原样拼回，只把 `everyMs` 钳到 10 分钟；771 上 apply 后 `status` 三根全绿：`poll2 term=10m presence=10m floor=ALL`、`net queue=6/merge/20s`、`unlock capsGate=ALLOWED modeLock=OFF signinReq=OFF`、`breezell=1.4.771 (supported)` / 1.4.765 (supported)、`checksum OK`；语法预检 OK。
- **云端版本检测新增「刷新（对比 GitHub 云端）」按钮**：面板按钮 `p('versionCheck')` 改为 `vcRefresh()` 绕开 500ms 去抖；`extension.js` 推送 `stage:"checking", force:true`；`versioncheck.js` 加 `checkPluginForce()`——强制刷新忽略 10 分钟 TTL，优先走 jsDelivr/gh-proxy/ghfast 国内镜像直连 GitHub 仓库拉线上 `extension/package.json`，再退 raw，结果与本机版本对比并标 `fresh:true`。面板显示「正在强制刷新，直连 GitHub 云端对比…」和「点『刷新』忽略缓存直连云端」说明。
- 三处 bump 3.6.13（`package.json` / `appPatcher.js VERSION` / `extension.vsixmanifest` 两处）+ 支持列表扩到 1.4.771；装机 `local.breezell-offline-3.6.13`（20 文件 782,825 B，extensions.json 21 条 0 null）；产物 `breezell-offline-3.6.13.vsix` 262,264 B / 22 entries / sha256 `da5a8575e6f105e10bfe059a574bba247458ad3e73f7edc80f9e8dc46424658b`。
- 实机验证：命令行 `VC.check({force:true,localVersion:'3.6.13'})` 返回 `plugin.ok=true remote=3.6.12 fresh=true`（来源是 `cdn.jsdelivr.net/gh/cniu6/breezell-offline@master/extension/package.json`）；重启后面板日志 `version check: plugin=3.6.12 breezell=1.4.771`。

## 3.6.12 — 2026-12-20
- **1.4.765 热更新适配**。官方 current.json 切到 1.4.765-13fad901fd1b（previousVersion 1.4.763，基线仍 1.4.7）；workbench 30,166,669 B。锚点扫描对比 763：_gate( 7/7、getCapabilities 32/32、hasMyth 6/7、_requireSignedIn 9/9、entanglementAccess 2/2、everyMs 36/36，关键注入点形状一致。显式对 765 根跑 node patchCli.js apply <765根> 后全绿：F34/F35/F36/F37/F38/F39/F40、B2/B5/B6、E1/E2、D1/D4 全部命中，status 三根（install / 765 current / 763）unlock capsGate=ALLOWED modeLock=OFF signinReq=OFF、net queue=6/merge/20s、poll2 term=10m presence=10m floor=ALL、checksum OK；breezell=1.4.765 (supported) / 1.4.763 (supported)。
- **云端版本检测（打开 Box 面板异步自动触发）**。新增 src/versioncheck.js：插件自身版本走 GitHub raw extension/package.json（tags API 兜底），国内再走 jsDelivr / gh-proxy / ghfast 镜像兜底（Electron 宿主进程不走系统代理，GitHub raw 在宿主里会超时，命令行 node 则正常）；官方 Breezell 版本复用内置 HOT.latestVersion；10 分钟 TTL 缓存 + 单飞去重（_inflight）+ 8 秒超时 + 301/302 跟随，断网优雅降级显示「离线」，绝不并发卡死。extension.js 在 registerBreezellSpaces 打开面板时 pushVersion(false)（先推缓存再异步跑），结果用独立 cmd:"version" 消息推给面板，不阻塞 buildState；命令 breezellOffline.versionCheck 与面板「重新检测」按钮走 force 刷新。失败原因（首个 URL 与错误）写进 breezell-offline.log，实机验证日志 `version check: plugin=3.6.11 breezell=1.4.765`（此前 `plugin=fail` 是宿主网络栈直连 raw 超时，加镜像后恢复）。
- **面板总览新增「云端版本检测」卡片**：插件与 Breezell 两行，分别显示 本机→云端 / update chip / 去看看链接；离线或失败显示灰色状态 + 10 分钟缓存说明。
- 三处 bump 3.6.12（package.json / appPatcher.js VERSION / extension.vsixmanifest 的 Identity 与 PackageManifest 各一处）；装机 local.breezell-offline-3.6.12（20 文件 780,609 B，extensions.json 21 条 0 null）；产物 breezell-offline-3.6.12.vsix 261,600 B / 22 entries / sha256 f211f6078a66e9edb2cebb9b9f609734d84c7f7ce524fadc71c2da1ba58f1026。

## 3.6.11 — 2026-12-19
- **1.4.763 热更新适配**。官方 `current.json` 切到 `1.4.763-0472444da2ee`（workbench 29,992,564 B，基线仍是 1.4.7）。先把锚点扫描对比 757/763：`_gate(` 6→7、`getCapabilities` 33→32、`setInterval` 94→95，其余关键注入点（hasSuperMemory / hasMyth / hasCustomProvider / hasCloudTelemetry / 各 gate* / _requireSignedIn×9 / entanglementAccess / everyMs×36）数量一致；763 上 `bzl-offline:` 标记 26 个，F35/F36/B2/B3/B5/B6 全部命中。显式对 763 根跑 `node patchCli.js apply <763根>` 后，`status` 三根全绿：安装目录 / 763 current / 757 全部 `unlock capsGate=ALLOWED modeLock=OFF signinReq=OFF`、`net queue=6/merge/20s`、`poll2 term=10m presence=10m floor=ALL`（安装目录无 periodic 服务仍 30s）、`checksum OK`。
- **修掉 F35/F36 之间的双逗号**。applyAll 在落到 F35 后崩 `appPatcher.js:902 TypeError: Cannot read properties of undefined (reading 'id')`——F35 块结尾 `render:...},` 与 F36 块开头 `,{ id:"F36-unlock-all"` 连成双逗号，数组里出现空位 undefined。把 F36 开头改成 `{ id:`，并在 applyAll 循环 `pt = patches[i];` 后加 `if (!pt) continue;` 兜底，防止任何定义数组空位再炸。
- **支持列表扩到四版并修掉 `untested` 误报**：`BREEZELL_SUPPORTED = "1.4.763"`，`BREEZELL_SUPPORTED_LIST = ["1.4.753","1.4.756","1.4.757","1.4.763"]`。根因是磁盘 inspect 缓存里烘着的旧 `versionOk` 没刷新——`describeRoot` 改走 `isBreezellSupported(pd.breezellVersion)` 实时判定，`extension.js` 的 `buildState` 也用 `P.BREEZELL_SUPPORTED_LIST.indexOf(_bv)` 实时算，不再读缓存字段；同时把 `BREEZELL_SUPPORTED_LIST / isBreezellSupported` 导出。修前 763 显示 `(untested, built for …)`，修后三根 763 `breezell=1.4.763 (supported)`、757 `(supported)`、安装基线 1.4.7 `(untested)`。
- **面板只显示有补丁点的项**：`pages/app.js` 的 `chips()` 对单个 `n/a` 返回空串，行渲染处 `if(!_cs)return` 让整组都是 `n/a` 的行整行隐藏——这一版没有的补丁点不再占屏，只显示真正有的注入项。
- **撞车提示增强为「所有插件都扫、点名具体插件」**：`compatOwners()` 从「只扫名字带 breezell/purge 的插件」改为「所有扩展都作为候选，关键插件（breezell/purge/破甲/净化）prio=0 优先扫，files<100」，是否真撞车仍靠严格标记判定（`bzl-offline:hm-gate` / `bzl-offline:gate3` / `BreezellOffline.__hm` / `breezell-purge` / `bzl-offline:`）防误报。实机撞车横幅点名 `cn.breezell.purge v3.14 · 插件 id cn.breezell.purge · 在 console.js 里 · 破甲/净化插件 标记`，并说明叠加影响与「先跑本插件补丁再重启」的稳妥做法。
- **实机验证（1.4.763 + 3.6.11）**：清掉宿主 `ELECTRON_RUN_AS_NODE=1` 后带 `--remote-debugging-port=9222` 重启，面板抬头 `v3.6.11 · Breezell 1.4.763 · 适配 1.4.763 · 全部正常`，补丁状态区无 `n/a` 项，撞车横幅正常点名。
- 三处 bump 3.6.11（`package.json` / `appPatcher.js VERSION` / `extension.vsixmanifest` 的 Identity 与 PackageManifest 各一处）；装机 `local.breezell-offline-3.6.11`（19 文件 769,501 B，extensions.json 21 条 0 null）；产物 `breezell-offline-3.6.11.vsix` 257,336 B / 21 entries / sha256 `91df857082ffc54db87b0f3b17f01696376d2e3a5f3e90a30dfa5d8e84596079`。

## 3.6.10 — 2026-12-17
- **1.4.757 热更新适配**。官方 `current.json` 切到 `1.4.757-86e9406bdf06`（previousVersion 1.4.756，基线仍是 1.4.7，sha256 86e9406bdf0601ea38f2d2098a150bb3dc26b7e07efd96629d2ce40de5ad699f）。3.6.9 CLI 对 757 根跑 `apply`，68 条定义结果与 1.4.753/1.4.756 完全一致：命中 40 条、本版本无锚点自动跳过 26 条（A2/E3/E4/F33/F2–F13/F36/F14/F16/F17/F21–F23/B3c-bridge-psys-merge/F30/D2）、按用户要求硬停用 2 条（H3-prompt-capture、F29-prompt-sniff）。状态：`unlock capsGate=ALLOWED modeLock=OFF signinReq=OFF`、`net queue=6/merge/20s`、`poll2 term=10m presence=10m floor=ALL`、`prompts sys=EDITABLE cfgChannel=ON bridge=v2 nonce=HOOK`、`devtools f12=FORCED`、`product controlUrl=OFF`、`builtin=OK seti=OK`、`compat=SHARED(hm)`、`checksum OK`。
- **F34 周期任务下限在 757 继续生效**：`register(i)` 单点钳制命中，18 个 job 全部 600000ms（`hiddenWindow`/`storage.*`/`memory.*` 保留原值）；`presence.beat` 官方 2.5s → 10 分钟。
- **F18 nonce 注入在 757 原样通过**（3.6.8 的版本无关 tail + 自动迁移），不再硬编码变量名。
- **多版本支持列表扩到三版**：`BREEZELL_SUPPORTED = "1.4.757"`，`BREEZELL_SUPPORTED_LIST = ["1.4.753","1.4.756","1.4.757"]`；三处 bump 3.6.10（`package.json` / `appPatcher.js VERSION` / `extension.vsixmanifest` 的 Identity 与 PackageManifest 各一处 = 两处）。
- **桥内版本再次对齐**：3.6.9 CLI 首次 apply 757 时把桥内 `BreezellOffline.version` 烘成 `"3.6.9"`，改用 3.6.10 CLI 再跑 `apply`（`B4-bridge-version` + 同步 product.json checksum），三根（安装目录 / 757 / 756）全部校验和 OK。
- **实机验证（1.4.757 + 3.6.10）**：用 `set ELECTRON_RUN_AS_NODE=` 的批处理重启 Breezell 并带 `--remote-debugging-port=9222`（注意本机 DSH 宿主环境里有 `ELECTRON_RUN_AS_NODE=1`，不清掉 Breezell 会以 node 模式退出码 9 秒退）；桥 `BreezellOffline.version === "3.6.10"`、`__bzlQReport()={cap:6,cur:0,peak:6,queue:0,merged:0,timeouts:0,busy:0,blocked:0,calls:33}`。控制台通过命令面板「Breezell: Open Chat in Editor」打开聊天（当前空间停留在 Breezell Console 设置页，聊天入口在命令面板），发「recall memory test v3610」→ 收到消息、记忆召回链路执行（页面显示「本轮没有使用记忆」）→ `BreezellOffline.__lastNonce = 7d564ce1-ec26-4ecf-9c61-79d452fa74c7`，无 `ReferenceError` / `Cannot access 'F'`、`window.__errs` 为空；模型回复被「余额不足（请充值或升级套餐）」拦住（所选提供商 mynewapi / agnes-agnes-3.0-flash 余额问题，与补丁无关）。
- 产物 `breezell-offline-3.6.10.vsix` 256,255 B / 21 entries / sha256 `9c6ce71aadadef62fb00437854703984f5deb98682ff117cd051447b292b9884`；装机 `local.breezell-offline-3.6.10`（19 文件 766,201 B，extensions.json 21 条 0 null）。

## 3.6.9 — 2026-12-16
- **1.4.756 热更新适配**。官方 `current.json` 切到 `1.4.756-32d1921b36c0`（workbench 29,836,914 B，基线仍是 1.4.7）。68 条补丁定义原样跑过 756，结果与 1.4.753 一致：命中 40 条（含已打过）、本版本无锚点自动跳过 26 条（A2-send-gate-off、E3-autocheck-min-interval、E4-model-config-throttle、F33-mode-access-off、F2-sched-10s-off、F3-marketplace-5m、F4-model-config-10s、F5-banner-60s、F6-gate30、F7-gate120、F8-ext-autocheck-off、F9-viking-endpoint-off、F10-viking-batch-off、F11-session-poll-10m、F12-terminal-poll-10m、F13-presence-poll-30s、F36-unlock-all、F14-viking-query-guard、F16-mode-override、F17-suppress-14056、F21-titlebar-fallback、F22-stream-firstbyte、F23-stream-text、B3c-bridge-psys-merge、F30-cloud-section-strip、D2-agenthost-gate-off）、按用户要求硬停用 2 条（H3-prompt-capture、F29-prompt-sniff，不注入）；`unlock capsGate=ALLOWED modeLock=OFF signinReq=OFF`、`net queue=6/merge/20s`、`poll2 term=10m presence=10m floor=ALL`、`prompts sys=EDITABLE cfgChannel=ON bridge=v2 nonce=HOOK`、`devtools f12=FORCED`、`builtin=OK seti=OK`、`checksum OK`。
- **F34 周期任务下限在 756 继续生效**：`register(i)` 单点钳制命中（形参仍是 `i`，正则兼容），生命周期 18 个 job id 全部压到 600000ms（`hiddenWindow`、`storage.*`、`memory.*` 保留原值）；756 的 `presence.beat` 从官方 2.5s 变成 10 分钟。
- **F18 nonce 注入在 756 又换了变量顺序，但 3.6.8 的版本无关写法直接通过**：756 是 `L=P==="agent",F=x?.trim()||"NO_AUTHENTICATED_INTERNAL_NONCE",_bzlN=void(...pNonce(F,P,d))...,z=(ze,Me)=>Zbs(E,ze,Me,{modelId:h||"not specified",nonce:F},T)` —— nonce 变量 `F` 在 hook 之前已初始化，mode 由 `P=d==="entanglement"` 反查到，chatMode 用参数 `d`；实机 `BreezellOffline.__lastNonce` 有值（`00479365-5095-46b4-8d2d-e72b83893be3`），没有 `Cannot access 'F'` 之类 TDZ。
- **适配声明改成多版本列表**：`BREEZELL_SUPPORTED = "1.4.756"`，新增 `BREEZELL_SUPPORTED_LIST = ["1.4.753","1.4.756"]` 与 `isBreezellSupported(v)`，CLI 的 `versionOk` 改走这个判定（753/756 都显示 `(supported)`，其它版本显示 `(untested, built for 1.4.753/1.4.756)`）。
- **桥内版本烘焙坑**：756 第一次 apply 是用 3.6.8 的 CLI 跑的，写进 workbench 的 `BreezellOffline` 桥里 `version:"3.6.8"` 是 P.VERSION 在补丁渲染时烘进去的字符串，换装扩展不会改它；要用新版本 CLI 再跑一次 apply（`B4-bridge-version` 会把桥内 version 对齐到 `"3.6.9"` 并同步 `product.json` 校验和），重启后 `BreezellOffline.version === "3.6.9"`。
- 实机验证（1.4.756 + 3.6.9）：重启带 `--remote-debugging-port=9222` → 桥 `version:"3.6.9"`、`__bzlQReport()={cap:6,cur:0,peak:6,queue:0,merged:0,timeouts:0,busy:0,blocked:0,calls:31}`；发「recall memory test v369」→ 面板「注入 1 条记忆（0 常驻，1 相关）」→ `Worked for 1m 51s, 1 search` → 回复「没找到包含 v369 的记忆。」，全程无 ReferenceError / 无 `Cannot access 'F'`。
- 附带观察（1.4.756 自身、非本次改动引入）：控制台有 `TypeError: Failed to resolve module specifier 'ai-tokenizer'` 的 promiseRejection（token 估算模块解析失败，被吞掉不影响对话）、以及缺失工作区文件 ENOENT；不影响补丁功能。
- 产物 `breezell-offline-3.6.9.vsix` 256,248 B / 21 entries / sha256 `9399b53ec27d486445b8924e8009967fdd3494e00ac24c76038ef277d5f62152`；装机 `local.breezell-offline-3.6.9`（19 文件 766,188 B）。

## 3.6.8 — 2026-12-14
- **修掉「获取记忆 / 聊天必炸」的真凶：我们自己的 nonce 注入把 `F` 用在了声明之前**。用户报「获取记忆」弹 `Error ReferenceError / Cannot access 'F' before initialization`，并说很久前真断网也遇到过。CDP 挂在 `Debugger.setPauseOnExceptions=all` 上复现后拿到确切栈：
  `ReferenceError: Cannot access 'F' before initialization at Nws (workbench.desktop.main.js:897:860)`，调用方 `HE._generateChatMessagesSystemMessage` —— 也就是**每次拼系统提示词都必炸**，记忆召回只是最先撞上的一步。
- 根因（`F18-nonce-capture` 的旧 tail）：注入片段落在同一个 `let` 声明表里，写成
  `…,N=w?.trim()||"NO_AUTHENTICATED_INTERNAL_NONCE",_bzlN=void(…pNonce(N,F,l):0),F=(je,Ee)=>xas(…),…`
  —— 753 把「模式名」和「section 生成器」换了位置，`F` 成了**同一条 `let` 里稍后才初始化的箭头函数**，于是在初始化前读它就是 TDZ 抛错；`l` 在 753 是 `directoryStr`（不是 chatMode），参数也错位。752 恰好是 `M=nonce, F=mode, l=chatMode`，所以从来没暴露。
- 修法（版本无关）：tail 不再硬编码 `F,l`，只引用锚点正则捕获到的 nonce 变量（必定已初始化），mode / chatMode 由 `find()` 在注入点往前 700 字符里用 `([A-Za-z_$][\w$]*)=([A-Za-z_$][\w$]*)==="entanglement"` 反查；整段套 `try{…}catch(_e){}`，任何版本里取错变量也只丢面板展示，**绝不再让提示词构建失败**。新 tail：`_bzlN=void(function(){try{var _o=globalThis.BreezellOffline;if(_o&&_o.pNonce)_o.pNonce(<NONCE>,<MODE>,<CHAT>)}catch(_e){}})(),`。
- 加了**旧块自动迁移**：`F18` 的 `find()` 先用 `PM_NONCE_OLD_RE` 匹配那条会炸的旧 tail（连同前导逗号一起吃掉再补回），命中就原地换成新写法；只有找不到旧块时才回退到锚点插入。`doneRe` 只认新写法，所以已在位的旧块不会因为「已打过」被跳过。
- 三根一次修好（`hot-runtime\1.4.753-edb02ed678f1` / `hot-runtime\1.4.752-dc3813f3a03b` / 安装目录 `resources\app`），每次写盘都过 `node --check` 语法预检；写完用 `appPatcher.syncChecksum(root,[])` 同步 `product.json` 里的 workbench sha（三根都回「校验和已最新」）。
- 顺带消失的噪音：注入炸掉后控制台里那串 `SyntaxError: Unexpected token 'C', "Cannot acc"… is not valid JSON`（错误文本被下游当 JSON 解）不再出现。
- 实机验证：重启 Breezell（带 `--remote-debugging-port=9222`）后发「recall memory test」→ **没有任何 ReferenceError**，记忆链路正常返回：`本轮没有使用记忆` → `Codebase Exploring 1 search` → `Breezell Recalling memories` → `Worked for 1m 11s, 4 searches` → 「记忆召回正常。查到与你当前项目直接相关的记录如下：…」；`__bzlQReport()` = `{cap:6,cur:0,peak:6,queue:0,merged:0,timeouts:0,busy:0,blocked:0,calls:35}`、`BreezellOffline.__lastNonce` 已抓到、`onLine:true`。
- 复现手法沉淀（以后「面板报错看不到栈」直接照抄）：`%TEMP%\_cdp_exc.js <消息文本> <秒数>` —— 连 `http://127.0.0.1:9222/json` 里的 page target，`Runtime.enable` + `Debugger.enable` + `Debugger.setPauseOnExceptions{state:"all"}`，再 DOM 定位 `Ask Breezell` 旁的 contenteditable 发 `Input.dispatchMouseEvent` / `Input.insertText` / `Enter`，把每个 `Debugger.paused` 的 `callFrames`（函数名 + url:line:col + 异常描述）落 `%TEMP%\_cdp_exc.txt` 并自动 `Debugger.resume`。配套 `%TEMP%\_cdp_eval.js <表达式> [截图路径]` 读页面文本 / 截图 / 取 `__bzlQReport()`。PowerShell 版 WebSocket 客户端不可靠（`ReceiveAsync` 的 Task 会 fault），用 node + `ws`。
- 版本三处 bump 3.6.8（`package.json` / `appPatcher.js` 的 `VERSION` / `extension.vsixmanifest` 的 `Identity` 与 `PackageManifest`）。
- 产物：breezell-offline-3.6.8.vsix 256,167 B / 21 entries / sha256 `85420feba8e18336102d5a2263d81b14118b4a4dc24d748a90cf800268b80c6d`。

## 3.6.7 — 2026-12-13
- **面板里「重新打补丁」不再是个死按钮：点一下弹命令行窗口，自动 关掉 Breezell → 注入 → 再启动**。1.4.51 起扩展宿主被官方写保护（`a plugin may not reach …`），插件进程自己改不了 `resources\app` 与 hot-runtime，以前只能在面板里显示一行「把这条命令复制到外部终端跑」——现在这行命令由插件替你执行：
  - 生成 `%TEMP%\breezell-offline-inject.cmd`，内容顺序为 `chcp 65001` → `taskkill /IM Breezell.exe /F`（写保护锁在运行中的 Breezell 上，必须先把进程干掉）→ `timeout /t 3` → `set ELECTRON_RUN_AS_NODE=1` + `<Breezell.exe> patchCli.js apply` → **`set ELECTRON_RUN_AS_NODE=` 清掉** → 失败时若 `where node` 成功则用 `node` 兜底再跑一次 → `start "" <Breezell.exe>` → `pause`。
  - 关键坑：`ELECTRON_RUN_AS_NODE=1` 用来让 Breezell.exe 当 node 跑 CLI，但**不清掉它**，后面 `start` 起来的 Breezell 会以 node 模式秒退（看起来就是「注入完打不开」）。所以注入完必须先清变量再启动。
  - 用 `spawn("cmd.exe", ["/c","start","","cmd.exe","/k", <bat>], {detached:true, stdio:"ignore", windowsVerbatimArguments:true})`，`detached` 是必须的——否则 cmd 是被 Breezell 的进程树带着一起死，`taskkill` 一跑自己也跟着没了。
- **所有会写运行时的入口在写保护下统一转外部注入**：面板 `apply`（被拦时）、新增 `applyExt`（永远走外部）、`restore`（被拦时）、面板顶部「重新打补丁」气泡的 `repatch` 分支，以及命令面板的 `breezellOffline.apply` / `offline.apply` / 新增的 `breezellOffline.injectExternal` / `offline.injectExternal`。面板按钮组改成两个：绿色的「重新打补丁（弹出命令行注入）」和灰色的「面板内直接打（有写保护时无效）」，谁都不会点错。
- 写保护黄条文案同步：「点右边绿色的『重新打补丁（弹出命令行注入）』：会弹出一个命令行窗口，自动 关掉 Breezell → 注入 → 再启动」，命令原文仍然一并显示，方便手工复制。
- 版本三处 bump 3.6.7（`package.json` / `appPatcher.js` 的 `VERSION` / `extension.vsixmanifest` 的 `Identity` 与 `PackageManifest`）。注意 manifest 在 `pkg\extension.vsixmanifest`，不在 `pkg\extension\` 里面。
- 实机验证（完整链路）：点按钮 → 日志 `external inject: spawned …inject.cmd` → Breezell 进程被杀 → 3 秒后 CLI 注入完成 → Breezell 自动重启（新 PID）→ `patchCli status` 三根全部 `checksum OK`、`unlock capsGate=ALLOWED modeLock=OFF signinReq=OFF`、`poll2 presence=10m floor=ALL`、`net queue=6/merge/20s`。面板抬头 `v3.6.7 · Breezell 1.4.753 · 适配 1.4.753 · 全部正常`。
- 产物：breezell-offline-3.6.7.vsix 255,457 B / 21 entries / sha256 `afa5deb76159dff130e8871e50faabcfaeb90f049982eee5032d1c54647871ab`。

## 3.6.6 — 2026-12-13
- **1.4.753 的轮询改成单点钳制（最低 10 分钟）**。753 把官方所有定时任务集中到 `breezellPeriodicWorkService.register(job)`，散落的 `setInterval` 全部消失（`2.5e3` 在文件里已经 0 次命中，所以 752 时代那批降频锚点必然失效）。新增补丁 `F34-periodic-floor`：在 `register` 入口把 `everyMs` 统一抬到 `Math.max(everyMs, 6e5)`，只豁免本地管家类任务（`hiddenWindow` / `storage.*` / `memory.*` / `memoryRelease`），throw 前钳制、不动官方语义。覆盖到的联网任务：`presence.beat` 15s、`agentTerminals` 60s、`modelConfig` 10s、`modelConfig.background` 2min、`browser.agentTabs` 60s、`accountPool.autoTest` 60s 等 → 全部 10 分钟。锚点用正则抓形参名（753 是 `i`、752 是 `o`），三根通用。
- **并发闸门 `B6-net-queue`（防请求堆死）**：包一层 `fetch`——①同一 GET 在飞行中只发一次、结果共用（`merged`）；②同时最多 6 个，多出来的排队（`Q.cap=6`）；③每个请求自带 `AbortController`，20 秒没结果判 `bzl-offline:net-timeout` 直接断；④排队超 20 秒判 `bzl-offline:net-busy` 丢弃；⑤离线直接 `bzl-offline:net-offline` 本地短路。导出 `__bzlQReport()` / `__bzlQ` 便于排查。实测：12 个并发请求峰值 6、队列清空；同 URL 两次只打 1 次真请求；断网立即 reject；挂死请求 20.0s 断开。修掉一个自造 bug：队列初值写成 `q:0` 导致 `Q.q.push` 抛错、`queue` 字段还被 JSON 吞掉，已改为 `q:[]`。
- **默认解锁（新增 5 条补丁，全部幂等软锚点）**：
  - `F35-gate-all`：`capabilityService._gate(e)` 短路成 `{allowed:!0,plan:"offline"}` —— 超级记忆 / 自定义服务商 / 云遥测 / Myth 四个能力门一次性放开（Myth 原本就有 `gateMyth` 短路，这条兜住另外三个）。
  - `F36-unlock-all`：`brt({access,known})` 恒 `!1` —— Entanglement / Teams 模式锁消失（753 形态）。
  - `F37/F38-signin-off`：两处 `_requireSignedIn()` 短路 —— 插件权限申请、插件市场浏览/安装不再强制登录。锚点用正则吃错误构造器标识（753 = `Ep/o3`，752 = `kp/o6`）。
  - `F39-mode-access-unlock`：`*.modeAccess?.entanglement ?? {enforced:!1,unlocked:!0,assistCount:0,...}` → 恒 `{enforced:!1,unlocked:!0,source:"offline",assistCount:5,requiredAssists:5}` —— 1.4.7 / 1.4.752 / 1.4.753 三版本同形，模式准入数据源直接就是「已解锁」。
- **面板性能页新增两行**：「请求排队（防卡死）」（6 个并发 / 相同查询合并 / 20 秒断开 / 排太久丢弃）与「请求追踪」（F12 控制台 `BreezellOffline.netReport()` 看被挡网址与解除倒计时、`netReset()` 清零、`__bzlQReport()` 看排队统计）；「官方那些后台请求」文案同步成 `在线状态 10 分钟 …（后台任务统一下限 10 分钟）`。状态报告新增 `unlock` 一行（`capsGate` / `modeLock` / `signinReq`）。
- `F12-terminal-poll-10m` 改为软锚点（753 已无该锚点，报错噪音去掉）。
- 验证（三根全绿，`checksum OK`）：`unlock capsGate=ALLOWED modeLock=OFF signinReq=OFF`、`poll2 term=10m presence=10m floor=ALL`、`net queue=6/merge/20s`；753 与 752 均 `floor=ALL`，安装目录（1.4.7 基线）无该服务故 `presence=30s`。
- 产物：breezell-offline-3.6.6.vsix 253,930 B / 21 entries / sha256 `1a06bb7bd2d1635b75bf3272cf0625209055b614cb2e3001a51cb0b8b04e25f6`。
- README 性能页截图按 3.6.6 重拍（`docs/img/03-panel-offline.png`）。

## 3.6.5 — 2026-12-13
- **适配 Breezell 1.4.753（热更新）**。这一版官方把主进程代码从 `out/main.app.js`（只剩 100 KB 引导壳）挪到了 `out/main.electron.js`（3.6 MB 真身）：补丁器现在两个文件都看，**只对真正含主进程锚点的那份打**（判断依据：文件里有没有 `hasSuperMemory`），所以 1.4.753 的能力解锁、Image Studio、关更新、关热更新自检全部命中。`inspectRoot` / `restoreRoot` / 备份清单也一并带上新文件名。
- **修一个致命转义 bug（我上一版引入的）**：桥里的断网闸门成员 `netGuard` 那条正则 `/^https?:\/\/([^\/]+)/` 在源码里少写了一层反斜杠，编译进目标文件后变成 `/^https?://([^/]+)/`——正则提前在 `//` 处闭合，整份 workbench 语法预检报 `Unexpected token '^'` 而不写盘。因为 1.4.752 的桥早就打过了（走"已打过"分支），这个 bug 一直没暴露；**1.4.753 是全新构建、第一次打桥就撞上**，于是 workbench 什么都没写进去。现已按 `\\/` 双写修好，独立闸门（B5）与桥内闸门（B3）都验过。
- **BREEZELL_SUPPORTED 1.4.752 → 1.4.753**，版本三处 3.6.5。
- 验证（三个运行时根全部 patched、`checksum OK`）：1.4.753 → `main.app caps=PRO studio=PRO updates=OFF hotAuto=OFF`、`workbench caps=PRO gate=SHORT bridge=ON`、`prompts sys=EDITABLE cfgChannel=ON nonce=HOOK`、`devtools f12=FORCED`、`toolbar browserBar=ON`；1.4.752 与安装目录同样全绿。
- 遗留（已知，不影响解锁）：1.4.753 的 workbench 把轮询代码换了一套结构，三个降频锚点（模型配置 10s、终端跟踪 60s、presence 2.5s）不再命中，**保持官方默认值**；断网闸门仍然生效，不会出现断网狂刷。
- 产物：breezell-offline-3.6.5.vsix 250,662 B / 21 entries / sha256 `721acc79294f6a4ffd70883eac19d7127adb70bf64212b627f1463bec78b6e00`。
> ⚠️ **已废弃 / 请勿使用：3.5.0（commit `952ad91`）**
> 该版本把控制台改成了 Breezell 独立插件窗口（window 插件），用户反馈体验有问题，已全部撤回。
> 其 release 产物 `breezell-offline-3.5.0.vsix` 已从本地两处与仓库中**彻底删除**（仓库 `release/` 目录当前仅保留 3.5.1）。
> Git 提交历史保留作追溯记录，但 3.5.0 的代码与功能均已废弃，**当前有效版本见下方最新条目（3.6.5）**。

## 3.6.4 — 2026-12-12
- **README 补截图（用户要求）**：原来 README 只有文字，一张图都没有。现在新增 `docs/img/`（5 张，全部是本机实际运行面板的截图，不是示意图）和 §0「截图导览」，覆盖：①入口——Box 顶部空间切换器里的「离线补丁控制台」；②总览页——写保护提示、**撞车插件点名**、补丁状态芯片；③性能页——断网重试保护 + 官方后台请求频率 + 「必须联网才能用的：没有了」；④会话标识页——nonce 的白话解释；⑤模式列表——6 个模式的角色定义与模式说明可逐个改（另含 Teams / DarkSelene / Myth，共 8 个内置模式）。
- **修折叠块箭头乱码**：`style.css` 与 `extension.js` 里 `summary:before{content:"\\u25B8"}` 多转义了一层，界面上直接显示成字面量 `\u25B8` / `\u25BE`。改成真实字符 ▸ / ▾。
- **修 `engines.vscode` 不兼容告警**：从 `^1.100.0` 改为 `^1.4.0`。原来这个字段会让 Breezell 判定扩展与 1.4.752 不兼容，进而在启动时弹「不兼容」并掉进**扩展安全模式**（第三方扩展全部停用，面板打不开）。若已经掉进去，用命令面板执行 `Breezell: Exit Extension Safe Mode` 退出。
- 验证：装机 `local.breezell-offline-3.6.4`（19 文件 748,076 B）；运行时桥版本串已刷成 `3.6.4`，`bzl-offline:net-guard-standalone` 仍在（幂等，未重复注入）；日志确认 `ui.spaces surface listener registered` + `watchdog started interval=180s`。
- 产物：breezell-offline-3.6.4.vsix 250,296 B / 21 entries / sha256 `e0812545306b179e30b2f0e9b15f141b086e70ec7f159a351ce1131c440b19c3`。
- 经验（与代码无关，写下来省下次踩坑）：本机 pwsh 环境里带有 `ELECTRON_RUN_AS_NODE=1`，直接 `Start-Process Breezell.exe` 会以 Node 模式秒退（退出码 0、无窗口、日志不动）；启动前必须 `Remove-Item Env:ELECTRON_RUN_AS_NODE`。

## 3.6.3 — 2026-12-12
- **断网不会再狂刷请求**：往界面主文件里加了一层「请求闸门」（`netGuard`）。它给每个网址记失败次数，连续失败就按 5 秒 → 10 秒 → 20 秒 … 指数往后退，最长退到 10 分钟；**退避窗口内一个请求都不发，直接本地短路**。离线（`navigator.onLine === false`）时同样直接短路。另附 `net()` / `netReport()` / `netReset()` 三个查询与重置接口，方便查是哪个域名在拖。
- **后台轮询进一步降频**：插件自己的三个通道定时器从 `pRefresh 30s / pOps 4s / pPush 60s` 降到 `60s / 8s / 5min`（都是本地 IPC，不是网络请求）；官方那批请求沿用 F3–F13 的降频（公告 / 模型配置 / 登录票据 10 分钟、在线状态 30 秒、应用市场 6 小时、插件自检与热更新已关）。
- **撞车插件点名**：原来只提示「和其他插件：撞车了」并列出被改的目录，现在会**列出到底是哪个插件**——扩展名 + 版本 + 插件 id + 在哪个文件里留了哪种标记（`hm-gate` / `gate3` / `__hm` / 破甲净化插件 / 同系补丁）。扫描范围：除自身外所有 id 或名称含 `breezell`、`purge|破甲|净化` 的已装扩展，每个扩展读根目录最多 6 个 `.js`，并再查 `src` / `dist` / `out` / `lib` / `build` 五个子目录各最多 6 个 `.js`（单文件 < 4 MB，总数上限 40），结果缓存 60 秒。实测本机命中的是 `cniu6.breezell-purge`（文件在 `dist/` 下，早期只扫根目录会漏，已补）。
- **闸门独立注入（B5）**：早期版本只在桥（BRIDGE）主体里带闸门，而「桥已存在」会被判为已打过、不会重写，导致老安装补不上。现在新增独立补丁条目 `B5-net-guard`，自带标记 `bzl-offline:net-guard-standalone`，就地插在桥前面，**已打过桥的旧安装也能补上**，且重复执行幂等（`g.__bzlNetGuard` 只包一次）。实测：装机目录 `resources\app\out\vs\workbench\workbench.desktop.main.js` 与两个热更新运行时 `1.4.752-dc3813f3a03b` / `1.4.743-2001fec39f19` 均写入成功，语法预检 OK。
- **离线可用性写进面板**：性能页新增三行说明——「断网重试保护：已开启」「官方那些后台请求：各自间隔」「必须联网才能用的：没有了（模型目录 / 倍率 / 会话本地内置；公告、云同步、价格刷新离线时直接跳过）」。
- 验证：harness **69/69 PASS**（新增：`netGuard` 系列存在、启动即装闸门、退避上限与指数、三个定时器新值、`compatOwners`、`owners` 字段、扫描排除自身、认三种标记、撞车点名与离线说明文案、版本 3.6.3 三处一致、CHANGELOG/README 版本）。

## 3.6.2 — 2026-12-12
- **纯文案改造（说人话），不新增页面、不新增入口、不改功能**：按用户要求，面板里所有解释文字、功能说明、注入点说明全部改成正常人能看懂的中文，代码代号不再出现在正文里。依旧是"全装在一个 Box 空间页"的形态。
- **补丁状态全部翻成中文**：原来直接糊在界面上的 31 个技术标记（`caps=PRO` / `f12=FORCED` / `gate=SHORT` / `nonce=HOOK` / `compat=SHARED(hm)` 之类）现在渲染成「中文名：中文说法」，正常绿/异常红，鼠标悬停还能看原文；`n/a` 显示成「这一版没有这个补丁点」。组名（mainApp / workbench / poll / viking / prompts / devtools / agentHost …）也一并翻成中文（主程序 / 界面主文件 / 发请求前拦一道 / 心跳秒数 / 提示词拼装 / 开发者工具 / 后台代理进程 …），判断绿红的表也同步改成认新值。
- **提示词注入点说明改写**：标题从术语堆改成「你写的东西是怎么进去的」，四句话讲清主提示词 / 追加内容 / 模式说明 / 工具清单各改哪块、有什么效果；代码代号（F15 / pSys / pExtra / pModeOf / Se / pTools）全部收进折叠的"技术细节（给排查用，看不懂可以跳过）"。
- **其余页面同步口语化**：会话标识页（这串值怎么来的 / 用在哪 / 为什么能看不能发）、性能页（4 个后台任务的真实作用 + 内存占用改成"一共 X MB，其中脚本自己用的 Y MB"）、官方开关页（"官方开关一共 / 你接管了几项"）、标题栏按钮自检（按钮补丁（主位置）/（备用位置）、Breezell 的布局控件、布局控件的摆法）、写保护提示、插件撞车提示、以及各类 toast 文案。
- 顺手删掉 3.6.1 漏删的「移到面板区」按钮；修正标题栏自检里"插件版本"一行的判断（原来恒判红）。
- 验证：harness **51/51 PASS**（版本三处 / 单空间单 frame 页 / 无 views、无状态栏、无 webview 残留 / 词典与人话文案断言 / 三份 JS 语法 / 体积）；装机 `local.breezell-offline-3.6.2`（19 文件 741,387 B）。
- 产物：breezell-offline-3.6.2.vsix 247,967 B / 21 entries / sha256 `bda45509981c5db99ba09ea4b5c9b4e2cb2eab860d2522cda6b70d65e7c07527`。

## 3.6.1 — 2026-12-12
- **按用户要求把"完整面板"彻底迁进自己写的 Box 空间 frame，不再依赖官方原生 blocks 内容**：Box 空间 `offline` 只保留 1 个页面 `{id:"console",frame:{entry:"pages/console.html"}}`，就是完整自写控制台（10 页签：概览/浏览器/提示词/配置/模型/官方开关/会话/性能/设置/日志）；删掉原 overview 原生 blocks 页。打开插件即默认进入这个自写 frame。
- **清除所有散落入海口**：`package.json` 删 `contributes.viewsContainers` / `contributes.views`（侧栏）、`activationEvents` 去掉 `onView:breezellOffline.view`、`commands` 删 `breezellOffline.openPanelArea`（Ctrl+J 面板区）；`extension.js` 删 `openPanel()`（VS Code 页签 webview）/ `registerViewProvider()`（Ctrl+J）/ `createStatusBarItem`（下方状态栏入口）/ 面板里的"移到面板区"按钮，删 `panel`/`viewHost` 变量与全部 `panel.webview.postMessage`，统一走 `spacePost()` 广播到 Box surface。**Box 空间是唯一入口。**
- `pages/app.js` 补官方 surface 就绪握手：收到 `breezell.surface.context` 后回 `{__breezellSurfaceReady:true}`（只报 ready、不报 height，space 页面高度由内容区撑满，避免设 0 变空白）。
- 验证：harness 34/34 PASS（含单 frame 页 / 无原生 blocks / 无 views / 无状态栏 / 无 webview 残留 / app.js surface 握手 / 版本三处一致）；装机 `local.breezell-offline-3.6.1`（19 文件 733,336 B）。
- 产物：breezell-offline-3.6.1.vsix 244,743 B / 21 entries / sha256 `7ee5441ed993f8ed95eec134de9a7f80ab4fd5be3d8164d2e034e15c69b380b8`。

## 3.6.0 — 2026-12-12
- **改成 Breezell 原生插件（Box 空间内显示），彻底不再跳 VS Code 编辑器页**。勘明官方机制：`contributes.breezell.launcher.command` 点击后必然 `setBoxModeActive(!1)` 退出 Box 去编辑器（这正是用户此前抱怨的"点开到 VS Code 页"根因，也是 purge 插件的行为）；真正在 Box 内显示的是 `contributes.breezell.ui.spaces`（需 Breezell > 1.4.691、`ui.contribute` 权限）。
- `package.json`：version 3.6.0，`extensionKind:["ui","workspace"]`，新增根级 `breezell:{apiVersion:1,permissions:["ui.contribute"],source:"open",breezellVersions:[">=1.4.692"]}`；`contributes.breezell.ui.spaces=[{id:"offline",title:"离线补丁控制台",pages:[overview 原生 blocks, console frame}]}`；**去掉 launcher**（空间自动出现在 Box 侧栏切换器）；命令 20→23（新增 `offline.console` / `offline.apply` / `offline.status`）。标题不能含 "Breezell" 字样（官方拒绝插件占用其品牌名），故命名为"离线补丁控制台"。
- `extension.js`：新增 `spaceHosts` / `spacePost()` / `setBreezellSpaceState()` / `registerBreezellSpaces()`（`vscode.breezell.ui.onDidOpenSurface` 过滤 `^space:offline/`，包装双向消息与关闭回调）；所有 push* 双发到 Box surface；`offline.console` 命令若检测到 `breezell.ui` 可用就只提示"请在 Box 空间切换器选择离线补丁控制台"并 return，**绝不再 openPanel**。旧 webview 宿主保留作兼容。
- 新增 `pages/{console.html,app.js,style.css}`：从 3.5.0 window 资源复用，frame 内用 `acquireVsCodeApi()` 双向通信；frame CSP 官方已含 `'unsafe-inline'`，内联 onclick 可跑，无需改宿主 CSP。
- 验证：harness 28/28 PASS；装机 local.breezell-offline-3.6.0（19 文件 739,125 B）；真机启动后日志 `Breezell ui.spaces surface listener registered` + 多次 `space surface closed: space:offline/console`；截图确认"离线补丁控制台"出现在 Box 空间切换器列表中 —— **不碰 VS Code 编辑器页**。
- 产物：breezell-offline-3.6.0.vsix 245,766 B / 21 entries / sha256 `605280420113647cb8652f0779e79aa330bc0a6577c660f31d52418132141744`。

## 3.5.3 — 2026-12-12
- 官方热更新 **1.4.752**（sha256 `dc3813f3a03be089b9a545f495d02e77608ac5a0d9a1c5ab324ecd259675aaed`，38,805,874 B，base 1.4.7）自动跟进到位；`BREEZELL_SUPPORTED = "1.4.752"`；补丁定义 50 条。
- **默认解锁全部 8 个内置模式**（Chat / Agent / Plan / Analyze / Entanglement / Teams / DarkSelene / Myth）。勘明 1.4.752 的下拉数据源 `t7l` 本就含全 8 模式，真正锁点只有两处 gate：新增 `F32-myth-gate-off`（gateMyth 恒 allowed）、`F33-mode-access-off`（Gnt 恒 unlocked，6 个调用点语义一致）；`A5-myth-cap-main` / `D4-myth-cap-host` 把主进程与 agentHost 能力视图 `hasMyth` 写成 true；B2 短路对象补 `hasMyth:!0` 并加 `PM_B2_V3_LEGACY_RE` 就地升级旧版短路（避免 install 1.4.7 / 1.4.743 根因 doneRe 升级而报锚点丢失）。
- 三根真机 apply 全绿、0 ERROR：install(1.4.7) / 1.4.752 current / 1.4.743；current 根 marker 实测 myth=1 / modeacc=1 / hasMyth:!0=2 / hm main=1 / hm host=1；`checksum OK`。
- 产物：breezell-offline-3.5.3.vsix 208,810 B / 18 entries / sha256 `6c4e6d3e4ef94cf103f12cf54ccd57bc762442388e269b46348cb7932cd3e8c0`；装机 local.breezell-offline-3.5.3（16 文件 626,512 B，旧 3.5.2 已删）。

## 3.5.2 — 2026-12-11
- 官方热更新 **1.4.743**（sha256 `2001fec39f19cb01d2415bd7b872c914180b3f12d4b3471de9b9abff80f83e15`，38,805,874 B，base 1.4.7）自动跟进到位；`BREEZELL_SUPPORTED = "1.4.743"`。
- 三处结构变化：①capability 对象新增 `hasMyth:!1` → 三个 caps 正则放宽 + `capsProOf()` 写 `hasMyth:!0`；②缓存 token 视图变量由 `\w` 变 `# CHANGELOG

## 3.6.6 — 2026-12-13
- **1.4.753 的轮询改成单点钳制（最低 10 分钟）**。753 把官方所有定时任务集中到 `breezellPeriodicWorkService.register(job)`，散落的 `setInterval` 全部消失（`2.5e3` 在文件里已经 0 次命中，所以 752 时代那批降频锚点必然失效）。新增补丁 `F34-periodic-floor`：在 `register` 入口把 `everyMs` 统一抬到 `Math.max(everyMs, 6e5)`，只豁免本地管家类任务（`hiddenWindow` / `storage.*` / `memory.*` / `memoryRelease`），throw 前钳制、不动官方语义。覆盖到的联网任务：`presence.beat` 15s、`agentTerminals` 60s、`modelConfig` 10s、`modelConfig.background` 2min、`browser.agentTabs` 60s、`accountPool.autoTest` 60s 等 → 全部 10 分钟。锚点用正则抓形参名（753 是 `i`、752 是 `o`），三根通用。
- **并发闸门 `B6-net-queue`（防请求堆死）**：包一层 `fetch`——①同一 GET 在飞行中只发一次、结果共用（`merged`）；②同时最多 6 个，多出来的排队（`Q.cap=6`）；③每个请求自带 `AbortController`，20 秒没结果判 `bzl-offline:net-timeout` 直接断；④排队超 20 秒判 `bzl-offline:net-busy` 丢弃；⑤离线直接 `bzl-offline:net-offline` 本地短路。导出 `__bzlQReport()` / `__bzlQ` 便于排查。实测：12 个并发请求峰值 6、队列清空；同 URL 两次只打 1 次真请求；断网立即 reject；挂死请求 20.0s 断开。修掉一个自造 bug：队列初值写成 `q:0` 导致 `Q.q.push` 抛错、`queue` 字段还被 JSON 吞掉，已改为 `q:[]`。
- **默认解锁（新增 5 条补丁，全部幂等软锚点）**：
  - `F35-gate-all`：`capabilityService._gate(e)` 短路成 `{allowed:!0,plan:"offline"}` —— 超级记忆 / 自定义服务商 / 云遥测 / Myth 四个能力门一次性放开（Myth 原本就有 `gateMyth` 短路，这条兜住另外三个）。
  - `F36-unlock-all`：`brt({access,known})` 恒 `!1` —— Entanglement / Teams 模式锁消失（753 形态）。
  - `F37/F38-signin-off`：两处 `_requireSignedIn()` 短路 —— 插件权限申请、插件市场浏览/安装不再强制登录。锚点用正则吃错误构造器标识（753 = `Ep/o3`，752 = `kp/o6`）。
  - `F39-mode-access-unlock`：`*.modeAccess?.entanglement ?? {enforced:!1,unlocked:!0,assistCount:0,...}` → 恒 `{enforced:!1,unlocked:!0,source:"offline",assistCount:5,requiredAssists:5}` —— 1.4.7 / 1.4.752 / 1.4.753 三版本同形，模式准入数据源直接就是「已解锁」。
- **面板性能页新增两行**：「请求排队（防卡死）」（6 个并发 / 相同查询合并 / 20 秒断开 / 排太久丢弃）与「请求追踪」（F12 控制台 `BreezellOffline.netReport()` 看被挡网址与解除倒计时、`netReset()` 清零、`__bzlQReport()` 看排队统计）；「官方那些后台请求」文案同步成 `在线状态 10 分钟 …（后台任务统一下限 10 分钟）`。状态报告新增 `unlock` 一行（`capsGate` / `modeLock` / `signinReq`）。
- `F12-terminal-poll-10m` 改为软锚点（753 已无该锚点，报错噪音去掉）。
- 验证（三根全绿，`checksum OK`）：`unlock capsGate=ALLOWED modeLock=OFF signinReq=OFF`、`poll2 term=10m presence=10m floor=ALL`、`net queue=6/merge/20s`；753 与 752 均 `floor=ALL`，安装目录（1.4.7 基线）无该服务故 `presence=30s`。
- 产物：breezell-offline-3.6.6.vsix 253,930 B / 21 entries / sha256 `1a06bb7bd2d1635b75bf3272cf0625209055b614cb2e3001a51cb0b8b04e25f6`。
- README 性能页截图按 3.6.6 重拍（`docs/img/03-panel-offline.png`）。

> ⚠️ **已废弃 / 请勿使用：3.5.0（commit `952ad91`）**
> 该版本把控制台改成了 Breezell 独立插件窗口（window 插件），用户反馈体验有问题，已全部撤回。
> 其 release 产物 `breezell-offline-3.5.0.vsix` 已从本地两处与仓库中**彻底删除**（仓库 `release/` 目录当前仅保留 3.5.1）。
> Git 提交历史保留作追溯记录，但 3.5.0 的代码与功能均已废弃，**当前有效版本见下方最新条目（3.5.2）**。

 开头（`function yC(){return vc?ZF(vc.raw):null}`）→ A3/D3 正则放宽为 `[A-Za-z_$][\w$]*`；③官方重构后台轮询（多窗口共用一份），`F6-gate30`/`F7-gate120`/`F13-presence-poll-30s` 锚点消失 → 加入 `OBSOLETE_IDS`。
- 干净副本验证：27 patched / 23 skipped / 4 already / 2 disabled，**0 notfound、0 error**；双根（install 1.4.7 + 1.4.743 current）apply 后全绿：`caps=PRO gate=SHORT bridge=ON` / `sys=EDITABLE nonce=HOOK` / `f12=FORCED` / `browserBar=ON` / `builtin=OK seti=OK` / `compat=clean`(current) / `breezell=1.4.743 (supported)` / `checksum OK`。
- 产物：breezell-offline-3.5.2.vsix 207,865 B / 18 entries / sha256 `8030038c147c0cab5f0524bfd5d7b2aa63c7af915e7dd725385e31a6ca945528`；装机 local.breezell-offline-3.5.2（16 文件 623,293 B，旧 3.5.1 已删）。

## 3.5.1 — 2026-12-07
- **撤回 3.5.0 的 Breezell 独立插件窗口改造**：用户反馈独立窗口体验不好，要求改回 VS Code 页面内打开。3.5.1 已回退到 3.4.21 的 VS Code webview 控制台（`contributes.views.breezellOffline` + `openPanel` / `openPanelArea`），移除 `window/` 与 `ui/` 独立资源目录、`contributes.breezell.windows/launcher` 声明与 `H4-plugin-window-csp` 补丁。
- 补丁定义回到 44 条；`appPatcher.js` / `extension.js` / `package.json` / `extension.vsixmanifest` 均从 f770d4d 恢复并升级版本号到 3.5.1（SUPPORTED 保持 1.4.7）。
- apply 后 install 根三色全绿：`f12=FORCED browserBar=ON nonce=HOOK builtin=OK seti=OK compat=SHARED(hm) breezell=1.4.7 (supported) checksum OK`。
- 产物：breezell-offline-3.5.1.vsix 207,736 B / 18 entries / sha256 c382b2dcbdb894f3f9ee5e996fb0c9b299cbfbbb37d1a8653d3b28bd532986cb；装机 local.breezell-offline-3.5.1（16 文件 622,906 B，旧 3.5.0 已删）。
## 3.4.20 — 2026-12-02
- **停用提示词抓包（F29-prompt-sniff / H3-prompt-capture）**：用户反馈网络检查失败时误以为是插件抓包拦截。已新增 `DISABLED_IDS` 硬禁用集合——`applyAll()` 最前面判定，命中即 `status:"disabled"`，**即使锚点仍在也不再注入**（`OBSOLETE_IDS` 只管"锚点找不到软跳过"，对已存在的锚点无效，所以改用硬开关）。
- `restore` + `apply` 后三根运行文件实测：`__bzl=1;globalThis.fetch=` 包装 0 处、`case"pushPrompt"` 0 处；其余补丁（nonce / tail / f12 / browserbar / builtin）保持不变，三根全绿、checksum OK。
- 说明：抓包包装本身只是把含 `BREEZELL_CACHE_BOUNDARY` 的请求体**复制**一份到 `breezell-offline-lastreq.json` 后原样放行，不拦不改；但既然引起误解，按用户要求彻底移除。`net::ERR_CONNECTION_CLOSED` 来自官方热更新检查的 HTTPS（直连与 7890 代理当时都 TLS 握手失败），与本插件无关。
## 3.4.19 — 2026-12-02
- 官方热更新 **1.4.6991**（`afa00baefa74`，36,524,835 B）自动跟进到位；`BREEZELL_SUPPORTED = "1.4.6991"`。
- **零锚点变化**：1.4.698 那套容错正则（B3/B2 形参 o→i）在 1.4.6991 上继续命中（第三形参仍是 i）；干净副本 35 patched / 17 skipped / 4 already，0 notfound / 0 error。
- 官方这次自带三个 junction（extensions/node_modules/resources），`ensureRuntimeLinks()` 检测到已存在直接跳过；out 484 文件。
- 1.4.6991 首次启动时 `current.json` 的 `bootAttempts=1`（有一次失败重试），本轮补丁与验证后已归零为 0。
## 3.4.18 — 2026-11-30
- 官方热更新 **1.4.698**（`01e7ba96f373`，36,309,354 B）自动跟进到位；`BREEZELL_SUPPORTED = "1.4.698"`。
- 结构变化：capabilityService 构造器第三形参 `o → i`（`this.logService=o → =i`），`getCapabilities()` 的 `_fetchCaps(e,t,o)` tail 变量也跟着变。把 B2/B3 的硬编码锚点改为**回溯引用正则**（`PM_B3_V3_RE` / `PM_B2_V3_TAIL_RE`），同一份代码同时兼容 1.4.691（o）与 1.4.698（i）。
- 干净副本验证：35 patched / 17 skipped / 4 already，**0 notfound、0 error**，describe 全绿；真机三根 apply 后 B4 bridge 对齐 4 次，1.4.698 bridge 版本 3.4.18。
- `ensureRuntimeLinks()` 再次自动补建 1.4.698 缺失的三个 junction。
## 3.4.17 — 2026-11-26
- 官方热更新 **1.4.691**（`9767c4141a05`，35,985,034 B）自动跟进到位；`BREEZELL_SUPPORTED = "1.4.691"`。
- 结构与 1.4.67 一致（476 文件、缺三个 junction），`ensureRuntimeLinks()` 自动补链；28 条命中 / 16 条软跳过 / 0 报错，三根全绿。
- 此前的**备份版本指纹 + 拒绝跨版本还原**（3.4.16）在本版继续生效，install 根备份 commit 与当前安装一致。
## 3.4.16 — 2026-11-24
- 修复一个真实事故：安装根（Programs\Breezell\resources\app）的 `.breezell-offline-backup` 是 1.4.5 时期留下的，今天误执行 Restore 时把 **1.4.5 的 main.app.js / workbench / product.json 写回了 1.4.6 安装根**，导致安装根版本号显示 1.4.5。已用 1.4.6 安装包覆盖重装并把备份重建为 1.4.6 版本。
- 新增**备份版本指纹**：`backup()` 在新建备份时写 `.breezell-offline-backup/meta.json`（`breezellVersion` / `breezellBaseVersion` / `commit` / 时间）；`restoreRoot()` 先比对备份与当前根 product.json 的 commit，不一致就直接拒绝还原并说明原因（`report.refused`）。跨版本 Restore 从此不会再把旧文件写回新安装。
- `productStamp()` 一并导出，便于外部检查与排障。
## 3.4.15 — 2026-11-24
- 官方热更新 **1.4.67**（`eedd2759e60c`，35,972,586 B）自动跟进到位；`BREEZELL_SUPPORTED = "1.4.67"`。
- 该版无锚点变化：28 条命中、16 条按预期软跳过，三根（安装版 1.4.6 / 1.4.67 current / 1.4.66）全绿。
- `ensureRuntimeLinks()` 在 1.4.67 上首次自动生效：解包目录只有 `out` 时自动补建三个 junction（此前需人工 `mklink /J`）。
## 3.4.14 — 2026-11-24
- 官方热更新 **1.4.66**（`301a6063c144`，35,972,656 B）自动跟进到位；`BREEZELL_SUPPORTED = "1.4.66"`。
- 该版无锚点变化：28 条命中、16 条按预期软跳过，三根（安装版 1.4.6 / 1.4.66 current / 1.4.64）全绿。
- 新增 `ensureRuntimeLinks()`：`patchRoot` 开跑前检查热运行时缺不缺 `extensions` / `node_modules` / `resources` 三个 junction，缺则自动补建。1.4.54 / 1.4.55 / 1.4.66 都出现过"只有 out 就写 .ready"的半装目录，以前靠人工 `mklink /J`，现在自动。

## 3.4.13 — 2026-11-21
- 官方热更新 **1.4.64**（`1441667b08fc`，35,923,246 B）自动跟进到位；`BREEZELL_SUPPORTED = "1.4.64"`。
- 该版无锚点变化：44 条定义中 28 条命中、16 条按预期软跳过；三根（安装版 1.4.6 / 1.4.64 current / 1.4.63）全绿。
- 1.4.64 只改 Agents 页、Git 面板、分析模式与设置页字体，未触碰我们注入的装配点。

## 3.4.12 — 2026-11-21
- 适配 **Breezell 1.4.6（安装版）+ 1.4.63（热运行时）**；`BREEZELL_SUPPORTED = "1.4.63"`。
- `A3-token-view-pro`、`F4-model-config-10s` 转入 `OBSOLETE_IDS`（1.4.63 已删除对应实现）。
- `compat` 标签统一为 `SHARED(hm)`（purge 新版标记为 `hm-live`）。
- 图标主题缓存改为解析安装根（junction 共享），换热运行时不再需要清 `iconThemeData`。
- `guardCurrent` 命中官方写保护时不再刷 `EACCES` 错误，改为置位 `PATCH_GUARD`。

## 3.4.11 — 2026-11-15
- 新增**固定支持版本号**：`BREEZELL_SUPPORTED`，每个根输出 `breezell=1.4.59 (supported)` / `(untested, built for …)`；面板头部角标「适配 x.y.z」，取**正在运行的根**。

## 3.4.10 — 2026-11-15
- 适配 1.4.59：`A3` 锚点消失（官方改为由 caps 派生 pro）→ 软跳过。

## 3.4.9 — 2026-11-11
- `F15` 的 `doneRe` 兼容 `bzl-purge` 的 `hm-gate` 包装，消除 `sys=fixed` 误报。

## 3.4.8 — 2026-11-11
- 新增 `compat` 检测：识别提示词装配点是否被其它插件（`hm-gate` / `__hm`）共用；仅当**当前运行根**被共用时显示黄色横幅。

## 3.4.6 / 3.4.5 — 2026-11-07
- 适配 1.4.51 的**程序目录写保护**：`PATCH_GUARD`、`guardTrip`、`runPatch` 检查 `errors` 数组、顶部黄条给出外部 CLI 命令；固化 `tools\patch-all.cmd` / `patch-then-launch.cmd` / `install-hot.js`。

## 3.4.4 — 2026-10-28
- Seti 图标映射补全（93 条：`txt/log/db/sh/ps1/exe/so/ini/lock/sum/…`、`Dockerfile`、`go.mod`、`.gitignore`），接入 `patchRoot` 成为 `augmentTheme()`。

## 3.4.3 — 2026-10-25
- 本地记忆的「模型来源」三档：`endpoint`（自有端点，默认）/ `provider`（Breezell 已配的）/ `none`（纯规则）；新增端点探测 `memTestEndpoint()`。
- 修 `readCfg()` 白名单丢字段导致面板切换不持久。

## 3.4.0 — 2026-10-23
- 本地记忆改为官方范式的 **L0/L1/L2 结构化蒸馏**（`title ≤60`、`l1 ≤400`、`l2 ≤3000`），支持 AI 重蒸馏。

## 3.3.1 — 2026-10-20
- 修 provider 上报：capability 通道第三形参是 `n` 而非 `s`；`settingsOfProvider` 字段名 `modelName` 映射。

## 3.3.0 — 2026-10-19
- 面板卡死三连修：`DEFAULT_CFG.memory` 丢失 → `buildState` 抛错；内联脚本转义；`buildState` 重复 `memory` 键。

## 3.2.0 — 2026-10-18
- 记忆「来源三档」`official-first / custom / off`；官方配额耗尽才注入本地记忆。

## 3.1.0 — 2026-10-18
- **本地超级记忆**：`memory.js`，本机存储 + 召回打分 + 中段槽位注入。

## 3.0.10 — 2026-10-17
- 分段替换 `pSection`（服务端提示词在 `delivery:"server"` 时只下发引用）；实测后默认关闭。

## 3.0.7 — 2026-10-15
- 大段粘贴不再被转存：`_LARGE_PASTE_SPILL_MIN_CHARS 32e3 → 2e6`、`LLM_HEAD 2e3 → 2e5`、`LLM_TAIL 1e3 → 1e5`。

## 3.0.5 / 3.0.6 — 2026-10-13
- 注入改为**纯叠加**：`pSys` 追加、`pModeOf` 字段追加；新增中段槽位 `pMid` / `F25`。

## 3.0.3 — 2026-10-11
- 修 1.4.4 白屏：codicon 模块变量 `ce → se`，F20 注入的 `icon:ce.globe` 在模块求值时抛 `ReferenceError`（`node --check` 查不出）。改为 `codiconVarOf()` 反查。

## 3.0.0 — 2026-10-09
- 适配 1.4.4（bundle 全量换名）。移除全部热更新相关命令/配置（1.4.4 起官方已删除热更新）。

## 2.8.x — 2026-10-05
- 内建扩展自检 `builtin=OK seti=OK`；`removeDirSafe` 删除保险丝；解包完整性闸门（5 个必需文件）。
- 1.4.37 锚点重写：能力对象新增 `hasCloudTelemetry`、门控变量 `G → J`、构造器形参 4 → 5、14056 改 `warn`。

## 2.7.0 — 2026-09-28
- `F21` 标题栏兜底挂载（`layoutControl.enabled=false` 时地球按钮回落到 `TitleBar` 主菜单）；面板「标题栏按钮自检」六层判定。

## 2.6.0 — 2026-09-24
- 「配置档案」→「配置管理」：一份配置覆盖 prompts / flags / browser / settings；整包 bundle 导入导出。

## 2.5.0 — 2026-09-20
- 修「保存新档案」无效：`#dlgOk` 无 `onclick`（harness 直调回调掩盖了它）；内置浏览器首页可设（默认 `cn.bing.com`）。

## 2.4.0 — 2026-09-15
- 面板改 9 页签 + 自绘弹窗（webview sandbox 不给 `allow-modals`，`prompt/alert/confirm` 全被拦）。

## 2.3.0 — 2026-09-10
- `F20` 标题栏「浏览器工作台」按钮 + 浏览器面板 + 多配置档案。

## 2.2.0 — 2026-09-05
- `F19`/`H2` DevTools(F12) 解锁（门禁 `editor-client-config.enableDevTools=false`）。

## 2.1.0 — 2026-09-01
- `F18` 会话 nonce 抓取与展示（`internalNoticeNonce` → `nonce="${T}"`）。

## 2.0.0 — 2026-08-28
- 静态补丁引擎重构：锚点 + 幂等 + 语法预检 + 备份 + 补丁戳；在线模型/倍率面板。
## 3.4.21 (2026-12-07) — 适配 Breezell 1.4.7

- 安装版 1.4.7（commit 52767bab，package 1.150.0），官方已清空 hot-runtime，无热更新。
- 新锚点：F20 titlebar 布局组 2_pane_toggles → navigation（PM_TB_RE4）；codicon 模块变量 ce→se→ae（codiconVarOf 自动反查）。
- 官方删除「发送前订阅门」：A2-send-gate-off / D2-agenthost-gate-off 转 obsolete，状态显示 n/a。
- 清理旧热更新 zip 65 MB（1.4.37 + 1.4.52）；hot-cache / hot-runtime 现为空。
- 真机全绿：31 patched / 19 skipped / 4 already / 2 disabled，0 error；breezell=1.4.7 (supported)、browserBar=ON、checksum=OK。
- 产物：breezell-offline-3.4.21.vsix 207,337 B / sha256 7e3eb80c796d7b4f01aca27c3800708c4ab9591dc44c0a07b1dfba1a4d104000。
