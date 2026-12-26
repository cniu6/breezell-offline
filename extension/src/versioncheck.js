"use strict";
/* breezell-offline :: versioncheck —— 云端版本检测（插件自身 + 官方 Breezell 热更新）
 * 设计目标：异步、非阻塞、断网优雅降级、in-flight 去重、TTL 缓存，绝不并发卡死。
 *   插件自身版本：GitHub raw extension/package.json 的 version
 *   官方 Breezell：复用 hotfetch.latestVersion
 * 任何一项失败都只影响该项显示，不影响面板其余功能。
 */
const https = require("https");
const http = require("http");

const RAW_URL = "https://raw.githubusercontent.com/cniu6/breezell-offline/master/extension/package.json";
const TAGS_URL = "https://api.github.com/repos/cniu6/breezell-offline/tags?per_page=5";
/* 国内可达的镜像兜底：Electron 宿主进程不走系统代理，GitHub raw 常超时；
 * 下面任意一个能拿到 {"version":"x.y.z"} 就算成功。 */
const MIRROR_URLS = [
  "https://cdn.jsdelivr.net/gh/cniu6/breezell-offline@master/extension/package.json",
  "https://gh-proxy.com/https://raw.githubusercontent.com/cniu6/breezell-offline/master/extension/package.json",
  "https://ghfast.top/https://raw.githubusercontent.com/cniu6/breezell-offline/master/extension/package.json",
  "https://fastly.jsdelivr.net/gh/cniu6/breezell-offline@master/extension/package.json"
];
const RELEASE_URL = "https://github.com/cniu6/breezell-offline/releases";
const TTL_MS = 10 * 60 * 1000;   /* 10 分钟内不重复请求 */
const TIMEOUT_MS = 8000;         /* 单次请求 8 秒超时 */

var _cache = { at: 0, val: null };
var _inflight = null;            /* 正在进行的检测 Promise（去重，防并发卡死） */

function getText(url, timeoutMs, depth) {
  return new Promise(function (resolve) {
    let u;
    try { u = new URL(url); } catch (e) { return resolve({ ok: false, error: "bad-url" }); }
    const req = (u.protocol === "https:" ? https : http).get(u, {
      headers: {
        "Accept": "application/json",
        "User-Agent": "Breezell-Offline-VersionCheck/1.0",
        "Cache-Control": "no-cache"
      },
      timeout: timeoutMs || TIMEOUT_MS
    }, function (res) {
      /* GitHub raw / api 偶发 301/302，跟随一次即可 */
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location && (depth || 0) < 3) {
        try { res.resume(); } catch (e) {}
        return resolve(getText(res.headers.location, timeoutMs, (depth || 0) + 1));
      }
      const c = [];
      res.on("data", function (d) { c.push(d); });
      res.on("end", function () {
        const t = Buffer.concat(c).toString("utf8");
        resolve({ ok: res.statusCode >= 200 && res.statusCode < 300, status: res.statusCode, text: t });
      });
    });
    req.on("timeout", function () { try { req.destroy(new Error("timeout")); } catch (e) {} });
    req.on("error", function (e) { resolve({ ok: false, error: String(e.message || e) }); });
  });
}

/* 语义化版本比较：a>b 返回正数，a<b 返回负数，相等返回 0 */
function cmpVer(a, b) {
  const pa = String(a || "").split(".").map(function (x) { return parseInt(x, 10) || 0; });
  const pb = String(b || "").split(".").map(function (x) { return parseInt(x, 10) || 0; });
  for (let i = 0; i < 3; i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d) return d;
  }
  return 0;
}

