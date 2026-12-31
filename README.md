# Breezell Offline Patch（Breezell 离线补丁）

面向 Breezell 编辑器（基于 VS Code / Electron 分支）的**本地补丁与工作台扩展**。它不做"改一版就废"的偏移量硬编码，而是用**锚点 + 形状容错正则**在多个运行时根上打补丁，官方换版本时只需要重新对锚点。

> 当前适配：**Breezell 1.4.781（热更新，VS Code 1.151.1；安装基线 1.4.7 同为实测支持；同代兼容区间 1.4.753–1.4.799；超出区间的未来新版支持锚点自适应 + `doctor` 体检判定）**
> 扩展版本：**3.6.24** ｜ 补丁定义：**69 条**（主进程 13 · 界面 51 · product 1 · agentHost 4） ｜ 默认解锁全部 8 个内置模式：Chat / Agent / Plan / Analyze / Entanglement / Teams / DarkSelene / Myth
> ｜ 3.6.8 修掉 3.6.6 引入的 `Cannot access 'F' before initialization`（nonce 注入在 1.4.753 里读了稍后才初始化的 `let F`，导致每次拼系统提示词必炸、记忆召回直接报错）；旧注入块会被 `F18` 自动原地换新，不需要手改运行时。
> ｜ 3.6.9：适配 1.4.756 热更新（F34 周期下限/F18 nonce/F35 门控等锚点原样命中，实测记忆召回正常）；支持版本列表改为 1.4.753/1.4.756，换版后需用新 CLI 再跑一次 apply 以对齐桥内版本号。
> ｜ 3.6.10：适配 1.4.757 热更新（锚点结果与 756 一致，F34 周期下限全 job 10 分钟、非登录门控解锁）；支持版本列表扩到 1.4.753/1.4.756/1.4.757。
> ｜ 3.6.11：适配 1.4.763 热更新（锚点扫描对比 757/763 后全绿，F35/F36 双逗号崩溃修复 + applyAll 空位兜底）；面板只显示这一版真正有的补丁点（自动隐藏 n/a），撞车横幅改为扫描所有插件并点名具体插件名/版本/id/标记文件；支持版本列表扩到 1.4.753/1.4.756/1.4.757/1.4.763，并修掉磁盘缓存导致的 `untested` 误报。
> ｜ 3.6.12：适配 1.4.765 热更新（锚点全绿）；新增云端版本检测——打开 Box 面板异步自动检测插件与 Breezell 是否有新版，10 分钟缓存 + 单飞去重 + 断网降级，国内 CDN 镜像兜底，失败原因写入 `breezell-offline.log`。
> ｜ 3.6.13：适配 1.4.771 热更新（F34 周期下限正则兼容 771 的 `register(i){if(this.disposed||...)...}` 形态，首次 apply 后三根全绿）；云端版本检测卡片增加「刷新（对比 GitHub 云端）」按钮，点击忽略 10 分钟缓存、优先走国内 CDN 直连 GitHub 仓库拿最新 `package.json` 与本机版本对比；支持版本列表扩到 1.4.753/1.4.756/1.4.757/1.4.763/1.4.765/1.4.771。
> ｜ 3.6.14：适配 1.4.773 热更新（与 1.4.771 补丁命中集合零差异，锚点无需改动，apply 后三根全绿）；支持版本列表扩到 1.4.753/1.4.756/1.4.757/1.4.763/1.4.765/1.4.771/1.4.773。
> ｜ 3.6.15：多版本离线支持增强——三级版本兼容（实测 verified / 1.4.753–1.4.799 同代 compatible / 区间外 experimental 自适应），B2/B3/F35/F36 参数名通配化防形参漂移，清除 B2 旧 `{...OCi}` 硬编码变量名隐患；新增 `patchCli.js doctor` 离线体检与 `tools/doctor.cmd`，修正面板芯片误红。
> ｜ 3.6.16：修复云端版本检测把安装基底 1.4.7 当本机版本（且 `current` 传空）导致误报 `1.4.7 → 1.4.773` 有新热更新；现在正确显示「本机热更新 1.4.773（云端最新 1.4.773）· 基底 1.4.7」，有新高热更新时给「立即热更新」按钮，热更新装完自动打补丁兼容写保护。
> ｜ 3.6.17：适配 1.4.777 热更新（plan 差集零漂移）；修掉 B3 桥注入 4/5 参构造器通配（777 恢复 5 参且第 5 参走 `this._auth=new i7e(s,6e4)`），支持列表扩到 9 个实测版本。
> ｜ 3.6.18：安装/启动直接静默触发自动补丁（异步 `node` CLI → `ELECTRON_RUN_AS_NODE` 兜底 → 真实权限/占用错误自动无感 UAC 提权 `.ps1`）；补丁戳纳入扩展版本与 `main.electron.js`；移除常驻丑陋「写保护已拦截」提示框与挂窗 `pause` 黑框，并修复 `runHotInstall` 的 `pr` 未定义异常。
> ｜ 3.6.19：全面精简（删除 `extension.js` 旧内嵌页面 `maybeIdle`/`panelHtml` 与 `app.js` 废弃热更新 DOM 代码，净删 1,779 行、VSIX 体积 -34.8 KB）；批量修复 6 处未定义/空引用（`mc`/`pmc`/`cmc`/`saveCfg mc`/`runSetSystemPrompt context`/`officialMemLeft CLOUD_CACHE`）、7 处 `spacePost` 双发与记忆标签 `undefined`；优化仅与 `BZL 破甲` 协同运行时的 `#cb` 为极简青绿可折叠条；统一 Breezell Box 视觉风格，修复 `console.html` `.card` 嵌套 `.card` bug 并清零内联样式。
> ｜ 3.6.20：修复切空间时控制台卡加载态（`onDidClose` 误删新宿主、`handlePanelMsg` 忽略 `__breezellSurfaceReady`、`app.js` 增加 `reload` 重试）；`versioncheck.js` 将 `gcore.jsdelivr.net` 置顶并移除 `ghfast.top`（自动检测 ~1.7s）；`PLAINGROUP` 补齐 `net/unlock` 中文标签，固定 `#vcbox .row .k` 单行不折行。
> ｜ 3.6.21：修复多窗口报「The project's window did not come up.」：`F34-periodic-floor` 豁免纯本地跨窗心跳 `presence.beat`（TTL 75s）及本地回收任务（`agentTerminals` / `closedFileModels` / `browser.agentTabs` / `chat.conversations`），联网轮询仍保持 ≥10 分钟，并支持原地升级旧注入；状态文案改为 `floor=NET`、`presence=15s`。
> ｜ 3.6.22：适配 `1.4.779`（`plan` 差集 0 差异，保留 `register()` 前置 `disposed` 守卫）；升级 `B5-net-guard` v2（豁免回环地址、忽略 `AbortError`、成功清零退避、`B5b` 消除双层包裹）与 `B6-net-queue` v3（回环直通、合并请求 `clone()`、仅 `GET/HEAD` 加 20s 超时）；纯 `frame` 页跳过 `ui.setState` 消除警告刷屏。
> ｜ 3.6.23：适配 `1.4.780`（`plan` 差集 0 差异；全模式/Myth/周期任务与 `1.4.779` 一致，保留 `register()` 前置 `disposed` 守卫，实测支持列表扩至 11 版）。
> ｜ 3.6.24：适配 `1.4.781`（VS Code `1.151.1`；`plan` 差集 0 差异，全模式/Myth/周期任务与 `1.4.780` 一致，保留 `register()` 前置 `disposed` 守卫，实测支持列表扩至 12 版）。
>
> 控制台已完整迁入 **自写的 Breezell Box 空间 frame**（`pages/console.html`，10 页签完整面板）：在 Box 顶部空间切换器选择「离线补丁控制台」进入，**这是唯一入口**——侧栏、Ctrl+J 面板区、状态栏、VS Code 编辑器页签等其余入口已全部移除，不再依赖官方原生 blocks 内容。

