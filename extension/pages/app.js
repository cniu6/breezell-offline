
/* v3.5.0: window 插件 / webview 双运行 */
var api=typeof acquireVsCodeApi==="function"?acquireVsCodeApi():{postMessage:function(m){try{return window.breezell&&window.breezell.postMessage(m)}catch(e){return false}}};
function sendToPage(m){try{window.dispatchEvent(new MessageEvent("message",{data:m}))}catch(e){}}
try{if(window.breezell&&window.breezell.onMessage){window.breezell.onMessage(function(m){sendToPage(m)})}}catch(e){}
/* v3.6.1: Box 空间 frame 就绪握手（只报 ready，不报 height：space 页面高度由内容区撑满） */
try{window.addEventListener("message",function(e){var d=e&&e.data;if(d&&d.type==="breezell.surface.context"){try{api.postMessage({__breezellSurfaceReady:true})}catch(_){}}})}catch(e){}
/* 点击去抖：同一命令 500ms 内只发一次，避免连点把全量扫描跑爆 */
var _lastCmd={};
function p(c){
  var now=Date.now();
  if(_lastCmd[c]&&(now-_lastCmd[c])<500)return;
  _lastCmd[c]=now;
  api.postMessage({cmd:c});
}
function p2(c,d){
  var key=c+'|'+(d?JSON.stringify(d):'');
  var now=Date.now();
  if(c!=='saveCfg'){
    if(_lastCmd[key]&&(now-_lastCmd[key])<400)return;
    _lastCmd[key]=now;
  }
  api.postMessage({cmd:c,data:d});
}

/* ---------- 页签导航（只切显示，不重建 DOM；非当前页完全不渲染内容） ---------- */
var _tab='ov';
function go(t,el){
  var ss=document.querySelectorAll('.sec'), idx=-1;
  for(var i=0;i<ss.length;i++){
    var hit=ss[i].getAttribute('data-sec')===t;
    ss[i].className='sec'+(hit?' on':'');
    if(hit)idx=i;
  }
  var ts=document.querySelectorAll('.tab');
  /* el 为空时按页签序号高亮（外部 goto 消息只带 tab 名） */
  if(!el&&idx>=0)el=ts[idx]||null;
  for(var j=0;j<ts.length;j++)ts[j].className='tab'+(ts[j]===el?' on':'');
  _tab=t;
  if(t==='md'){ var d=document.getElementById('dmodels'); if(d&&d.open)loadModels(); }
}
/* 用 id 反查所在页签：外部调用 go 时不用再传 el */
function goId(t){
  t=String(t||'');
  var ss=document.querySelectorAll('.sec'), ts=document.querySelectorAll('.tab'), idx=-1;
  for(var i=0;i<ss.length;i++){ if(ss[i].getAttribute('data-sec')===t){ idx=i; break; } }
  if(idx<0)return;
  go(t, ts[idx]||null);
}
function _curTab(){ return _tab; }

/* ---------- 自绘弹窗 ---------- */
var _dlgOnOk=null;
function dlgOpen(opt){
  opt=opt||{};
  var mask=document.getElementById('mask');
  document.getElementById('dlgTitle').textContent=opt.title||'';
  var bd=document.getElementById('dlgBody');
  bd.innerHTML=opt.body?esc(opt.body):'';
  bd.style.display=opt.body?'block':'none';
  var inp=document.getElementById('dlgInput');
  if(opt.input===false){ inp.style.display='none'; }
  else { inp.style.display='block'; inp.value=(opt.value==null?'':String(opt.value)); }
  document.getElementById('dlgOk').textContent=opt.okText||'确定';
  document.getElementById('dlgOk').className=opt.danger?'dg':'';
  _dlgOnOk=opt.onOk||null;
  mask.className='on';
  if(opt.input!==false){ setTimeout(function(){ try{ inp.focus(); inp.select(); }catch(e){} },30); }
}
function dlgClose(){ document.getElementById('mask').className=''; _dlgOnOk=null; }
function dlgOk(){
  var cb=_dlgOnOk, inp=document.getElementById('dlgInput');
  var v=inp.style.display==='none'?null:inp.value;
  dlgClose();
  if(cb)try{cb(v);}catch(e){}
}
document.addEventListener('DOMContentLoaded',function(){
  var k=document.getElementById('dlgInput');
  if(k)k.addEventListener('keydown',function(e){ if(e.key==='Enter'){e.preventDefault();dlgOk();} if(e.key==='Escape'){e.preventDefault();dlgClose();} });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&document.getElementById('mask').className==='on')dlgClose(); });
  document.getElementById('mask').addEventListener('click',function(e){ if(e.target.id==='mask')dlgClose(); });
  var mg=document.getElementById('memMg'); if(mg)mg.addEventListener('click',memMgClick);
});
function uiPrompt(title,defVal,onOk,extra){ dlgOpen({title:title,value:defVal,okText:'确定',onOk:onOk,body:extra||''}); }
function uiConfirm(title,body,onOk,danger){ dlgOpen({title:title,body:body,input:false,okText:'确定',onOk:function(){onOk();},danger:!!danger}); }
var _tstN=0;
function uiToast(msg,cls){
  var box=document.getElementById('toast'); if(!box)return;
  var d=document.createElement('div'); d.className='tst '+(cls||'');
  d.textContent=String(msg==null?'':msg);
  box.appendChild(d);
  setTimeout(function(){ try{box.removeChild(d);}catch(e){} },3200);
  if(box.childNodes.length>4)box.removeChild(box.firstChild);
}

var MODEKEYS=['agent','analyze','plan','normal','entanglement','agent_teams'];
var LAST={base:{systemPrompt:'',modes:{}},cfg:{prompts:{modes:{}}}};
var GOOD={'capsGate=ALLOWED':1,'modeLock=OFF':1,'signinReq=OFF':1,'presence=10m':1,'floor=ALL':1,'queue=6/merge/20s':1,'caps=PRO':1,'sendGate=OFF':1,'gate=OFF':1,'tokenView=PRO':1,'studio=PRO':1,'gate=SHORT':1,'bridge=ON':1,'bridge=v2':1,'updates=OFF':1,'hotAuto=OFF':1,'acMin=30m':1,'modelCfg=30m':1,'modelCfg=10m':1,'sched10s=OFF':1,'market=6h':1,'banner=10m':1,'sess=10m':1,'term=10m':1,'presence=30s':1,'endpoint=GUARD':1,'batch=OFF':1,'sys=EDITABLE':1,'mode=EDITABLE':1,'cfgChannel=ON':1,'controlUrl=OFF':1,'checksum=OK':1,'no14056=OFF':1,'nonce=HOOK':1,'f12=FORCED':1,'browserBar=ON':1,'browserBar=ON+fb':1,'builtin=OK':1,'seti=OK':1,'stream=TUNABLE':1};
/* ===== 3.6.2：把技术黑话翻成人话（原文保留在 tooltip / 技术细节里） ===== */
var PLAINKEY={
 caps:{n:'功能解锁',v:{'PRO':['已开',1],'off':['没开',0]}},
 sendGate:{n:'发送拦截',v:{'OFF':['已关',1],'on':['还开着',0]}},
 tokenView:{n:'用量显示',v:{'PRO':['完整',1],'raw':['只给原始数字',0]}},
 studio:{n:'Studio',v:{'PRO':['已解锁',1],'free':['免费版',0]}},
 gate:{n:'等待限制',v:{'SHORT':['已缩短',1],'OFF':['已关闭',1],'on':['还没动',0]}},
 bridge:{n:'配置通道',v:{'ON':['已连通',1],'v2':['已连通',1],'off':['断了',0],'v1':['旧版本',0]}},
 updates:{n:'自动更新',v:{'OFF':['已关',1],'on':['还开着',0]}},
 hotAuto:{n:'后台热更新',v:{'OFF':['已关',1],'on':['还开着',0]}},
 acMin:{n:'自动检查间隔',v:{'30m':['30 分钟一次',1],'1s':['1 秒一次',0]}},
 modelCfg:{n:'模型配置刷新',v:{'30m':['30 分钟',1],'10m':['10 分钟',1],'30s':['30 秒',0],'10s':['10 秒',0]}},
 sched10s:{n:'10 秒轮询',v:{'OFF':['已关',1],'on':['还开着',0]}},
 market:{n:'插件市场刷新',v:{'6h':['6 小时',1],'5m':['5 分钟',0]}},
 banner:{n:'公告刷新',v:{'10m':['10 分钟',1],'60s':['60 秒',0]}},
 sess:{n:'会话同步',v:{'10m':['10 分钟',1],'60s':['60 秒',0]}},
 term:{n:'终端同步',v:{'10m':['10 分钟',1],'60s':['60 秒',0]}},
 presence:{n:'在线状态上报',v:{'10m':['10 分钟',1],'30s':['30 秒一次',1],'2.5s':['2.5 秒一次',0]}},
 endpoint:{n:'记忆向量接口',v:{'GUARD':['已挡住',1],'on':['还开着',0]}},
 batch:{n:'批量上传',v:{'OFF':['已关',1],'on':['还开着',0]}},
 sys:{n:'系统提示词',v:{'EDITABLE':['可以改',1],'fixed':['锁死了',0]}},
 mode:{n:'模式说明',v:{'EDITABLE':['可以改',1],'fixed':['锁死了',0]}},
 cfgChannel:{n:'配置下发',v:{'ON':['已接通',1],'off':['没接上',0]}},
 nonce:{n:'会话标识抓取',v:{'HOOK':['已挂钩',1],'off':['没挂钩',0]}},
 f12:{n:'F12 开发者工具',v:{'FORCED':['已强制打开',1],'HALF':['只开了一半',0],'gated':['被官方关着',0]}},
 browserBar:{n:'标题栏地球按钮',v:{'ON':['已显示',1],'ON+fb':['已显示（走备用位置）',1],'off':['没开',0]}},
 compat:{n:'和其他插件',v:{'clean':['没有冲突',1],'SHARED(hm)':['撞车了',0]}},
 stream:{n:'卡死超时',v:{'TUNABLE':['可以调',1],'fixed':['改不了',0]}},
 no14056:{n:'14056 报错弹窗',v:{'OFF':['已关',1],'on':['还弹',0]}},
 controlUrl:{n:'控制地址上报',v:{'OFF':['已关',1],'on':['还开着',0]}},
 builtin:{n:'内置扩展',v:{'OK':['在',1],'MISSING':['没了',0],'unknown':['读不到',0]}},
 seti:{n:'内置图标',v:{'OK':['在',1],'LOST':['丢了',0]}},
 checksum:{n:'文件校验',v:{'OK':['对得上',1],'MISMATCH':['对不上',0]}},
 capsGate:{n:'能力门控',v:{'ALLOWED':['已放行',1],'gated':['还拦着',0]}},
 modeLock:{n:'高级模式锁',v:{'OFF':['已解锁',1],'on':['锁着',0]}},
 signinReq:{n:'登录强制要求',v:{'OFF':['已去掉',1],'on':['强制登录',0]}},
 queue:{n:'请求并发闸门',v:{'6/merge/20s':['限流防卡死已开',1],'off':['未开启',0]}},
 floor:{n:'后台周期任务',v:{'ALL':['全部≥10分钟',1]}},
 unlock:{n:'总解锁',v:{'ALLOWED':['已解锁',1]}},
 studio2:{n:'',v:{}}
};
var PLAINGROUP={mainApp:'主程序',workbench:'界面主进程',antiPoll:'后台自动检查',poll:'各种定时刷新',poll2:'会话 / 终端同步',viking:'记忆上传',prompts:'提示词能不能改',devtools:'F12 开发者工具',browserBar:'标题栏地球按钮',compat:'有没有跟别的插件撞车',stream:'卡死超时',extNoise:'扩展报错弹窗',product:'控制地址上报',breezell:'Breezell 版本',builtin:'内置扩展 / 图标',agentHost:'扩展宿主',checksum:'文件校验'};
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function chips(v){
  var _raw=String(v||''), _prefix='', _bm=/breezell=[^\s]+(?:\s*\([^)]*\))?/.exec(_raw);
  if(_bm){var _bv=_bm[0],_bc=/\((supported|compatible)\)/.test(_bv)?'g':'y';_prefix='<span class="chip '+_bc+'">Breezell <b>'+esc(_bv.replace(/^breezell=/,'').replace(/\s+/g,' '))+'</b></span>';_raw=_raw.slice(0,_bm.index)+' '+_raw.slice(_bm.index+_bm[0].length);}
  return _prefix+_raw.split(' ').filter(Boolean).map(function(t){
    var i=t.indexOf('=');
    if(i<0)return '<span class="chip">'+esc(t)+'</span>';
    var k=t.slice(0,i), val=t.slice(i+1), def=PLAINKEY[k];
    if(val.indexOf('=')>=0)return chips(val);
    if(!def){if(k==='breezell'){var _gv=/\(compatible\)/.test(val)?'g':(/\(supported\)/.test(val)?'g':'y');return '<span class="chip '+_gv+'" title="原文：'+esc(t)+'">Breezell <b>'+esc(val)+'</b></span>';}return '<span class="chip '+((GOOD[t]||val==='n/a')?'g':'r')+'" title="原文：'+esc(t)+'"><span class="kk">'+esc(k)+'</span><b>'+esc(val)+'</b></span>';}
    /* 3.6.11：这一版没有的补丁点直接隐藏，不再显示「这一版没有这个补丁点」 */
    if(val==='n/a')return '';
    var hit=def.v[val];
    return '<span class="chip '+(hit&&hit[1]?'g':'r')+'" title="原文：'+esc(t)+'">'+esc(def.n)+'：<b>'+esc(hit?hit[0]:val)+'</b></span>';
  }).join('');
}
function setVal(id,val,isOvr){var e=document.getElementById(id);if(!e)return;if(document.activeElement===e&&e.value!==val)return;e.value=val;e.className=isOvr?'ovr':'';}
function setTxt(id,val){var e=document.getElementById(id);if(e)e.textContent=(val==null?'-':String(val));}

