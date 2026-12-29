"use strict";
/* breezell-offline :: patchCli - 独立命令行补丁器（不依赖扩展宿主） */
const fs = require("fs");
const path = require("path");
const os = require("os");
const targets = require("./targets");
const P = require("./appPatcher");

function usage() {
  console.log([
    "breezell-offline v" + P.VERSION,
    "",
    "用法: node patchCli.js <action> [installDir]",
    "  status    只读检查各运行时目录的补丁状态",
    "  plan      只读预演：打印每个锚点的命中位置与新旧长度",
    "  doctor    离线兼容体检：版本分级(verified/compatible/experimental) + 核心解锁判定 + 桥版本对齐 + 处置建议",
    "  apply     备份 -> 打补丁 -> 同步 product.json 校验和",
    "  restore   从备份还原",
    "  inspect   打印状态 JSON",
    "",
    "环境变量:",
    "  BREEZELL_INSTALL_DIR   安装目录（默认自动探测）",
    "  APPDATA              用于定位 %APPDATA%\\Breezell\\hot-runtime"
  ].join(os.EOL));
}

function statusText(st) {
  if (!st.exists) return "  (不存在)";
  var d = P.describeRoot(st), out = [], k;
  var map = { mainApp: "main.app", workbench: "workbench", antiPoll: "anti-poll", poll: "poll", poll2: "poll2", net: "net", unlock: "unlock",
    viking: "viking", prompts: "prompts", devtools: "devtools", browserBar: "toolbar", stream: "stream",
    extNoise: "extNoise", product: "product", builtin: "builtin", compat: "compat", breezell: "breezell", agentHost: "agentHost", checksum: "checksum" };
  for (k in map) if (d[k] !== undefined) out.push("  " + (map[k] + "            ").slice(0, 12) + d[k]);
  return out.join("\n");
}
function main() {
  var argv = process.argv.slice(2);
  var action = argv[0] || "status";
  var wantDoctor = action === "doctor";
  var installDir = argv[1] || process.env.BREEZELL_INSTALL_DIR || targets.guessInstallDir();
  if (action === "-h" || action === "--help" || action === "help") { usage(); return 0; }

  var list = targets.allTargets({ installDir: installDir });
  if (!list.length) { console.error("没有找到任何运行时目录（探测结果: " + (installDir || "空") + "）。用 BREEZELL_INSTALL_DIR 或第二个参数指定安装目录。"); return 2; }

  var lines = [], report = { action: action, targets: [], totalChanged: 0, totalErrors: 0 };
  lines.push("breezell-offline v" + P.VERSION + "  action=" + action);
  lines.push("install dir: " + installDir);

  for (var i = 0; i < list.length; i++) {
    var t = list[i];
    lines.push("");
    lines.push("=== [" + t.label + "] " + t.root);
    if (action === "doctor") {
      var st = P.inspectRoot(t.root);
      var tier = P.supportTier(st.state && st.state.product && st.state.product.breezellVersion || "");
      var core = P.coreCompat(st);
      var d = P.describeRoot(st);
      var bver = ((st.state.product || {}).breezellVersion) || "?";
      var adv = [];
      var verdict = "FAIL";
      var wbText = "";
      try { wbText = fs.readFileSync(path.join(t.root, "out", "vs", "workbench", "workbench.desktop.main.js"), "utf8"); } catch (e) {}
      var bm = /g\.BreezellOffline=Object\.assign\(g\.BreezellOffline\|\|\{\},\{version:"([^"]+)"/.exec(wbText);
      var bridgeVer = bm ? bm[1] : "";
      if (!st.exists) { verdict = "MISSING"; adv.push("目录不存在"); }
      else if (core.ok) {
        verdict = (tier === "experimental" ? "AUTO-OK" : "OK");
        if (tier === "experimental") adv.push("未在白名单/同代区间内的版本，但核心解锁全部生效，可正常使用；建议实测后把版本号加入 BREEZELL_SUPPORTED_LIST");
        if (bridgeVer && bridgeVer !== P.VERSION) adv.push("桥内版本 " + bridgeVer + " != 扩展 " + P.VERSION + "：用当前 CLI 再跑一次 apply 对齐");
        if (d.compat.indexOf("SHARED") >= 0) adv.push("提示词装配点与破甲/净化类插件共用（SHARED(hm)）：如需独占请先跑对方再跑本插件");
      } else {
        verdict = "NEED-PATCH";
        core.checks.filter(function (c) { return !c.ok; }).forEach(function (c) { adv.push("未生效核心项：" + c.label); });
        adv.push("处置：关闭 Breezell.exe 后运行 node patchCli.js apply " + t.root + " 并重启");
      }
      report.targets.push({ label: t.label, root: t.root, breezell: bver, supportTier: tier, verdict: verdict, bridgeVersion: bridgeVer, core: core, advice: adv });
      lines.push("  breezell    " + bver + "  tier=" + tier);
      lines.push("  verdict     " + verdict + "  core=" + core.pass + "/" + core.total + (core.periodicFloor ? " floor=ALL" : "") + "  bridgeVer=" + (bridgeVer || "?"));
      lines.push("  checksum    " + (st.state.checksum && st.state.checksum.match ? "OK" : "MISMATCH"));
      lines.push("  unlock      capsGate=" + (st.state.workbench.gateAll ? "ALLOWED" : "gated") + " modeLock=" + (st.state.workbench.unlockAll ? "OFF" : "on") + " signinReq=" + (st.state.workbench.signinOff ? "OFF" : "on"));
      lines.push("  compat      " + d.compat);
      for (var ai = 0; ai < adv.length; ai++) lines.push("  advice      - " + adv[ai]);
      report.anyFail = report.anyFail || verdict === "FAIL" || verdict === "NEED-PATCH" || verdict === "MISSING";
    } else if (action === "status" || action === "inspect") {
      var st = P.inspectRoot(t.root);
      report.targets.push({ label: t.label, root: t.root, state: st.state });
      lines.push(statusText(st));
    } else if (action === "apply") {
      var r;
      try { r = P.patchRoot(t.root, lines); }
      catch (e) { r = { changed: [], results: [], errors: [String((e && e.message) || e)] }; lines.push("[ERROR] apply 异常: " + r.errors[0]); }
      var _errs = (r.errors || []).length;
      var _chgs = (r.changed || []).length;
      report.totalChanged += _chgs;
      report.totalErrors += _errs;
      if (!_errs && P.writeStamp) P.writeStamp(t.root);
      report.targets.push({ label: t.label, root: t.root, changed: r.changed, results: r.results, errors: r.errors });
    } else if (action === "plan") {
      var pl = P.planRoot(t.root, lines);
      report.targets.push({ label: t.label, root: t.root, plan: pl.items });
    } else if (action === "restore") {
      if (P.dropStamp) P.dropStamp(t.root);
      var rr;
      try { rr = P.restoreRoot(t.root, lines); }
      catch (e) { rr = { restored: [], errors: [String((e && e.message) || e)] }; lines.push("[ERROR] restore 异常: " + rr.errors[0]); }
      report.totalChanged += (rr.restored || []).length;
      report.totalErrors += (rr.errors || []).length;
      report.targets.push({ label: t.label, root: t.root, restored: rr.restored });
    } else { console.error("未知 action: " + action); usage(); return 2; }
  }

  if (wantDoctor) { console.log(lines.join(os.EOL)); return report.anyFail ? 1 : 0; }
  lines.push("");
  lines.push("---- 详细日志 ----");
  if (action === "apply" || action === "restore") {
    lines.push("SUMMARY changed=" + report.totalChanged + " errors=" + report.totalErrors);
  }
  console.log(lines.join(os.EOL));
  lines.forEach(function (l) { if (/\[(ERROR|WARN)\]/.test(l)) console.log(l); });
  return report.totalErrors ? 1 : 0;
}

if (require.main === module) process.exit(main());
module.exports = { main: main };