---

## 0. 截图导览（先看这里）

全部截图取自本机实际运行的面板（v3.6.17 / Breezell 1.4.777，3.6.19 已统一升级为青绿微渐变玻璃感 + 极简可折叠协同条），不是示意图。

### 0.1 入口：Box 顶部空间切换器

点左上角当前空间名字右边的上下箭头，列表里选「**离线补丁控制台**」（副标题：补丁 · 记忆 · 提示词 · 官方开关）——这是唯一入口。

![Box 空间切换器里的「离线补丁控制台」](docs/img/01-space-switcher.png)

### 0.2 总览页：一眼看清有没有打上

最上面是版本和「全部正常 / 有项目没打上」。下面两块提示条是**按需出现**：`#gb` 仅在自动静默补丁与提权都未完成/被取消时紧凑展示（内置重试与「提权重启注入」）；`#cb` 在仅检测到自有生态插件 `BZL 破甲` 时显示极简青绿可折叠协同条（点「详情」才展开），只有检测到其他未知第三方改文件插件时才显示琥珀色警告。再往下「补丁状态」逐个文件列每个补丁点：绿色＝改上了，红色＝没改上；**这一版没有的补丁点直接隐藏不显示**（3.6.11 起），只列出真正注入了的位置。

「云端版本检测」卡片：打开面板时自动异步查一次（10 分钟缓存、断网显示「离线」）；点右上角「**刷新（对比 GitHub 云端）**」会忽略缓存、直接向 GitHub 仓库（jsDelivr/gh-proxy/ghfast 镜像与 raw 并试）拉最新 `extension/package.json`，与本机版本实时对比并给出「有新版本 / 已是最新」及「去看看」链接。