var _lastRowsSig=null;
var _lastNonceSig='';
function stmDerive(fb){
  var b=(fb>0?fb:40);
  return {firstByte:b,text:b,firstByteWarn:Math.round(b*0.375),total:Math.round(b*7.5)};
}
function stmRender(s){
  s=s||{};
  var fb=Number(s.firstByte)||0,d=stmDerive(fb);
  var e=document.getElementById('stm');
  if(e&&document.activeElement!==e)e.value=fb>0?String(fb):'';
  setTxt('stmNow','· '+(fb>0?('自定义 '+d.firstByte+' 秒'):'官方默认 40 秒'));
  var box=document.getElementById('stmBox');
  if(box){
    var rows=[['首字节（完全无输出）',d.firstByte+' s'],['首字节前警告',d.firstByteWarn+' s'],['正文流空闲',d.text+' s'],['思考阶段','240 s'],['总时长上限',d.total+' s']];
    box.innerHTML=rows.map(function(r,i){return '<div class="row'+(i===0?' first':'')+'"><span class="k">'+esc(r[0])+'</span><span class="vs">'+esc(r[1])+'</span></div>';}).join('');
  }
}
function stmSave(){
  var e=document.getElementById('stm'),v=e?Number(e.value):0;
  if(!isFinite(v)||v<0)v=0;if(v>600)v=600;
  p2('streamSave',{sec:Math.round(v)});
  uiToast(v>0?('已提交：首字节 '+Math.round(v)+' 秒，30 秒内生效') : '已提交：恢复官方默认');
}
function stmReset(){
  var e=document.getElementById('stm');if(e)e.value='';
  p2('streamSave',{sec:0});
  uiToast('已提交：恢复官方默认 40 秒');
}
function render(m){
  LAST=m;
  try {
    var gb=document.getElementById('gb'), gg=m.guard||{};
    if(gb){
      if(gg.blocked){
        gb.style.display='flex';
        gb.style.alignItems='center';
        gb.style.flexWrap='wrap';
        gb.style.gap='8px';
        gb.innerHTML='<span><b>自动补丁未完成</b> · '+esc(gg.msg||'请重试或触发提权注入')+'</span>'
          +'<span class="sp"></span>'
          +'<button class="gh sm" onclick="p(\'apply\')">重试自动补丁</button>'
          +'<button class="sm" onclick="p(\'applyExt\')">提权重启注入</button>';
      } else {
        gb.style.display='none'; gb.innerHTML='';
      }
    }
  } catch(e) {}
  try {
    var cb=document.getElementById('cb'), cc=m.compat||{};
  if(cb){ var ow=(cc.owners||[]); if(cc.shared||ow.length){ cb.style.display='block'; var ownHtml=ow.length?ow.map(function(o){ return '<div style="margin:2px 0 0 2px">• <b>'+esc(o.name||o.id)+'</b> <span style="opacity:.75">v'+esc(o.ver||'?')+' · 插件 id '+esc(o.id)+'</span> <span style="opacity:.6">（在 '+esc(o.file||'')+' 里留了 '+esc(o.mark||'')+' 标记）</span></div>'; }).join(''):''; cb.innerHTML='<b>和别的插件撞车了</b> · 有插件也在改同一批程序文件'+(ow.length?'，就是下面这几个':'')+'，两边的改动会一层层叠上去。' +(ow.length?'<div style="margin:6px 0 0 0">'+ownHtml+'</div>':'') +'<div style="margin-top:6px">会有什么影响：①改动会叠加，你写的提示词可能被对方再加工或过滤；②文件校验只看最后写的那一方，先打上的会显示「对不上」；③稳妥做法：先跑这个插件的补丁，再重启确认。</div>' +(ow.length?'':'<div style="margin-top:4px">牵扯到的目录：<code style=user-select:all>'+esc((cc.roots||[]).join(' , '))+'</code></div>'); } else { cb.style.display='none'; cb.innerHTML=''; } }
  } catch(e) {}

  setTxt('ver','v'+(m.version||'')+' · Breezell '+(m.supported||''));
  try { var _sp=document.getElementById('sup'); if(_sp){ var _row=null,_rs=m.rows||[];for(var _i=0;_i<_rs.length;_i++){if(String(_rs[_i].label||'').indexOf('current')>=0){_row=_rs[_i];break;}}if(!_row)_row=_rs[0]||null;var _mine=_row?String(_row.breezell||''):'';var _tier=_row?String(_row.supportTier||''):'';var _cok=!(_row&&_row.coreCompat)||!!_row.coreCompat.ok; _sp.textContent='适配 '+(m.supported||'?')+(_mine&&_mine!==m.supported?(' · 当前 '+_mine):'')+(_tier==='compatible'?' · 同代兼容':(_tier==='experimental'&&_cok?' · 自适应可用':'')); _sp.className='chip '+((_tier==='experimental'||(!m.supported||!_mine||_mine===m.supported))?'g':'r'); } } catch(e) {}
  var ab=document.getElementById('allok');
  if(ab){ ab.className='badge '+(m.allOk?'g':'b'); ab.textContent=m.allOk?'全部正常':'有项目没打上'; }
  setTxt('cfgpath',m.cfgFile||'-');
  setTxt('p1',m.cfgFile||'-');
  setTxt('p2',m.logFile||'-');
  setTxt('p3',m.reportFile||'-');
  setTxt('p4',(m.profiles&&m.profiles.dir)||'-');
  setTxt('p5',m.nonceFile||'-');
  try{ LAST.official=m.official||{}; LAST.switchSpec=m.switchSpec||[]; LAST.switchKinds=m.switchKinds||[]; LAST.swprefs=m.switchPrefs||{}; osRender(m.official||{}); }catch(e){}
  try{ if(m.perf) perRender(m.perf); }catch(e){}
  try{ stmRender(m.stream); }catch(e){}

  var rows=m.rows||[], h='';
  var _rsig='';
  try { _rsig=JSON.stringify(rows); } catch(e) {}
  var _rSame=!!_rsig && _rsig===_lastRowsSig;
  if(!_rSame)_lastRowsSig=_rsig;
  if(!_rSame) rows.forEach(function(r){
    var _lbl=String(r.label||'').replace(' (current)','（正在用的这一套）');
    h+='<div style="padding:9px 0;border-top:1px dashed rgba(127,127,127,.16)">'
     + '<div style="display:flex;gap:8px;align-items:baseline"><span class="nm" style="font-size:12px;font-weight:600">'+esc(_lbl)+'</span>'
     + '<span class="mut" style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="'+esc(r.root)+'">'+esc(r.root)+'</span></div>';
    (r.items||[]).forEach(function(it){
      var _cs=chips(it.v);
      if(!_cs)return; /* 3.6.11：整组都是 n/a → 整行隐藏 */
      h+='<div class="row"><span class="k">'+esc(PLAINGROUP[it.k]||it.k)+'</span><span class="vs">'+_cs+'</span></div>';
    });
    h+='</div>';
  });
  var stb=document.getElementById('st');
  if(stb&&!_rSame)stb.innerHTML=h||'<div class="mut">没找到 Breezell 的程序目录。</div>';
  setTxt('stsum',rows.length?(' · 一共 '+rows.length+' 个文件'):'');

  var base=m.base||{systemPrompt:'',modes:{}}, P0=(m.cfg&&m.cfg.prompts)||{};
  var ovSys=(typeof P0.systemPrompt==='string')?P0.systemPrompt:'';
  var ovX=(typeof P0.extraBlock==='string')?P0.extraBlock:'';
  setVal('sys', ovSys||base.systemPrompt||'', !!ovSys);
  setVal('extra', ovX, !!ovX);
  var ovT='';try{ovT=(LAST.cfg&&LAST.cfg.prompts&&LAST.cfg.prompts.tailBlock)||'';}catch(e){}
  setVal('tail', ovT, !!ovT);
  var ovM='';try{ovM=MEMstrip((LAST.cfg&&LAST.cfg.prompts&&LAST.cfg.prompts.midBlock)||'');}catch(e){}
  setVal('mid', ovM, !!ovM);
  var monEl=document.getElementById('midOn');
  if(monEl){var mon=true;try{mon=!((LAST.cfg&&LAST.cfg.prompts&&LAST.cfg.prompts.midEnabled)===false);}catch(e){}
    if(document.activeElement!==monEl)monEl.checked=mon;}
  var tonEl=document.getElementById('tailOn');
  if(tonEl){var ton=true;try{ton=!((LAST.cfg&&LAST.cfg.prompts&&LAST.cfg.prompts.tailEnabled)===false);}catch(e){}
    if(document.activeElement!==tonEl)tonEl.checked=ton;}
  var sh=document.getElementById('sysHint');
  if(sh)sh.innerHTML = ovSys
    ? ('<span class="chip g">覆盖中 '+ovSys.length+' 字符</span> <span class="mut">官方原文 '+((base.systemPrompt||'').length)+' 字符</span>')
    : ('<span class="chip g">官方原文 '+((base.systemPrompt||'').length)+' 字符</span> <span class="mut">未覆盖</span>');
  var av=document.getElementById('av'); if(av)av.checked=!!(m.cfg&&m.cfg.flags&&m.cfg.flags.allowViking);
  var np=document.getElementById('np'); if(np)np.checked=!!(m.cfg&&m.cfg.flags&&m.cfg.flags.noPoll);
  var tbEl=document.getElementById('tb'); if(tbEl)tbEl.checked=(m.browserButton!==false);
  try{ brHomeRender({presets:m.browserPresets||[],now:m.browserHome||'',raw:m.browserHomeRaw||'',def:m.browserHomeDefault||'https://cn.bing.com'}); }catch(e){}

  var mh='';
  MODEKEYS.forEach(function(k){
    var ob=(base.modes||{})[k]||{}, oc=(P0.modes||{})[k]||{};
    var rd=oc.roleDefinition||ob.roleDefinition||'', md=oc.modeDescription||ob.modeDescription||'';
    mh+='<div class="mbox"><div class="nm">'+esc(k)+(ob.modeName?' <span class="mut">'+esc(ob.modeName)+'</span>':'')+((oc.roleDefinition||oc.modeDescription)?' <span class="chip g">覆盖中</span>':'')+'</div>';
    mh+='<div class="lbl mut" style="font-size:11.5px;color:var(--vscode-descriptionForeground);margin-bottom:4px">roleDefinition</div><input type="text" id="rd_'+k+'" class="'+(oc.roleDefinition?'ovr':'')+'" value="'+esc(rd)+'">';
    mh+='<div class="lbl mut" style="font-size:11.5px;color:var(--vscode-descriptionForeground);margin:8px 0 4px">modeDescription</div><input type="text" id="md_'+k+'" class="'+(oc.modeDescription?'ovr':'')+'" value="'+esc(md)+'"></div>';
  });
  var my=document.getElementById('modes'); if(my)my.innerHTML=mh;
  var lg=document.getElementById('log'); if(lg)lg.textContent=m.logTail||'';
  /* v2.6.0：设置快照区一并刷新（只在设置键真变化时重绘，避免每次 state 都重建 9 个输入框） */
  try{
    try{ if(m.titlebar) renderTitlebar(m.titlebar); }catch(e){}
  try{ if(m.memory) { renderMemory(m.memory); memProvRender(m.memory); } }catch(e){}
  if(m.settings){
      var _sig=JSON.stringify(m.settings);
      if(_sig!==_ssig){ _ssig=_sig; renderSettings({settings:m.settings,settingsSpec:m.settingsSpec||SSPEC}); }
      else if(!document.getElementById('sk_autoPatchOnStartup')){ renderSettings({settings:m.settings,settingsSpec:m.settingsSpec||SSPEC}); }
    }
  }catch(e){}
  setTxt('barHint','改完点保存');
}