async function checkPlugin(localVersion) {
  /* 先试 raw package.json，失败再试 tags，最后走国内镜像；任一路径通即可。
   * 记录每条路径的 error，最终 fail 时把首个错误暴露给调用方写日志。 */
  let remote = null, usedUrl = RAW_URL, firstError = null, lastError = null;
  function note(r, url) {
    if (!r.ok) {
      lastError = r.error || ("HTTP " + r.status);
      if (!firstError) firstError = url + " -> " + lastError;
    }
  }
  let r = await getText(RAW_URL + "?t=" + Date.now(), TIMEOUT_MS);
  note(r, "raw");
  if (r.ok) {
    try { remote = JSON.parse(r.text).version; } catch (e) { note({ ok: false, error: "bad-json" }, "raw-json"); }
  }
  if (!remote) {
    r = await getText(TAGS_URL + "&t=" + Date.now(), TIMEOUT_MS);
    note(r, "tags");
    if (r.ok) {
      try {
        const tags = JSON.parse(r.text);
        if (Array.isArray(tags) && tags.length) remote = String(tags[0].name || "").replace(/^v/, "") || null;
      } catch (e) { note({ ok: false, error: "bad-json" }, "tags-json"); }
    }
    usedUrl = TAGS_URL;
  }
  /* 国内镜像兜底：Electron 宿主不走系统代理时 GitHub raw/api 都会超时 */
  if (!remote) {
    for (let i = 0; i < MIRROR_URLS.length; i++) {
      const sep = MIRROR_URLS[i].indexOf("?") >= 0 ? "&" : "?";
      r = await getText(MIRROR_URLS[i] + sep + "t=" + Date.now(), TIMEOUT_MS);
      note(r, "mirror#" + i);
      if (r.ok) {
        try {
          remote = JSON.parse(r.text).version;
          if (remote) { usedUrl = MIRROR_URLS[i]; break; }
        } catch (e) { note({ ok: false, error: "bad-json" }, "mirror#" + i + "-json"); }
      }
    }
  }
  if (!remote) return { ok: false, error: firstError || lastError || "云端清单里没有版本号" };
  return {
    ok: true, local: localVersion, remote: remote,
    update: cmpVer(remote, localVersion) > 0,
    url: RELEASE_URL, source: usedUrl
  };
}

async function checkBreezell(HOT, product) {
  try {
    if (!HOT || !product) return { ok: false, error: "no-product" };
    const pd = product;
    /* 3.6.16：本机当前版本必须取 current.json 生效的热更新版本（hot.current.version），
     * 不能直接拿 productOf() 的安装基线 1.4.7；且接口 current 参数传空会被服务器当作『无当前热更新』每次都回最新清单。 */
    let cur = null;
    try { cur = HOT.readCurrent ? HOT.readCurrent() : null; } catch (e) {}
    const curVer = (cur && cur.version && cur.dir) ? String(cur.version) : String(pd.breezellVersion || pd.breezellBaseVersion || "");
    const baseVer = String(pd.breezellBaseVersion || (cur && cur.baseVersion) || "1.4.7");
    const quality = pd.quality || "stable";
    /* 双保险：用 latest 接口拿当前可升级清单，再用 /versions 全量列表找服务器最高未下架版本。
     * 因为 latest 在 current 传当前版本时 204 是正常语义；但一旦服务器返回非空且版本 <= 本机，也不误报更新。 */
    const r = await HOT.latestVersion({
      backend: pd.breezellBackendEndpoint || "https://api.breezell.com",
      version: baseVer,
      baseVersion: baseVer,
      current: curVer,
      quality: quality
    });
    if (!r.ok) return { ok: false, error: r.error || "check-failed" };
    let remote = null, size = 0;
    if (r.manifest && r.manifest.version) {
      const mv = String(r.manifest.version);
      /* 服务器清单若不比本机当前版本新，不算有新版本 */
      if (cmpVer(mv, curVer) > 0) { remote = mv; size = r.manifest.size || 0; }
    }
    /* latest 返回空（204）或未给更高版本时，再核对版本列表（覆盖 rollback 参数差异导致的漏判） */
    if (!remote && HOT.listVersions) {
      try {
        const lv = await HOT.listVersions({ backend: pd.breezellBackendEndpoint || "https://api.breezell.com", version: baseVer, baseVersion: baseVer, quality: quality });
        if (lv && lv.ok && Array.isArray(lv.versions) && lv.versions.length) {
          let best = null;
          for (const it of lv.versions) {
            const v = String(it && it.version || "");
            if (!v) continue;
            if (!best || cmpVer(v, best) > 0) best = v;
            if (it.version && v === curVer) size = it.size || size;
          }
          if (best && cmpVer(best, curVer) > 0) remote = best;
        }
      } catch (e) {}
    }
    return {
      ok: true, local: curVer, remote: remote || curVer, base: baseVer, dir: (cur && cur.dir) || "",
      hotActive: !!(cur && cur.version && cmpVer(curVer, baseVer) > 0),
      update: !!(remote && cmpVer(remote, curVer) > 0),
      url: "https://breezell.com/download-beta",
      size: size || 0
    };
  } catch (e) {
    return { ok: false, error: String(e && e.message || e) };
  }
}