![总览页：写保护提示、撞车插件点名、补丁状态芯片](docs/img/02-panel-overview.png)

### 0.3 性能页：断网了不会狂刷

「插件自己的定时任务」列出四个定时器各自多久跑一次、实测每次花多久；下半部分是我们为离线做的三件事：

- **断网重试保护**：同一个网址连续失败后自动往后等 5 秒 → 10 秒 → …最长 10 分钟，等待期间一个请求都不发；
- **请求排队（防卡死）**：同时最多 6 个请求，多出来的排队而不是一起冲；一模一样的查询只发一次、结果共用；单个请求 20 秒没结果直接断开，排太久的也被丢掉；
- **请求追踪**：F12 控制台里 `BreezellOffline.netReport()` 看哪些网址被挡、失败几次、多久解除，`netReset()` 清零，`__bzlQReport()` 看排队统计；
- **官方那些后台请求**：公告 10 分钟、模型配置 10 分钟、登录票据 10 分钟、在线状态 10 分钟（1.4.753 起所有后台任务统一下限 10 分钟）、应用市场 6 小时、插件自检和热更新已关；
- **必须联网才能用的**：没有了——模型目录和倍率用扩展里内置的那份，公告/云同步/价格刷新在离线时直接跳过。

![性能页：断网重试保护与后台请求频率](docs/img/03-panel-offline.png)

### 0.4 会话标识页：官方那串 nonce 是什么

每次新建会话 Breezell 会随机生成一串 UUID，官方叫 nonce。这页把它前后拆开讲清楚：从哪来、用在哪、写在系统提示词的哪一句、什么时候换。右边一栏是「这串东西到底是什么」的白话说明，看不懂英文原文也能明白。

![会话标识页：nonce 的白话解释](docs/img/04-panel-nonce.png)

### 0.5 模式列表：8 个内置模式全解锁