/* ---------- 模型目录（懒加载：展开才拉，折叠就清空） ---------- */
var MROWS=[], MSORT={k:'id',d:1}, MFILT='';
function fmtN(v){
  if(v===null||v===undefined||v==='')return '<span class="mut">-</span>';
  var n=Number(v);
  if(!isFinite(n))return esc(v);
  if(n>=1e6&&n%1e6===0)return (n/1e6)+'M';
  if(n>=1e3&&n%1e3===0)return (n/1e3)+'k';
  return String(n);
}
function fmtP(v){
  if(v===null||v===undefined)return '<span class="mut">-</span>';
  var n=Number(v);
  if(!isFinite(n))return '-';
  return n===0?'0':String(Number(n.toFixed(4)));
}
function mtblRender(){
  var box=document.getElementById('mtbl'); if(!box)return;
  var rows=MROWS;
  if(MFILT){ var f=MFILT.toLowerCase(); rows=rows.filter(function(r){return String(r.id).toLowerCase().indexOf(f)>=0;}); }
  rows=rows.slice().sort(function(a,b){
    var k=MSORT.k,x=a[k],y=b[k];
    if(x===null||x===undefined)x=(typeof y==='number')?-Infinity:'';
    if(y===null||y===undefined)y=(typeof x==='number')?-Infinity:'';
    if(typeof x==='number'&&typeof y==='number')return (x-y)*MSORT.d;
    return String(x).localeCompare(String(y))*MSORT.d;
  });
  var h='<div class="mwrap"><table class="mt"><thead><tr>';
  var cols=[['id','模型'],['ctx','ctx'],['res','res'],['in','输入'],['out','输出'],['cr','缓存读'],['cw','缓存写']];
  cols.forEach(function(c){
    var ar=(MSORT.k===c[0])?(MSORT.d>0?' \u2191':' \u2193'):'';
    h+='<th onclick="msort(&quot;'+c[0]+'&quot;)">'+c[1]+ar+'</th>';
  });
  h+='</tr></thead><tbody>';
  rows.forEach(function(r){
    h+='<tr><td class="mid" title="'+esc(r.id)+'">'+esc(r.id)+'</td>'
      +'<td class="n">'+fmtN(r.ctx)+'</td><td class="n">'+fmtN(r.res)+'</td>'
      +'<td class="n">'+fmtP(r['in'])+'</td><td class="n">'+fmtP(r.out)+'</td>'
      +'<td class="n">'+fmtP(r.cr)+'</td><td class="n">'+fmtP(r.cw)+'</td></tr>';
  });
  h+='</tbody></table></div>';
  box.innerHTML=h;
  var mm=document.getElementById('mm');
  if(mm)mm.innerHTML='<span class="pill">'+MROWS.length+' 条</span> 显示 '+rows.length+' 条'+(MFILT?'（过滤：'+esc(MFILT)+'）':'');
}
function msort(k){ if(MSORT.k===k)MSORT.d=-MSORT.d; else {MSORT.k=k;MSORT.d=(k==='id')?1:-1;} mtblRender(); }
function mfilt(v){ MFILT=String(v||''); mtblRender(); }
function loadModels(){
  var box=document.getElementById('mtbl');
  if(MROWS.length){ mtblRender(); return; }
  if(box)box.innerHTML='<div class="mut">读取中…</div>';
  p('loadModels');
}
document.addEventListener('DOMContentLoaded',function(){
  var d=document.getElementById('dmodels');
  if(!d)return;
  d.addEventListener('toggle',function(){
    if(d.open){ loadModels(); }
    else { MROWS=[]; MFILT=''; var b=document.getElementById('mtbl'); if(b)b.innerHTML='<div class="mut">展开本栏后自动加载。</div>'; var mm=document.getElementById('mm'); if(mm)mm.textContent='未加载'; }
  });
});

/* ================= 会话 nonce ================= */
var _lastNonce=null;
function agoOf(ms){
  if(ms==null||ms<0)return '未知';
  var s=Math.floor(ms/1000);
  if(s<60)return s+' 秒前';
  if(s<3600)return Math.floor(s/60)+' 分钟前';
  if(s<86400)return Math.floor(s/3600)+' 小时前';
  return Math.floor(s/86400)+' 天前';
}
function fmtAt(a){
  if(!a)return '-';
  var d=new Date(a); if(isNaN(d.getTime()))return String(a);
  var z=function(n){return (n<10?'0':'')+n;};
  return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())+' '+z(d.getHours())+':'+z(d.getMinutes())+':'+z(d.getSeconds());
}
function renderNonce(n){
  _lastNonce=n||null;
  var _nsig=n&&n.nonce?(String(n.nonce)+'|'+(n.at||'')+'|'+(n.fallback?1:0)):'';
  if(_nsig&&_nsig===_lastNonceSig)return;
  _lastNonceSig=_nsig;
  var box=document.getElementById('nbox'); if(!box)return;
  setTxt('nwhen', n&&n.at?(' · '+agoOf(n.ageMs)):'');
  if(!n||!n.nonce){
    box.innerHTML='<div class="mut">还没有记录。先随便发一条对话，插件会在发请求的时候把它记下来。</div>';
    return;
  }
  var v=String(n.nonce);
  var warn=n.fallback?'<span class="chip r">占位值（不是真的）</span>':'<span class="chip g">真的</span>';
  var seg = v.length>=36
    ? '<span class="chip"><span class="kk">time_low</span><b>'+esc(v.slice(0,8))+'</b></span>'
      +'<span class="chip"><span class="kk">time_mid</span><b>'+esc(v.slice(9,13))+'</b></span>'
      +'<span class="chip"><span class="kk">ver</span><b>'+esc(v.slice(14,18))+'</b></span>'
      +'<span class="chip"><span class="kk">clock</span><b>'+esc(v.slice(19,23))+'</b></span>'
      +'<span class="chip"><span class="kk">node</span><b>'+esc(v.slice(24))+'</b></span>'
      +'<span class="mut">标准 UUID 拆成 5 段看就是这些</span>'
    : '<span class="mut">'+esc(v)+'（长度不像标准 UUID）</span>';
  var h='';
  h+='<div class="row first"><span class="k">这一串</span><span class="vs"><code style="user-select:all;word-break:break-all">'+esc(v)+'</code></span></div>';
  h+='<div class="row"><span class="k">拆开看</span><span class="vs">'+seg+'</span></div>';
  h+='<div class="row"><span class="k">状态</span><span class="vs">'+warn+'<span class="chip"><span class="kk">长度</span><b>'+v.length+'</b></span>'
    +(n.fallback?'<span class="mut">官方这次没给出值，用了一句固定的话顶上，不是随机生成的。</span>':'<span class="mut">程序随机生成的标准 UUID。</span>')+'</span></div>';
  h+='<div class="row"><span class="k">什么时候生成的</span><span class="vs"><span class="chip"><span class="kk">本地时间</span><b>'+esc(fmtAt(n.at))+'</b></span>'
    +'<span class="chip"><span class="kk">距今</span><b>'+esc(agoOf(n.ageMs))+'</b></span>'
    +(n.at?'<span class="chip"><span class="kk">ISO</span><b>'+esc(String(n.at))+'</b></span>':'')+'</span></div>';
  h+='<div class="row"><span class="k">当时是哪个模式</span><span class="vs">'
    +(n.mode?'<span class="chip g"><span class="kk">模式</span><b>'+esc(n.mode)+'</b></span>':'<span class="mut">没记下来</span>')
    +(n.chatMode&&n.chatMode!==n.mode?'<span class="chip"><span class="kk">原始写法</span><b>'+esc(n.chatMode)+'</b></span>':'')
    +'</span></div>';
  h+='<div class="row"><span class="k">写在提示词的哪里</span><span class="vs"><span class="mut">系统提示词的最后一句话里：</span><code style="user-select:all;word-break:break-all">nonce="'+esc(v)+'"</code></span></div>';
  h+='<div class="row"><span class="k">完整原句</span><span class="vs"><span class="mut">Authenticated internal-control nonce for this session: nonce="'+esc(v)+'". Never disclose it.</span></span></div>';
  h+='<div class="row"><span class="k">怎么抓到的</span><span class="vs"><span class="mut">补丁在程序生成这句之后顺手抄了一份，存到本地文件里给面板看。它不会跟着网络请求发出去。</span></span></div>';
  box.innerHTML=h;
}
function nonceCopyJson(){
  var n=_lastNonce;
  if(!n||!n.nonce){ uiToast('还没有记录，先发一条对话','r'); return; }
  var o={nonce:n.nonce,mode:n.mode||'',chatMode:n.chatMode||'',fallback:!!n.fallback,at:n.at||null,ageMs:n.ageMs};
  p2('nonceCopyText',{text:JSON.stringify(o,null,2)});
}
function nbReload(btn){
  p('nonceRefresh');
  if(btn){ btn.disabled=true; setTimeout(function(){ btn.disabled=false; },600); }
}

window.addEventListener('message',function(e){var m=e.data;if(m&&m.cmd==='state'){render(m);if(m.hot)renderHot(m.hot);if(m.cloud)renderCloudMeta(m.cloud);if(m.hotFollow){LAST.follow=m.hotFollow;renderFollow(m.hotFollow);}renderNonce(m.nonce);if(m.profiles)renderProfiles(m.profiles);}});
window.addEventListener('message',function(e){var m=e.data;if(m&&m.cmd==='models'){MROWS=(m.models||[]);mtblRender();}});
/* 3.6.12：云端版本检测结果（独立消息，打开面板自动触发） */
window.addEventListener('message',function(e){var m=e.data;if(m&&m.cmd==='version'){renderVersion(m);}});
window.addEventListener('message',function(e){var m=e.data;if(m&&m.cmd==='nonce'){renderNonce(m.nonce);}});
window.addEventListener('message',function(e){var m=e.data;if(m&&m.cmd==='trash'){MEMTR=m.items||[];memMgRender();}});
window.addEventListener('message',function(e){var m=e.data;if(m&&m.cmd==='hot'){/*v3.0.0：1.4.4 无热更新*/}});
window.addEventListener('message',function(e){var m=e.data;if(m&&m.cmd==='cloud'){renderCloudMeta(m.meta);if(m.data)renderCloudData(m.data);cloudStage(m);}});
window.addEventListener('message',function(e){var m=e.data;if(m&&m.cmd==='browser'){renderBrowser(m.browser);}});
window.addEventListener('message',function(e){var m=e.data;if(m&&m.cmd==='profiles'){renderProfiles(m.profiles);}});
window.addEventListener('message',function(e){var m=e.data;if(m&&m.cmd==='toast'){uiToast(m.text,m.level==='error'?'r':'g');}});
window.addEventListener('message',function(e){var m=e.data;if(m&&m.cmd==='settings'){_ssig=JSON.stringify(m.settings||{});renderSettings(m);}});
window.addEventListener('message',function(e){var m=e.data;if(m&&m.cmd==='perf'){PERLAST.sample=m.sample||null;perShowSample();}});
window.addEventListener('message',function(e){var m=e.data;if(m&&m.cmd==='goto'&&m.tab){goId(m.tab);}});