/* 3.6.13：强制刷新直接打云端（忽略 TTL），跳过慢的 raw/api，优先国内镜像；
 * 保证点「刷新（对比 GitHub 云端）」时拿到的是最新线上版本而不是缓存。 */
async function checkPluginForce(localVersion) {
  let remote = null, usedUrl = "", errs = [];
  for (let i = 0; i < MIRROR_URLS.length; i++) {
    const sep = MIRROR_URLS[i].indexOf("?") >= 0 ? "&" : "?";
    const r = await getText(MIRROR_URLS[i] + sep + "t=" + Date.now(), TIMEOUT_MS);
    if (!r.ok) { errs.push("mirror#" + i + " -> " + (r.error || ("HTTP " + r.status))); continue; }
    try {
      remote = JSON.parse(r.text).version;
      if (remote) { usedUrl = MIRROR_URLS[i]; break; }
    } catch (e) { errs.push("mirror#" + i + " -> bad-json"); }
  }
  if (!remote) {
    const r = await getText(RAW_URL + "?t=" + Date.now(), TIMEOUT_MS);
    if (r.ok) {
      try { remote = JSON.parse(r.text).version; usedUrl = RAW_URL; } catch (e) { errs.push("raw -> bad-json"); }
    } else errs.push("raw -> " + (r.error || ("HTTP " + r.status)));
  }
  if (!remote) return { ok: false, error: errs[0] || "云端清单里没有版本号" };
  return {
    ok: true, local: localVersion, remote: remote,
    update: cmpVer(remote, localVersion) > 0,
    url: RELEASE_URL, source: usedUrl, fresh: true
  };
}

/* 主入口：同一时刻只允许一个检测在跑；10 分钟内命中缓存直接返回 */
function check(opts) {
  opts = opts || {};
  const now = Date.now();
  if (!opts.force && _cache.val && (now - _cache.at) < TTL_MS) return Promise.resolve(_cache.val);
  if (_inflight) return _inflight;
  _inflight = Promise.all([
    opts.force ? checkPluginForce(opts.localVersion || "") : checkPlugin(opts.localVersion || ""),
    checkBreezell(opts.HOT, opts.product)
  ]).then(function (arr) {
    const val = { at: new Date().toISOString(), plugin: arr[0], breezell: arr[1] };
    _cache = { at: Date.now(), val: val };
    return val;
  }).catch(function (e) {
    const val = { at: new Date().toISOString(), plugin: { ok: false, error: String(e && e.message || e) }, breezell: { ok: false, error: "check-failed" } };
    _cache = { at: Date.now(), val: val };
    return val;
  }).then(function (val) {
    _inflight = null;
    return val;
  });
  return _inflight;
}

function cached() { return _cache.val; }

module.exports = { check: check, cached: cached, cmpVer: cmpVer, TTL_MS: TTL_MS };