Chat / Agent / Plan / Analyze / Entanglement / Teams / DarkSelene / Myth——**全部默认可用**，没有「需要升级」「需要登录」「Assist 次数不够」这类拦截：能力门（`_gate`）短路成 allowed、模式锁（`brt`）恒不锁、模式准入数据（`modeAccess.entanglement`）恒 `unlocked`，三条一起保证下拉里点得动、也发得出去。

提示词页底部仍会列出各模式的角色定义与模式说明：1.4.753 官方把这套定义搬进了新的常量表（旧锚点消失），因此**本版只读、暂不可改**；1.4.752 及更早版本可以逐个改，改完点「保存配置」30 秒内生效。

![模式列表：每个模式的角色定义和模式说明都能改](docs/img/05-modes.png)

---

## 1. 它能做什么

### 1.1 运行时补丁（写进 main.app.js / workbench.desktop.main.js / agentHostMain.js / product.json）

| 组 | 补丁 | 作用 |
|---

## 2. 安装

```bat
:: 1) 安装扩展（读取 package.json 版本，写入 <user>\.breezell-editor\extensions\local.breezell-offline-<ver>）
node tools\install-ext.js

:: 2) 打补丁（读写受写保护的运行时需要用外部进程）
tools\patch-all.cmd
```

> **1.4.51 起官方给扩展宿主加了程序目录写保护**（`a plugin may not reach …`）。插件自身不能再改运行时文件，必须用外部 `node` 进程；扩展面板会在被拦时显示黄色提示与命令。

**一键外部注入（不用手工复制命令）**：打开 Box 空间「离线补丁控制台」→ 右上「常用操作」→ 点绿色按钮 **「重新打补丁（弹出命令行注入）」**。它会弹出一个命令行窗口，自动依次执行 `taskkill /IM Breezell.exe /F`（写保护锁在运行中的进程上，先杀掉）→ 等 3 秒 → `ELECTRON_RUN_AS_NODE=1 Breezell.exe patchCli.js apply` → 清掉 `ELECTRON_RUN_AS_NODE` → 重新 `start` Breezell；窗口里能看到每一步输出，最后 `pause` 停在原地等你按键关闭。命令面板里也有同一入口：`Breezell 离线补丁: 外部注入（弹命令行）`。

> 千万别忘了最后那行 `set ELECTRON_RUN_AS_NODE=`：留着它，之后启动的 Breezell 会以 node 模式秒退。

### 2.1 打补丁的范围

`patch-all.cmd` 会枚举所有运行时根并逐一施加：

```
<安装目录>\resources\app                     ← 安装版（1.4.6）
%APPDATA%\Breezell\hot-runtime\<ver>-<sha12>  ← 每个热运行时（current 由 current.json 指定）
```

每个根都会：备份 → 逐项匹配 → 语法预检（`node --check`）→ 落盘 → 同步 `product.json` 的 `checksum` → 补齐 Seti 图标映射。

### 2.2 热更新

```bat
:: 官方推送新热更新后：先把 zip 放 %APPDATA%\Breezell\hot-cache\，然后
node tools\install-hot.js
```

它会解包、建 `extensions/node_modules/resources` 三个 junction、写 `.ready`、打补丁、切换 `current.json`。

---

## 3. 目录

```
extension/           扩展源码（entry: src/extension.js）
  src/
    extension.js     面板 + 命令 + 记忆/配置/浏览器接线
    appPatcher.js    补丁引擎（44 条定义 + 锚点 + 预检 + 备份）
    memory.js        本地记忆（L0/L1/L2 蒸馏、召回、注入）
    browser.js       官方浏览器命令封装
    cloud.js         官方在线模型/倍率客户端（含 JWT 读取与续期）
    profiles.js      多配置仓库 + 整包 bundle
    targets.js       运行时根枚举
    patchCli.js      外部 CLI（apply / restore / status / probe）
  assets/            图标、内置模型目录、提示词基线
docs/
  ANALYSIS.md          逐项补丁的逆向记录与实测数据（~180KB）
  PROMPT-INVENTORY.md  内置提示词与 109 个工具的全量盘点
  COMPAT.md            版本 × 锚点兼容表
  ARCHITECTURE.md      结构、注入点、数据流
  DELIVERY-INDEX-3.4.3.md  历史交付索引
  gen-inventory.js     清单生成器（换版本可重跑）
tools/               构建/安装/一键打补丁
  sync-repo.js       工作副本 → 仓库 单向镜像（见 §4.1）
release/             最新 vsix 成品
```