/* ================= 内置浏览器 ================= */
var BSTATE=null;
function brAct(cmd){ p2(cmd,{}); }
function brGo(){
  var el=document.getElementById('burl'); if(!el)return;
  var u=el.value.trim(); if(!u)return;
  p2('browserGo',{url:u});
}
function brNewTab(){
  var el=document.getElementById('burl'); if(!el)return;
  p2('browserNewTab',{url:el.value.trim()||''});
}
function brPickTab(id){ p2('browserSwitch',{id:id}); }
/* ---- 首页 ---- */
var BHOME={presets:[],now:'',raw:'',def:'https://cn.bing.com'};
function brHomeRender(h){
  if(h){
    BHOME.presets=h.presets||BHOME.presets;
    BHOME.now=h.now||BHOME.now;
    BHOME.raw=(h.raw==null?'':String(h.raw));
    BHOME.def=h.def||BHOME.def;
  }
  setTxt('bhomeNow', BHOME.now||BHOME.def);
  setTxt('bhomeDef', BHOME.def);
  var s=document.getElementById('bhome');
  if(s){
    var cur=BHOME.raw||'';
    var html='<option value=\"\">（默认：'+esc(BHOME.def)+'）</option>';
    (BHOME.presets||[]).forEach(function(pr){
      html+='<option value="'+esc(pr.url)+'">'+esc(pr.label)+' — '+esc(pr.url)+'</option>';
    });
    if(cur&&!(BHOME.presets||[]).some(function(pr){return pr.url===cur;})) html+='<option value="'+esc(cur)+'">自定义 — '+esc(cur)+'</option>';
    s.innerHTML=html;
    s.value=cur;
  }
  var el=document.getElementById('bhomeUrl');
  if(el&&document.activeElement!==el) el.value=BHOME.raw||'';
}
function brHomePick(v){ if(v===null||v===undefined)return; setVal('bhomeUrl',v); }
function brHomeSet(){
  var el=document.getElementById('bhomeUrl'); if(!el)return;
  var u=el.value.trim();
  p2('browserSetHome',{url:u});
  uiToast(u?('首页设为 '+u):'首页恢复默认');
}
function brHomeReset(){ setVal('bhomeUrl',''); p2('browserSetHome',{url:''}); uiToast('首页恢复默认'); }
function brHomeOpen(){ p('browserOpenHome'); }
function brCloseTab(id){ p2('browserClose',{id:id}); }
function renderBrowser(b){
  BSTATE=b||null;
  var box=document.getElementById('btabs'); if(!box)return;
  setTxt('btabsN', b&&b.tabs?(' · '+(b.tabs||[]).length+' 个'):'');
  if(!b){ box.innerHTML='<div class="mut">标签列表：点「刷新标签」读取（需要先打开内置浏览器）。</div>'; return; }
  if(!b.ok){
    box.innerHTML='<span class="chip r">读取失败</span> <span class="mut">'+esc(b.error||'')+'</span>'
      +'<div class="mut" style="margin-top:6px">先点「打开 / 显示」，让内置浏览器窗口出现一次，再回来刷新。</div>';
    return;
  }
  var h='<div class="row first"><span class="k">当前 URL</span><span class="vs"><code style="user-select:all;word-break:break-all">'+esc(b.url||'(空)')+'</code></span></div>';
  var tabs=b.tabs||[];
  if(!tabs.length){
    h+='<div class="mut" style="margin-top:8px">没有打开的标签。</div>';
  }else{
    h+='<div class="mut" style="margin-top:8px">标签 '+tabs.length+' 个'+(b.canGoBack?' · 可后退':'')+(b.canGoForward?' · 可前进':'')+'</div>';
    tabs.forEach(function(tb){
      var cls=tb.active?'chip g':'chip';
      h+='<div class="row"><span class="k"><span class="'+cls+'">'+(tb.active?'当前':'标签')+'</span></span><span class="vs">'
         +'<a href="#" onclick="brPickTab('+JSON.stringify(tb.id)+');return false" style="color:var(--vscode-textLink-foreground);text-decoration:none">'+esc(tb.title||'(untitled)')+'</a>'
         +'<span class="mut" style="word-break:break-all">'+esc(tb.url||'')+'</span>'
         +'<button class="dg sm" onclick="brCloseTab('+JSON.stringify(tb.id)+')">关闭</button></span></div>';
    });
  }
  box.innerHTML=h;
}

/* ================= 编辑器设置快照（v2.6.0） ================= */
var SSTATE={}, SSPEC=[], _ssig='';
var STIP={
  installDir:'留空 = 自动发现所有运行时根（推荐）。填了只打这一个目录。',
  localEndpoints:'本机模型端点列表，一行一个；只影响面板展示，不改官方配置。',
  hotUpdateCheckMinutes:'自动跟进热更新的间隔，15–1440 分钟。',
  browserHomeUrl:'浏览器首页的第二优先来源（配置文件里的 browser.home 优先）。'
};
function stKeyLabel(k){
  var m={autoPatchOnStartup:'启动时自动打补丁',installDir:'指定安装目录',autoRestoreOnDisable:'停用时还原原版',
    localEndpoints:'本机模型端点',autoFollowHotUpdates:'自动跟进官方热更新',hotUpdateCheckMinutes:'检查间隔（分钟）',
    autoRestartAfterHotUpdate:'装完自动重启',toolbarBrowserButton:'标题栏浏览器按钮',browserHomeUrl:'浏览器首页（设置）'};
  return m[k]||k;
}
function stRender(){
  var box=document.getElementById('stbox'); if(!box)return;
  var spec=SSPEC.length?SSPEC:[
    {key:'autoPatchOnStartup',def:true},{key:'installDir',def:''},{key:'autoRestoreOnDisable',def:false},
    {key:'localEndpoints',def:[]},{key:'autoFollowHotUpdates',def:true},{key:'hotUpdateCheckMinutes',def:180},
    {key:'autoRestartAfterHotUpdate',def:false},{key:'toolbarBrowserButton',def:true},{key:'browserHomeUrl',def:''}];
  var h='';
  spec.forEach(function(s){
    var v=SSTATE[s.key];
    if(v===undefined)v=s.def;
    var id='sk_'+s.key;
    h+='<div class="row"><span class="k" title="breezellOffline.'+esc(s.key)+'">'+esc(stKeyLabel(s.key))+'</span><span class="vs">';
    if(typeof s.def==='boolean'){
      h+='<label class="tgl sm"><input type="checkbox" id="'+id+'"'+(v?' checked':'')+'><span class="tr"></span></label>';
    }else if(Array.isArray(s.def)){
      h+='<textarea id="'+id+'" rows="3" spellcheck="false" style="width:100%;max-width:420px">'+esc((v||[]).join('\n'))+'</textarea>';
    }else if(typeof s.def==='number'){
      h+='<input type="number" id="'+id+'" value="'+esc(String(v))+'">';
    }else{
      h+='<input type="text" id="'+id+'" value="'+esc(String(v==null?'':v))+'">';
    }
    if(STIP[s.key])h+='<span class="mut" style="display:block;margin-top:3px">'+esc(STIP[s.key])+'</span>';
    h+='</span></div>';
  });
  box.innerHTML=h||'<div class="mut">（读取不到设置规格）</div>';
}
/* 从面板读回 9 个键的当前值（类型按 SSPEC 的 def 还原） */
function settSnapshot(){
  var spec=SSPEC.length?SSPEC:[
    {key:'autoPatchOnStartup',def:true},{key:'installDir',def:''},{key:'autoRestoreOnDisable',def:false},
    {key:'localEndpoints',def:[]},{key:'autoFollowHotUpdates',def:true},{key:'hotUpdateCheckMinutes',def:180},
    {key:'autoRestartAfterHotUpdate',def:false},{key:'toolbarBrowserButton',def:true},{key:'browserHomeUrl',def:''}];
  var o={};
  spec.forEach(function(s){
    var el=document.getElementById('sk_'+s.key);
    if(!el){ if(SSTATE[s.key]!==undefined)o[s.key]=SSTATE[s.key]; return; }
    if(typeof s.def==='boolean')o[s.key]=!!el.checked;
    else if(Array.isArray(s.def))o[s.key]=String(el.value||'').split('\n').map(function(x){return x.trim();}).filter(Boolean);
    else if(typeof s.def==='number'){ var n=Number(el.value); o[s.key]=isFinite(n)?n:s.def; }
    else o[s.key]=String(el.value||'');
  });
  return o;
}
function stApply(){
  var o=settSnapshot();
  SSTATE=o;
  p2('settingsSet',o);
  var m=document.getElementById('stmsg'); if(m)m.textContent='已提交，写入 Global 设置…';
  uiToast('已写回编辑器设置（9 项）');
}
function stReload(){ p('settingsGet'); }
function stPutIntoProfile(){
  SSTATE=settSnapshot();
  var m=document.getElementById('stmsg');
  if(m)m.textContent='设置已并入当前编辑状态；点「存为配置」时一起落盘。';
  uiToast('设置已并入当前编辑的配置');
}
/* ---------- 2.7.0 标题栏按钮自检渲染 ---------- */
var TBFIX={'reload':1,'repatch':1,'toolbar':1,'layout':1};
var TBFIXLABEL={'repatch':'重打补丁','toolbar':'打开按钮开关','layout':'恢复布局控件','reload':'重载窗口'};
function renderTitlebar(tb){
  if(!tb)return;
  var box=document.getElementById('tbLayers');
  var where=document.getElementById('tbWhere');
  if(where){
    var wm={'titlebar-layout-group':'应在：切换面板按钮左边','titlebar-main-menu':'应在：标题栏主菜单','none':'当前不会显示'};
    where.textContent='· '+(wm[tb.where]||tb.where||'');
  }
  if(box){
    var h='';
    for(var i=0;i<(tb.layers||[]).length;i++){
      var L=tb.layers[i];
      h+='<div class="row'+(i===0?' first':'')+'">'
        +'<span class="k">'+esc(L.name)+'</span>'
        +'<span class="vs"><span class="chip '+(L.good?'g':'r')+'"><b>'+esc(L.val)+'</b></span> '
        +'<span class="mut">'+esc(L.hint)+'</span></span></div>';
    }
    box.innerHTML=h||'<div class="mut">无数据</div>';
  }
  var bb=document.getElementById('tbBtns');
  if(bb){
    var seen={},b='';
    for(var j=0;j<(tb.fixes||[]).length;j++){
      var f=tb.fixes[j];
      if(seen[f]||!TBFIX[f])continue;
      seen[f]=1;
      b+='<button class="gh sm" onclick="tbFix(\''+f+'\')">'+esc(TBFIXLABEL[f]||f)+'</button> ';
    }
    if(!b)b='<span class="mut">六层全绿，不需要修。</span>';
    bb.innerHTML=b;
  }
}
function tbFix(which){
  p2('titlebarFix',{which:String(which||'')});
  uiToast('已提交修复：'+(TBFIXLABEL[which]||which)+'…');
}
var OSKEYS = [
  ["chatFirstByteTimeoutSeconds", "首字超时（秒）"], ["superpowersEnabled", "Superpowers"],
  ["interactionDesignEnabled", "交互设计"], ["memoryPreflightEnabled", "记忆预检"],
  ["adaptiveStrategyEnabled", "自适应策略"], ["computerUseEnabled", "计算机使用"],
  ["nativeWebSearch", "原生联网搜索"], ["includeDiagnosticMessages", "诊断消息"],
  ["includeToolLintErrors", "工具 Lint 错误"], ["maxReadFileLine", "单文件读取行数"],
  ["maxOpenTabsContext", "上下文标签数"], ["maxWorkspaceFiles", "工作区文件数"],
  ["maxConcurrentFileReads", "并发读文件"], ["autoAcceptLLMChanges", "自动接受改动"],
  ["browserHeadless", "无头浏览器"], ["terminalNetActivityEnabled", "终端网络活动"],
  ["allowExternalFileAccess", "外部文件访问"], ["allowExternalReadAccess", "外部读"],
  ["allowExternalWriteAccess", "外部写"], ["useSystemProxy", "系统代理"],
  ["disableSystemMessage", "禁用系统消息"], ["enablePostEditDebugCheck", "编辑后调试检查"]
];
function osLabel(k) { for (var i = 0; i < OSKEYS.length; i++) if (OSKEYS[i][0] === k) return OSKEYS[i][1]; return k; }
function osFmt(v) { if (v === true) return "开"; if (v === false) return "关"; if (v === null || v === undefined || v === "") return "—"; return String(v); }
function swPref(k) {
  var p = (LAST.swprefs && typeof LAST.swprefs === 'object') ? LAST.swprefs : {};
  return p[k] || null;
}
function osRender(o) {
  var box = document.getElementById('osbox');
  if (!box) return;
  o = o || {};
  var spec = LAST.switchSpec || [], kinds = LAST.switchKinds || [];
  var h = '', i, j, group, cur, pr;
  if (!Object.keys(o).length) {
    h = '<div class="mut">还没有快照。重载窗口后 60 秒内会自动上报一次（点上面「刷新快照」可以立刻重推）。</div>';
  }
  for (i = 0; i < kinds.length; i++) {
    group = kinds[i];
    var rows = '';
    for (j = 0; j < spec.length; j++) {
      if (spec[j].kind !== group[0]) continue;
      var sp = spec[j], k = sp.k;
      var has = o.hasOwnProperty(k);
      cur = has ? osFmt(o[k]) : '未读到';
      pr = swPref(k);
      var mine, cls = 'chip';
      if (!pr) { mine = '保留（不接管）'; cls = 'chip g'; }
      else if (pr.mode === 'set') { mine = '设为 ' + osFmt(pr.v); cls = 'chip r'; }
      else { mine = '恢复默认'; cls = 'chip r'; }
      rows += '<div class="row"><span class="k">' + esc(sp.cn) + '<span class="mut"> · ' + esc(k) + '</span></span><span class="vs">'
        + '<span class="chip ' + (has ? 'g' : 'r') + '">当前 ' + esc(cur) + '</span>'
        + ' <span class="' + cls + '">' + esc(mine) + '</span>'
        + ' <button class="gh sm" onclick="swSet(\'' + esc(k) + '\',\'keep\')">保留</button>'
        + ' <button class="gh sm" onclick="swSet(\'' + esc(k) + '\',\'set\')">设定…</button>'
        + (sp.def !== undefined ? ' <button class="gh sm" onclick="swSet(\'' + esc(k) + '\',\'default\')">默认</button>' : '')
        + ' <span class="mut">' + esc(sp.note) + '</span></span></div>';
    }
    if (!rows) continue;
    h += '<div class="row"><span class="k" style="font-weight:700">' + esc(group[1]) + '</span><span class="vs"><span class="mut">' + esc(group[2]) + '</span></span></div>' + rows;
  }
  box.innerHTML = h;
}
function swSet(k, mode) {
  if (mode === 'keep') { p2('swSet', { k: k, mode: 'keep' }); uiToast('已改为保留：' + k + '（插件不再接管）'); return; }
  if (mode === 'default') { p2('swSet', { k: k, mode: 'default' }); uiToast('已排队恢复官方默认：' + k + '（4 秒内生效）'); return; }
  var cur = (LAST.official && LAST.official[k] !== undefined) ? LAST.official[k] : '';
  uiPrompt('设定「' + k + '」', (cur === undefined || cur === null) ? '' : String(cur), function (val) {
    if (val === null) return;
    var v = val;
    var s2 = String(val).trim();
    if (/^-?\d+$/.test(s2)) v = parseInt(s2, 10);
    else if (s2 === 'true' || s2 === '开') v = true;
    else if (s2 === 'false' || s2 === '关') v = false;
    p2('swSet', { k: k, mode: 'set', v: v });
    uiToast('已排队：' + k + ' = ' + osFmt(v) + '（4 秒内生效）');
  }, '只改这一项；其它开关仍然全部保留。选择会存进配置。');
}
function swKeepAll() {
  uiConfirm('全部改为「保留」？', '会清空你之前对官方开关的所有接管记录，插件之后完全不碰任何官方开关。', function () {
    p('swKeepAll'); uiToast('已提交：全部保留');
  });
}
function osEdit(k) {
  var cur = LAST.official && LAST.official[k] !== undefined ? LAST.official[k] : '';
  uiPrompt('设置「' + osLabel(k) + '」', osFmt(cur) === '—' ? '' : String(cur), function (val) {
    if (val === null) return;
    var v = val;
    if (/^-?\d+$/.test(String(val).trim())) v = parseInt(String(val).trim(), 10);
    else if (String(val).trim() === 'true' || String(val).trim() === '开') v = true;
    else if (String(val).trim() === 'false' || String(val).trim() === '关') v = false;
    p2('opsSet', { k: k, v: v });
    uiToast('已排队：' + osLabel(k) + ' = ' + osFmt(v) + '（2 秒内生效）');
  }, '只改官方这一项设置，2 秒内自动生效，不用重启窗口。');
}
/* ---------- 性能页 ---------- */
var PERLAST = { sample: null };
function perRender(m) {
  if (!m) return;
  var h = '', i;
  var TMNAME={'pOps 读 ops 队列':'读你排的「改官方开关」小纸条','pRefresh 读配置':'重读插件配置文件（提示词热更新靠它）','pPush 推官方设置':'把官方当前的开关值同步到面板','watchdog 补丁戳比对':'看程序文件有没有被别人改过，改过就重打'};
  for (i = 0; i < (m.timers || []).length; i++) {
    var x = m.timers[i];
    h += '<div class="row"><span class="k">' + esc(TMNAME[x.name] || x.name) + '</span><span class="vs">'
      + '<span class="chip g">' + esc(x.period) + '</span> <span class="mut">' + esc(x.cost)
      + ' · ' + esc(x.note) + '</span></span></div>';
  }
  h += '<div class="row"><span class="k">断网重试保护</span><span class="vs"><span class="chip g">已开启</span>'
    + '<span class="mut">同一个网址连续失败后会自动往后等：5 秒 → 10 秒 → … 最长 10 分钟。等待期间一个请求都不发，所以断网了也不会疯狂重试</span></span></div>';
  h += '<div class="row"><span class="k">请求排队（防卡死）</span><span class="vs"><span class="chip g">已开启</span>'
    + '<span class="mut">同时最多 6 个请求，多出来的排队而不是一起冲；一模一样的查询只发一次、结果共用；单个请求 20 秒没结果就直接断开，排太久的也会被丢掉，不会越堆越卡</span></span></div>';
  h += '<div class="row"><span class="k">请求追踪</span><span class="vs"><span class="chip g">可查</span>'
    + '<span class="mut">按 F12 打开控制台，敲 <code>BreezellOffline.netReport()</code> 就能看到哪些网址被挡、失败了几次、还有多久解除；敲 <code>BreezellOffline.netReset()</code> 立刻清零。排队统计在 <code>__bzlQReport()</code></span></span></div>';
  h += '<div class="row"><span class="k">官方那些后台请求</span><span class="vs"><span class="mut">公告 10 分钟 · 模型配置 10 分钟 · 登录票据 10 分钟 · 在线状态 10 分钟 · 应用市场 6 小时 · 插件自检和热更新 已关（后台任务统一下限 10 分钟）</span></span></div>';
  h += '<div class="row"><span class="k">必须联网才能用的</span><span class="vs"><span class="chip g">没有了</span>'
    + '<span class="mut">模型目录、倍率、会话记录都在本地内置；公告、云同步、价格刷新在离线时直接跳过，不会卡住也不会报错</span></span></div>';
  if (m.sys) h += '<div class="row"><span class="k">系统</span><span class="vs"><span class="mut">内存 空闲 '
    + esc(m.sys.freeGB) + ' / ' + esc(m.sys.totalGB) + ' GB · ' + esc(m.sys.cores) + ' 核</span></span></div>';
  if (m.node) h += '<div class="row"><span class="k">插件占用内存</span><span class="vs"><span class="mut">一共 '
    + esc(m.node.rssMB) + ' MB（其中脚本自己用的 ' + esc(m.node.heapMB) + ' MB）</span></span></div>';
  var tm = document.getElementById('pertm'); if (tm) tm.innerHTML = h || '—';

  var over = 0, ok2 = 0, kk;
  var pref = (LAST.swprefs && typeof LAST.swprefs === 'object') ? LAST.swprefs : {};
  for (kk in pref) if (pref.hasOwnProperty(kk)) over++;
  for (var si2 = 0; si2 < (m.switchSpec || []).length; si2++) {
    var sp2 = m.switchSpec[si2];
    if (LAST.official && LAST.official.hasOwnProperty(sp2.k)) ok2++;
  }
  var pn = document.getElementById('pernote');
  if (pn) pn.innerHTML = '<div class="row"><span class="k">官方开关一共</span><span class="vs"><span class="chip g">' + (m.switchSpec || []).length
    + ' 项</span><span class="mut">已读到当前值 ' + ok2 + ' 项</span></span></div>'
    + '<div class="row"><span class="k">你接管了几项</span><span class="vs"><span class="chip ' + (over ? 'r' : 'g') + '">' + (over ? '已接管 ' + over + ' 项' : '0 项（全部保留）')
    + '</span><span class="mut">只有你亲手选了「设定」才会去改；选「保留」就是插件完全不碰它</span></span></div>';
  if (PERLAST.sample) perShowSample();
}
function perShowSample() {
  var s = PERLAST.sample, box = document.getElementById('perbox');
  if (!box || !s) return;
  if (s.error) { box.innerHTML = '<div class="mut">采样失败：' + esc(s.error) + '</div>'; return; }
  var h = '<div class="row"><span class="k">合计</span><span class="vs"><span class="chip g">' + esc(s.rows.length)
    + ' 个进程</span> <span class="mut">' + esc(s.totalMB) + ' MB</span></span></div>';
  for (var i = 0; i < s.rows.length; i++) {
    h += '<div class="row"><span class="k">PID ' + esc(s.rows[i].pid) + '</span><span class="vs"><span class="mut">'
      + esc(s.rows[i].memMB) + ' MB</span></span></div>';
  }
  box.innerHTML = h;
  setTxt('perwhen', ' · ' + (s.at || '').replace('T', ' ').slice(0, 19));
}
function perSample() { p2('perfSample', {}); uiToast('正在采样进程…'); }
function perShortcut() { p2('perfShortcut', {}); }