---

## 4. 构建

```bat
node tools\pack-vsix.js
:: → release\breezell-offline-<ver>.vsix（自写 zip：deflate + crc32 + 中央目录）
```

版本号三处同步（脚本会读 `extension/package.json`，不一致会直接拒绝）：

1. `extension/src/appPatcher.js` → `VERSION`
2. `extension/package.json` → `version`
3. `extension.vsixmanifest` → `PackageManifest` / `Identity` 两处 `Version`

换 Breezell 版本时额外改两处：`appPatcher.js` 的 `BREEZELL_SUPPORTED` 与 `BREEZELL_SUPPORTED_LIST`（面板角标与 CLI 输出用 `isBreezellSupported(v)` 判断"是否官方声明适配"）。换版后还要用新版 CLI 再 apply 一次，否则桥内 `version` 会停在旧值。

### 4.1 从工作副本同步进仓库

开发时真正的源码在 `patch\breezell-offline\pkg\`（`install-ext.js` 也读这里），仓库只是镜像。改完代码跑一次：

```bat
node tools\sync-repo.js --all --check   :: 先看差异，不写盘
node tools\sync-repo.js --all           :: 写入（extension/ + docs/ + release/）
git add -A && git commit -m "chore: 同步 v3.5.1" && git push
```

- **单向**：`pkg` 是权威，仓库里被同步器写过、而源已删除的文件会被一并删掉
- **不会误删手写内容**：靠 `.sync-manifest.json`（上次同步写过的路径清单）判断，`docs/ARCHITECTURE.md`、`README.md`、`CHANGELOG.md` 这类手写文件永远不在清单里
- 只镜像 `extension/` 与两个根文件；加 `--docs` 带三份研究文档，加 `--release` 带最新 vsix，`--all` 两者都带
- 写盘前先验版本三处一致，不一致直接退出，避免把半套版本提交上去

---

## 5. 设计要点（为什么这么做）

1. **锚点而非偏移**：官方每个版本变量名/结构都会漂移（`Mt/V` ↔ `Rt/q`、`ce.globe` ↔ `se.globe`），所以每项补丁都带 `doneRe`（幂等判定）+ `validate`（形态校验）+ `render`（捕获组回填）。
2. **软失败**：`soft: 1` 的项在锚点消失时记为 `skipped`，不抛错、不写半截文件。
3. **写前语法预检**：任何改动先写探针 + `node --check`，不过就整根放弃。这条拦住过多次"看起来成功、实际白屏"。
4. **补丁戳**：`.breezell-offline-stamp.json` 记录 `size:mtime` 签名，命中即跳过整轮（冷启动从 ~1.1s 降到 ~110ms）。
5. **删除保险丝**：删目录前先 `lstat` 判 junction 只摘链接；删前删后比对受保护子目录文件数，减少即中止（这条来自一次真实事故：旧实现穿过 junction 删空了 `resources\app\extensions`，85 个内建扩展、1274 个文件）。
6. **纯叠加的提示词注入**：`pSys` / `pModeOf` 只追加不覆盖，避免丢官方内容。

---

## 6. 数据与回滚

| 文件 | 说明 |
|---

## 7. 许可

MIT。仅供本地研究与自己机器的可逆性改造使用；使用时请自行评估目标环境。