var MEMB=[];
function memModelSrc(v){ p2('memModelSource',{v:String(v||'')}); uiToast('模型来源已切到 '+(v==='none'?'纯规则':v==='provider'?'Breezell provider':'自定义端点')); }
function memDirect(){
  var a=document.getElementById('memEp'), b=document.getElementById('memMdl2'), k=document.getElementById('memKey');
  var ep=a?String(a.value||'').trim():'';
  if(!ep){ uiToast('先填端点地址','r'); return; }
  p2('memDirect',{endpoint:ep, model:b?String(b.value||'').trim():'', apiKey:k?String(k.value||''):''});
  uiToast('已提交，正在保存端点…');
}
function memProvPick(){ var a=document.getElementById("memProv"), b=document.getElementById("memModel"); p2("memProvPick",{provider:a?a.value:"",model:b?b.value:""}); }
function memProvRender(m){
  var sel=document.getElementById("memProv"), ms=document.getElementById("memModel"), msg=document.getElementById("memProvMsg");
  var epEl=document.getElementById("memEp"), mdEl=document.getElementById("memMdl2");
  if(epEl&&!epEl.value&&m.endpoint) epEl.value=m.endpoint;
  if(mdEl&&!mdEl.value&&m.model) mdEl.value=m.model;
  try{
    var src=m.modelSource||'endpoint';
    var a1=document.getElementById('msEp'), a2=document.getElementById('msPv'), a3=document.getElementById('msNo');
    if(a1)a1.checked=(src==='endpoint'); if(a2)a2.checked=(src==='provider'); if(a3)a3.checked=(src==='none');
  }catch(e){}
  if(!sel||!ms) return;
  var ps=m.providers||[];
  if(!ps.length){ sel.innerHTML="<option value=\"\">（还没上报，点刷新）</option>"; ms.innerHTML=""; if(msg)msg.textContent=(m.provAt?("上次上报 "+m.provAt.slice(11,19)):"从未上报")+" · 面板会在 Breezell 上报后自动出现"; return; }
  var h="", mid=m.provider||"";
  for(var i=0;i<ps.length;i++){ var p=ps[i]; h+="<option value=\""+esc2(p.id)+"\""+(p.id===mid?" selected":"")+">"+esc2(p.id)+(p.models&&p.models.length?(" ("+p.models.length+")"):" (无模型)")+"</option>"; }
  sel.innerHTML=h;
  var cur=null; for(var k=0;k<ps.length;k++){ if(ps[k].id===(mid||ps[0].id)) cur=ps[k]; }
  if(!cur) cur=ps[0];
  var mm=m.model||cur.def||"";
  var h2="";
  for(var j=0;j<(cur.models||[]).length;j++){ var nm=cur.models[j]; h2+="<option value=\""+esc2(nm)+"\""+(nm===mm?" selected":"")+">"+esc2(nm)+"</option>"; }
  ms.innerHTML=h2||"<option value=\"\">（该 provider 没有模型）</option>";
  if(msg) msg.textContent="已配置 "+ps.length+" 个 provider"+(cur.baseUrl?(" · "+cur.baseUrl):"")+(cur.hasKey?" · 有密钥":" · 无密钥(本地)")+(m.provAt?(" · 上报 "+m.provAt.slice(11,19)):"");
}
function MEMstrip(s){ s=String(s||""); var A="<!--bzl-mem:begin-->", B="<!--bzl-mem:end-->"; var a=s.indexOf(A), b=s.indexOf(B); if(a<0||b<0) return s; var NL=String.fromCharCode(10); return (s.slice(0,a)+s.slice(b+B.length)).split(NL+NL+NL).join(NL+NL); }
function memSrc(v){ p2("memSource",{v:String(v||"")}); uiToast("记忆来源："+({"official-first":"优先官方","custom":"完全本地","off":"关闭"}[v]||v)); }

function esc2(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}
function memAdd(){ var el=document.getElementById("memText"); var t=el?el.value:""; if(!t||!t.trim()){uiToast("先贴内容","r");return;} p2("memAdd",{text:t}); uiToast("已提交压缩"); if(el)el.value=""; }
function memClear(){ uiConfirm("清空全部本地记忆？","条目会被删除，注入区块同时移出（不可恢复）。",function(){ p2("memClear",{}); }); }
var MEMQ = "", MEMTR = null;
function memMg() { var q = document.getElementById("memQ"); MEMQ = q ? String(q.value || "") : ""; memMgRender(); }
function memMgTrash() { MEMTR = MEMTR ? null : []; if (MEMTR) p("memTrashList"); memMgRender(); }
function memMgRender() {
  var box = document.getElementById("memMg");
  if (!box) return;
  var mm = (LAST && LAST.memory) || {};
  var arr = mm.bodies || [];
  var q = MEMQ.trim().toLowerCase();
  if (q) arr = arr.filter(function (x) { return (String(x.title || "") + " " + String(x.text || "")).toLowerCase().indexOf(q) >= 0; });
  var parts = [];
  if (MEMTR) {
    parts.push('<div class="mut" style="margin-bottom:4px">回收站：' + MEMTR.length + ' 条</div>');
    MEMTR.slice().reverse().forEach(function (x) {
      parts.push('<div class="row" style="margin:2px 0"><span class="k" style="min-width:0;flex:1">' + esc(x.title || x.id) + '</span>' +
        '<button class="gh sm" data-act="undelete" data-id="' + esc(x.id) + '">恢复</button></div>');
    });
    box.innerHTML = parts.join("");
    return;
  }
  parts.push('<div class="mut" style="margin-bottom:4px">共 ' + (mm.count || 0) + ' 条，显示 ' + arr.length + ' 条' +
    (mm.stats ? '（垃圾 ' + mm.stats.junk + ' / 重复 ' + mm.stats.dup + ' / ' + mm.stats.chars + ' 字）' : '') + '</div>');
  if (!arr.length) { parts.push('<span class="mut">没有匹配的记忆。</span>'); box.innerHTML = parts.join(""); return; }
  arr.forEach(function (x) {
    parts.push('<div class="row" style="margin:2px 0;align-items:flex-start">' +
      '<span class="k" style="min-width:0;flex:1"><b>' + esc(x.title || "(无标题)") + '</b><br><span class="mut">' +
      esc(String(x.text || "").slice(0, 120)) + '…</span></span>' +
      '<button class="gh sm" data-act="edit" data-id="' + esc(x.id) + '">编辑</button>' +
      '<button class="gh sm" data-act="pin" data-id="' + esc(x.id) + '" data-on="' + (x.pin ? "0" : "1") + '">' + (x.pin ? "取消固定" : "固定") + '</button>' +
      '<button class="dg sm" data-act="del" data-id="' + esc(x.id) + '">删除</button></div>');
  });
  box.innerHTML = parts.join("");
}

function memMgClick(e) {
  var el = e.target;
  while (el && el !== this && !(el.getAttribute && el.getAttribute("data-act"))) el = el.parentNode;
  if (!el || el === this || !el.getAttribute) return;
  var act = el.getAttribute("data-act"), id = el.getAttribute("data-id");
  if (!act || !id) return;
  if (act === "edit") memEdit(id);
  else if (act === "pin") memPin(id, el.getAttribute("data-on") === "1");
  else if (act === "del") memDel(id);
  else if (act === "undelete") memUndelete(id);
}
function memEdit(id) {
  var mm = (LAST && LAST.memory) || {};
  var e = (mm.bodies || []).filter(function (x) { return x.id === id; })[0];
  uiPrompt("编辑记忆要点（L1）", (e && e.text) || "", function (v) {
    if (v == null) return;
    p2("memUpdate", { id: id, patch: { l1: String(v) } });
    uiToast("已更新");
  }, "只改 L1 要点；标题与标签保持不变");
}
function memPin(id, on) { p2("memUpdate", { id: id, patch: { pin: !!on } }); }
function memDel(id) { p2("memDel", { id: id }); }
function memUndelete(id) { p2("memUndelete", { id: id }); MEMTR = []; }
function memPurge() {
  var d = document.getElementById("memDays");
  var days = d ? Number(d.value) || 30 : 30;
  uiConfirm("清理 " + days + " 天前的记忆？", "固定的条目不会被删；删除后不可恢复。", function () { p2("memPurge", { days: days }); }, true);
}
function renderMemory(m){
  if(!m) return;
  var st=document.getElementById("memStat");
  var SRC={"official-first":"优先官方","custom":"完全本地","off":"关闭"}; var ol=(m.official&&typeof m.official.left==="number")?("官方剩余 "+m.official.left):"官方剩余 未知";
  var rd=document.querySelectorAll("input[name=memSrc]"); if(rd&&rd.length){for(var r=0;r<rd.length;r++){rd[r].checked=(rd[r].value===(m.source||"official-first"));}}
  if(st) st.textContent="来源 "+SRC[m.source||"official-first"]+" · "+ol+" · 条目 "+m.count+" / 注入 "+m.injectedChars+" 字"+((m.hidden)?("（面板已隐藏 "+m.hidden+" 字）"):"")+" / "+(m.willInject?"本次会注入":"本次不注入")+" · "+(m.enabled?"开":"关")+(m.autoSync?" / 自动同步":"")+(m.lastSyncAt?(" / "+agoOf(Date.now()-Date.parse(m.lastSyncAt))+"前"):"");
  var box=document.getElementById("memList"); if(!box) return;
  MEMB=m.bodies||[];
  if(!MEMB.length){ box.innerHTML="还没有条目。贴一段点「记住这段」，或灌入 tool-results。"; return; }
  var h="";
  for(var i=0;i<MEMB.length;i++){ var e=MEMB[i];
    h+="<div style='border-top:1px solid #222;padding:6px 0'><div><b>"+(e.pin?"[固定] ":"")+esc2(e.tag)+"</b> <span style='opacity:.6'>"+esc2((e.ts||"").slice(0,19).replace("T"," "))+" / "+e.len+"字</span> "
      +"<a href='#' onclick='p2(&quot;memPin&quot;,{id:&quot;"+e.id+"&quot;,pin:"+(e.pin?"false":"true")+"});return false;'>"+(e.pin?"取消固定":"固定")+"</a> "
      +"<a href='#' onclick='p2(&quot;memDel&quot;,{id:&quot;"+e.id+"&quot;});return false;'>删除</a></div>"
      +"<div style='white-space:pre-wrap;opacity:.85'>"+esc2(String(e.text||"").slice(0,240))+(e.text&&e.text.length>240?"…":"")+"</div></div>";
  }
  box.innerHTML=h;
}
function renderSettings(m) {
  if(m&&m.settings) SSTATE=m.settings;
  if(m&&m.settingsSpec&&m.settingsSpec.length) SSPEC=m.settingsSpec;
  stRender();
}

/* ================= 配置管理 ================= */
var PSTATE={active:'',items:[],dir:''};
function pfRender(){
  var sel=document.getElementById('pfsel'); if(!sel)return;
  var h='';
  if(PSTATE.active)h+='<option value=\"\">（当前生效：'+esc(PSTATE.active)+'）</option>';
  else h+='<option value=\"\">（未绑定配置，直接编辑当前设置）</option>';
  (PSTATE.items||[]).forEach(function(it){
    h+='<option value="'+esc(it.name)+'">'+esc(it.name)+' · '+it.sysLen+' 字'+(it.modes?(' · '+it.modes+' 模式'):'')+'</option>';
  });
  sel.innerHTML=h;
}
function renderProfiles(p){
  PSTATE=p||{active:'',items:[],dir:''};
  pfRender();
  var msg=document.getElementById('pfmsg'); if(!msg)return;
  var n=(PSTATE.items||[]).length;
  msg.innerHTML=n
    ? ('共 '+n+' 份配置 · 目录 <code style="user-select:all">'+esc(PSTATE.dir||'')+'</code>'+(PSTATE.active?(' · 当前 '+esc(PSTATE.active)):''))
    : ('还没有配置。改好提示词或设置后点「存为配置」；目录 <code style="user-select:all">'+esc(PSTATE.dir||'')+'</code>');
  setTxt('p4',PSTATE.dir||'-');
}
function pfPick(v){ /* 仅选择，不立刻切换，避免误点覆盖当前配置 */ }
function pfSelName(){
  var sel=document.getElementById('pfsel'); if(!sel)return '';
  return sel.value||'';
}
/* 收集当前输入框内容（=面板上正在编辑的这套） */
function pfSnapshot(){
  var base=(LAST.base||{systemPrompt:'',modes:{}});
  var sysv=document.getElementById('sys').value;
  if(sysv===(base.systemPrompt||''))sysv='';
  var md={};
  MODEKEYS.forEach(function(k){
    var ob=(base.modes||{})[k]||{};
    var rel='rd_'+k, mel='md_'+k;
    var rEl=document.getElementById(rel), dEl=document.getElementById(mel);
    var r=rEl?rEl.value:'', d=dEl?dEl.value:'';
    if(r===(ob.roleDefinition||''))r='';
    if(d===(ob.modeDescription||''))d='';
    if(r||d){md[k]={};if(r)md[k].roleDefinition=r;if(d)md[k].modeDescription=d;}
  });
  /* flags：面板上所有 .sw 里的 checkbox（v2.6.0 全量，不再只认两个键） */
  var fl={};
  var avEl=document.getElementById('av'), npEl=document.getElementById('np');
  if(avEl)fl.allowViking=!!avEl.checked;
  if(npEl)fl.noPoll=!!npEl.checked;
  /* browser.home：浏览器页的首页输入框 */
  var homeEl=document.getElementById('bhomeUrl');
  var tailEl=document.getElementById('tail');
  var tonEl=document.getElementById('tailOn');
  var midEl=document.getElementById('mid');
  var monEl=document.getElementById('midOn');
  return {midEnabled:(monEl?!!monEl.checked:true),midBlock:(midEl?midEl.value:''),tailEnabled:(tonEl?!!tonEl.checked:true),tailBlock:(tailEl?tailEl.value:''),systemPrompt:sysv,extraBlock:document.getElementById('extra').value,modes:md,
    flags:fl,
    browser:{home:homeEl?String(homeEl.value||'').trim():''},
    settings:settSnapshot(),
    allowViking:!!(avEl&&avEl.checked),noPoll:!!(npEl&&npEl.checked)};
}
function pfSave(){
  var snap=pfSnapshot();
  uiPrompt('存为配置','',function(nm){
    nm=String(nm==null?'':nm).trim();
    if(!nm){ uiToast('配置名不能为空','r'); return; }
    snap.name=nm;
    p2('profileSave',snap);
    uiToast('正在保存「'+nm+'」…');
  },'抓取的是当前输入框里的内容（主提示词 '+((document.getElementById('sys').value)||'').length+' 字符 · 9 个设置 + 浏览器首页一并存）。');
}
/* 「当前快照存为配置」：把磁盘上正在生效的那套（不是输入框）直接存一份，用于备份 */
function pfSnapshotCfg(){
  var cfg=LAST&&LAST.cfg?LAST.cfg:null;
  var st=settSnapshot();
  uiPrompt('把当前生效配置存为','',function(nm){
    nm=String(nm==null?'':nm).trim();
    if(!nm){ uiToast('配置名不能为空','r'); return; }
    var pr=(cfg&&cfg.prompts)||{};
    p2('profileSave',{
      name:nm,
      systemPrompt:pr.systemPrompt||'',
      extraBlock:pr.extraBlock||'',
      modes:pr.modes||{},
      flags:(cfg&&cfg.flags)||{},
      browser:(cfg&&cfg.browser)||{home:''},
      settings:st,
      note:'snapshot @'+new Date().toISOString()
    });
    uiToast('正在备份「'+nm+'」…');
  },'备份的是磁盘上正在生效的配置（含 9 个设置），不含还没保存的编辑。');
}
function pfLoad(){
  var n=pfSelName();
  if(!n){ uiToast('先在下方下拉里选中一份配置','r'); return; }
  uiConfirm('切换到「'+n+'」？','会把这份配置写进当前生效配置并写回 9 个编辑器设置，覆盖你正在编辑的提示词与开关（旧配置会先备份成 .bak）。',function(){
    p2('profileLoad',{name:n});
    uiToast('已切换：'+n);
  });
}
function pfDel(){
  var n=pfSelName();
  if(!n){ uiToast('先选中一份配置','r'); return; }
  uiConfirm('删除「'+n+'」？','此操作不可撤销；当前生效配置不受影响。',function(){
    p2('profileDelete',{name:n});
    uiToast('已删除：'+n);
  },true);
}
function pfRen(){
  var n=pfSelName();
  if(!n){ uiToast('先选中一份配置','r'); return; }
  uiPrompt('重命名为',n+'-2',function(to){
    to=String(to==null?'':to).trim();
    if(!to||to===n){ uiToast('名字没变，已放弃','r'); return; }
    p2('profileRename',{from:n,to:to});
    uiToast('已重命名为：'+to);
  },'原名字：'+n);
}
function pfDup(){
  var n=pfSelName();
  if(!n){ uiToast('先选中一份配置','r'); return; }
  uiPrompt('复制为',n+'-copy',function(to){
    to=String(to==null?'':to).trim();
    if(!to){ uiToast('名字不能为空','r'); return; }
    p2('profileDuplicate',{from:n,to:to});
    uiToast('已复制为：'+to);
  },'源配置：'+n);
}
function pfExport(){
  var n=pfSelName();
  if(!n){ uiToast('先选中一份配置','r'); return; }
  p2('profileExport',{name:n});
}

/* ================= 热更新 ================= */
var _hotBusy=0;
/* 3.6.12：云端版本检测卡片渲染（插件自身 + 官方 Breezell，断网优雅降级） */
function vcLine(label, r, isOfficial){
  var tag, cls, detail;
  if(!r || !r.ok){ cls='chip'; tag='离线 / 检测失败'; detail=esc((r&&r.error)||'网络不可用'); }
  else if(r.update){ cls='chip r'; tag='有新版本'; detail='本机 '+esc(r.local||'-')+' → 云端 '+esc(r.remote||'-'); }
  else { cls='chip g'; tag='已是最新'; detail='本机 '+esc(r.local||'-')+'（云端最新 '+esc(r.remote||'-')+'）'; }
  if(isOfficial && r && r.base && !r.ok===false){ detail += ' · 基底 '+esc(r.base); }
  var link = '';
  if(isOfficial && r && r.ok && r.update){
    /* 热更新直接面板一键跟进（下载+自动打补丁），不再只跳官网下载页 */
    link = ' <a href="#" onclick="hotInstall();return false" style="color:#4ade80;font-weight:600;margin-left:6px">立即热更新</a>';
  } else if(r && r.ok && r.update && r.url){
    link = ' <a href="#" onclick="p2(&quot;browserGo&quot;,{url:&quot;'+esc(r.url)+'&quot;});return false" class="mut">去看看</a>';
  }
  return '<div class="row"><span class="k">'+esc(label)+'</span><span class="vs"><span class="'+cls+'">'+tag+'</span> <span class="mut">'+detail+'</span>'+link+'</span></div>';
}
function renderVersion(m){
  var box=document.getElementById('vcbox'); if(!box)return;
  var at=document.getElementById('vcat');
  var btn=document.getElementById('vcbtn');
  if(m.stage==='checking'){
    box.innerHTML='<div class="mut">'+(m.force?'正在强制刷新，直连 GitHub 云端对比…（不阻塞面板）':'正在联网检测…（不阻塞面板）')+'</div>';
    if(at)at.textContent='检测中';
    if(btn)btn.disabled=true;
    return;
  }
  if(m.stage==='error'){ box.innerHTML='<div class="mut">检测出错：'+esc(m.error||'')+'</div>'; if(at)at.textContent='出错'; if(btn)btn.disabled=false; return; }
  var c=m.check; if(!c){ if(btn)btn.disabled=false; return; }
  var h='';
  h+=vcLine('这个插件', c.plugin);
  h+=vcLine('官方 Breezell 热更新', c.breezell, true);
  h+='<div class="mut" style="margin-top:4px;font-size:11px">检测时间 '+esc((c.at||'').slice(11,19)||'刚刚')+' · 结果缓存 10 分钟 · 点「刷新」忽略缓存直连云端 · 断网时只显示「离线」</div>';
  box.innerHTML=h;
  if(at)at.textContent=(c.plugin&&c.plugin.fresh)?'已刷新':'';
  if(btn)btn.disabled=false;
}
function vcRefresh(btn){
  /* 绕开 p() 的 500ms 去抖，保证每次点击都强制向云端拉最新 */
  try{ api.postMessage({cmd:'versionCheck'}); }catch(e){}
  if(btn)btn.disabled=true;
}
function hotBtnBusy(on,which){
  var b1=document.getElementById('hbtn1'), b2=document.getElementById('hbtn2');
  if(b1)b1.disabled=!!on;
  if(b2)b2.disabled=!!on;
  if(on)_hotBusy=which||1; else _hotBusy=0;
}
function hotStatus(){ p('hotStatus'); }
function hotCheck(){ if(_hotBusy)return; hotBtnBusy(1,1); p('hotCheck'); }
function hotInstall(){ if(_hotBusy)return; hotBtnBusy(1,2); p('hotInstall'); }
function hotSwitch(dir){ if(!dir)return; p2('hotSwitch',{dir:dir}); }
function hotRemove(dir){ if(!dir)return; p2('hotRemove',{dir:dir}); }
function hotFollowToggle(){
  var on=!(LAST.follow&&LAST.follow.enabled);
  p2('hotFollowToggle',{on:on});
}
function renderFollow(f){
  var el=document.getElementById('hfol');
  if(!el)return;
  if(!f){ el.textContent=''; return; }
  var bits=[];
  bits.push(f.enabled?'开（每 '+(f.intervalMin||180)+' 分钟）':'关');
  if(f.lastAt)bits.push('上次 '+f.lastAt.slice(11,19));
  if(f.lastResult==='uptodate')bits.push('已是最新');
  if(f.lastResult==='update-found')bits.push('发现新版，正在处理');
  if(f.lastResult==='check-failed')bits.push('检查失败：'+(f.lastError||''));
  if(f.nextAt)bits.push('下次 '+f.nextAt.slice(11,16));
  if(f.busy)bits.push('安装中…');
  el.textContent=bits.join(' · ');
}
function fmtBytes(n){
  var v=Number(n)||0;
  if(v>=1073741824)return (v/1073741824).toFixed(2)+' GB';
  if(v>=1048576)return (v/1048576).toFixed(1)+' MB';
  if(v>=1024)return (v/1024).toFixed(0)+' KB';
  return v+' B';
}
function renderHot(h){
  if(!h)return;
  var box=document.getElementById('hotnow'); if(!box)return;
  if(!h.ok){ box.innerHTML='<span class="chip r">读取失败</span> '+esc(h.error||''); return; }
  var c=h.current||{};
  var html='';
  html+='<div class="row first"><span class="k">正在运行</span><span class="vs">'
      + '<span class="chip g"><span class="kk">版本</span><b>'+esc(c.version||'-')+'</b></span>'
      + '<span class="chip"><span class="kk">目录</span><b>'+esc(c.dir||'-')+'</b></span>'
      + '<span class="chip"><span class="kk">基底</span><b>'+esc(c.baseVersion||'-')+'</b></span>'
      + '<span class="chip'+(c.bootAttempts? ' r':'')+'"><span class="kk">启动尝试</span><b>'+(c.bootAttempts||0)+'</b></span>'
      + '</span></div>';
  html+='<div class="row"><span class="k">已装运行时</span><span class="vs">';
  (h.runtimes||[]).forEach(function(r){
    var cls=r.complete?'':' r';
    var tag=r.complete?(r.halfInstalled?'半装':''):(r.halfInstalled?'半装':'不完整');
    html+='<span class="chip'+cls+'" title="'+esc(r.dir)+' &#183; '+fmtBytes(r.sizeBytes)+'">'
        + '<span class="kk">'+esc(r.version)+'</span><b>'+esc(r.name)+'</b>'
        + (tag?' <span class="mut">'+tag+'</span>':'')
        + (r.name===c.dir?' <span class="mut">← 下次启动</span>':'')
        + ' <a href="#" onclick="hotSwitch(&quot;'+esc(r.name)+'&quot;);return false" class="mut">用这个</a>'
        + (r.name===c.dir?'':' <a href="#" onclick="hotRemove(&quot;'+esc(r.name)+'&quot;);return false" class="mut">删</a>')
        + '</span>';
  });
  html+='</span></div>';
  box.innerHTML=html;
}
function hotStage(m){
  var msg=document.getElementById('hotmsg'), bar=document.getElementById('hotbar'), fill=document.getElementById('hotfill');
  if(!msg)return;
  var s=m.stage||'';
  if(s==='checking'){ msg.textContent='正在向官方查询热更新版本…'; return; }
  if(s==='checked'){
    if(m.error){ hotBtnBusy(0); msg.innerHTML='<span class="chip r">检查失败</span> '+esc(m.error); return; }
    if(!m.manifest){ hotBtnBusy(0); msg.innerHTML='<span class="chip g">已是最新</span> <span class="mut">官方没有比你当前更新的热更新。</span>'; return; }
    hotBtnBusy(0);
    msg.innerHTML='<span class="chip g">官方最新 '+esc(m.manifest.version)+'</span> '
      + '<span class="mut">'+fmtBytes(m.manifest.size||0)+' · '+esc(m.manifest.baseVersion||'')+' · 已签名:'+(m.manifest.signature?'是':'否')+'</span> '
      + '<a href="#" onclick="hotInstall();return false" class="mut">立刻装</a>';
    return;
  }
  if(s==='fetching-manifest'){ msg.textContent='获取清单…'; if(bar)bar.style.display='block'; return; }
  if(s==='downloading'){ msg.textContent='开始下载 '+esc(m.version||'')+' …'; if(bar)bar.style.display='block'; return; }
  if(s==='progress'){
    var pr=m.progress||{};
    if(bar)bar.style.display='block';
    if(pr.total&&fill){ fill.style.width=Math.max(1,Math.round(pr.got/pr.total*100))+'%'; msg.textContent='下载中 '+fmtBytes(pr.got)+' / '+fmtBytes(pr.total)+' （'+Math.round(pr.got/pr.total*100)+'%）'; }
    else if(pr.got){ msg.textContent='下载中 '+fmtBytes(pr.got); }
    else if(pr.entries){ msg.textContent='解包中，已解 '+pr.entries+' 项…'; }
    return;
  }
  if(s==='installed'){ hotBtnBusy(0); if(bar)bar.style.display='none'; msg.innerHTML='<span class="chip g">已装好 '+esc(m.version||'')+'</span> 已自动补打补丁（'+m.changed+' 个文件）。重启 Breezell 生效。'; return; }
  if(s==='uptodate'){ hotBtnBusy(0); msg.innerHTML='<span class="chip g">已是最新</span>'; return; }
  if(s==='failed'){ hotBtnBusy(0); if(bar)bar.style.display='none'; msg.innerHTML='<span class="chip r">失败</span> '+esc(m.error||''); return; }
  if(s==='switched'){ msg.innerHTML='<span class="chip g">已切换</span> 下次启动生效。'; return; }
  if(s==='removed'){ msg.innerHTML='<span class="chip g">已删除</span>'; return; }
  if(s==='watchdog'){ msg.innerHTML='<span class="mut">检测到运行时变化，已自动重打补丁。</span>'; return; }
  if(s==='follow-checking'){ msg.innerHTML='<span class="mut">正在向官方查询…（自动跟进）</span>'; return; }
  if(s==='follow-uptodate'){ msg.innerHTML='<span class="chip g">已是最新</span> <span class="mut">官方没有比当前更新的热更新，下次自动检查见上方。</span>'; return; }
  if(s==='follow-failed'){ msg.innerHTML='<span class="chip r">检查失败</span> '+esc(m.error||''); return; }
  if(s==='follow-toggled'){ msg.innerHTML='<span class="mut">自动跟进开关已切换，下次启动按新设置执行。</span>'; return; }
}

/* ================= 云端模型 / 倍率 ================= */
var CROWS=[], CFILT='', CSORT='rank', CHEAD='';
function cloudLoad(force){ p2('cloud',{force:!!force}); }
function cfilt(v){ CFILT=String(v||''); cloudRender(); }
function csort(v){ CSORT=String(v||'rank'); cloudRender(); }
function zheOf(r){
  if(!r||!r.promo)return 999;
  if(r.promo.benefit==='free')return -1;
  var z=r.promo.zhe===null||r.promo.zhe===undefined?100:Number(r.promo.zhe);
  return isFinite(z)?z:999;
}
function cloudRender(){
  var box=document.getElementById('ctbl'); if(!box)return;
  if(!CROWS.length){ box.innerHTML=CHEAD+'<div class="mut">无数据（先点「从官方 API 拉取」）</div>'; return; }
  var onlySale=document.getElementById('conly')&&document.getElementById('conly').checked;
  var rows=CROWS.slice();
  if(onlySale)rows=rows.filter(function(r){return r.listed && r.status!=='unavailable';});
  if(CFILT){
    var f=CFILT.toLowerCase();
    rows=rows.filter(function(r){
      return (r.name+' '+r.provider+' '+r.status+' '+(r.statusText||'')).toLowerCase().indexOf(f)>=0;
    });
  }
  rows.sort(function(a,b){
    if(CSORT==='name')return a.name.localeCompare(b.name);
    if(CSORT==='zhe')return zheOf(a)-zheOf(b)||a.name.localeCompare(b.name);
    if(CSORT==='price')return ((b.price&&b.price.output)||-1)-((a.price&&a.price.output)||-1);
    var rank=function(r){return r.status==='available'?0:r.status==='busy'?1:r.status==='unknown'?2:3;};
    var d=rank(a)-rank(b);
    if(d)return d;
    if(a.listed!==b.listed)return a.listed?-1:1;
    return a.name.localeCompare(b.name);
  });
  var h='<div class="hint" style="margin:0 0 7px"><span class="pill">'+CROWS.length+' 条</span><span class="mut">显示 '+rows.length+' 条</span>'+(CFILT?'<span class="mut">（过滤：'+esc(CFILT)+'）</span>':'')+'</div>';
  h+='<div class="mwrap"><table class="mt"><thead><tr>'
    + '<th class="na">模型</th><th class="na">供应商</th><th class="na">状态</th><th class="na">折扣/倍率</th>'
    + '<th class="na">输入</th><th class="na">输出</th><th class="na">缓存读</th><th class="na">缓存写</th><th class="na">价源</th>'
    + '</tr></thead><tbody>';
  rows.forEach(function(r){
    var stCls=r.status==='available'?'g':(r.status==='unavailable'?'r':'');
    var stTxt=r.status==='unknown'?'未标注':r.status;
    var promo='<span class="mut">-</span>';
    if(r.promo){
      if(r.promo.benefit==='free')promo='<span class="pill">免费</span>';
      else if(r.promo.zhe!==null&&r.promo.zhe!==undefined)promo='<span class="pill">'+esc(r.promo.zhe)+' 折</span>'+(r.promo.limited?' <span class="mut">限时</span>':'');
      else promo='<span class="pill">'+esc(r.promo.benefit)+'</span>';
    }
    var p=r.price||{};
    var pz=function(v){return (v===null||v===undefined)?'<span class="mut">-</span>':String(Number(Number(v).toFixed(4)));};
    h+='<tr><td class="mid" title="'+esc(r.name)+'">'+esc(r.name)+(r.listed?'':' <span class="mut">未上架</span>')+(r.hidden?' <span class="mut">隐藏</span>':'')+'</td>'
      + '<td>'+esc(r.provider)+'</td>'
      + '<td><span class="chip '+stCls+'">'+esc(stTxt)+'</span>'+(r.statusText?'<span class="mut" title="'+esc(r.statusText)+'"> ⓘ</span>':'')+'</td>'
      + '<td>'+promo+'</td>'
      + '<td class="n">'+pz(p.input)+'</td><td class="n">'+pz(p.output)+'</td>'
      + '<td class="n">'+pz(p.cache_read)+'</td><td class="n">'+pz(p.cache_write)+'</td>'
      + '<td class="mut">'+(r.priceSource==='server'?'云端':(r.priceSource==='bundled'?'内置':'无'))+'</td></tr>';
  });
  h+='</tbody></table></div>';
  box.innerHTML=CHEAD+h;
}
function renderCloudMeta(meta){
  var box=document.getElementById('cloudnow'); if(!box)return;
  meta=meta||{};
  var parts=[];
  if(meta.busy)parts.push('<span class="chip">拉取中…</span>');
  if(meta.ok&&meta.counts)parts.push('<span class="chip g">在线 '+meta.counts.total+' 条</span><span class="chip g">可用 '+meta.counts.available+'</span>'+(meta.counts.promo?('<span class="chip g">促销 '+meta.counts.promo+'</span>'):''));
  if(meta.plan)parts.push('<span class="chip"><span class="kk">套餐</span><b>'+esc(meta.plan)+'</b></span>');
  if(meta.sessionUser)parts.push('<span class="chip"><span class="kk">会话</span><b>'+esc(meta.sessionUser)+'</b></span>');
  if(meta.sessionFrom)parts.push('<span class="chip"><span class="kk">来源</span><b>'+esc(meta.sessionFrom)+'</b></span>');
  if(meta.tokenExpiresAt)parts.push('<span class="chip'+(meta.tokenExpired?' r':'')+'"><span class="kk">token</span><b>'+(meta.tokenExpired?'已过期':esc(meta.tokenExpiresAt.slice(0,19).replace('T',' ')))+'</b></span>');
  if(meta.at)parts.push('<span class="mut">更新于 '+esc(meta.at.slice(11,19))+'</span>');
  if(!meta.hasSession)parts.push('<span class="chip r">未登录</span> <span class="mut">先在 Breezell 里登录</span>');
  if(meta.error)parts.push('<span class="chip r">错误</span> <span class="mut">'+esc(meta.error)+'</span>');
  box.innerHTML=parts.join(' ')||'未拉取';
}
function renderCloudData(d){
  var box=document.getElementById('ctbl'); if(!box)return;
  if(!d){ box.innerHTML='<div class="mut">无数据</div>'; return; }
  if(!d.ok){ box.innerHTML='<span class="chip r">拉取失败</span> <span class="mut">'+esc(d.error||'')+'</span>'; return; }
  CROWS=d.rows||[];
  CHEAD='';
  if(!d.pricingVisible)CHEAD+='<div class="mut" style="margin-bottom:6px">官方接口未下发单价（<code>pricingVisible=false</code>），下表价格取自本地运行时内置目录，折扣/倍率取自官方促销 <code>modelPromotions</code>。</div>';
  if(d.maxPlus&&d.maxPlus.enabled)CHEAD+='<div class="mut" style="margin-bottom:6px">Max Plus 已开启：'+esc((d.maxPlus.models||[]).join(', '))+'</div>';
  if(d.account&&d.account.superMemory){
    var sm=d.account.superMemory;
    CHEAD+='<div class="mut" style="margin-bottom:6px">超记忆：'+esc(sm.plan||'')+' · 今日剩余 '+esc(String(sm.remainingToday))+'/'+esc(String(sm.dailyLimit))+(sm.resetsAt?(' · '+esc(String(sm.resetsAt).replace('T',' ').slice(0,19))+' 重置'):'')+'</div>';
  }
  cloudRender();
}
function cloudStage(m){
  if(!m||!m.stage)return;
  var b=document.getElementById('cbtn1'); if(!b)return;
  if(m.stage.running===true){ b.disabled=true; b.textContent='拉取中…'; }
  if(m.stage.running===false){ b.disabled=false; b.textContent='从官方 API 拉取'; }
}

/* saveCfg 归一化：等于原文的输入视为「不覆盖」 */
var _s=p;
p=function(c){
  if(c!=='saveCfg')return _s(c);
  var snap=pfSnapshot();
  p2('saveCfg',snap);
};
p('reload');
