@echo off
chcp 65001 >nul
title Breezell 离线补丁 - 一键注入
set "NODE_CLI=%USERPROFILE%\Breezell-Work\patch\breezell-offline\pkg\extension\src\patchCli.js"
if not exist "%NODE_CLI%" set "NODE_CLI=%~dp0..\extension\src\patchCli.js"
where node >nul 2>nul || (echo [x] 未找到 node.exe，请先安装 Node.js & pause & exit /b 1)
node -e "try{var f=process.env.APPDATA+'\\Breezell\\hot-runtime\\current.json',fs=require('fs'),j=JSON.parse(fs.readFileSync(f,'utf8'));if(j.bootAttempts){j.bootAttempts=0;fs.writeFileSync(f,JSON.stringify(j,null,2));console.log('[i] bootAttempts 已清零')}else console.log('[i] bootAttempts 为 0')}catch(e){console.log('[i] 读 current.json: '+e.message)}"
echo == 正在打补丁（所有运行时根） ==
node "%NODE_CLI%" apply
echo.
echo == 离线兼容体检 ==
node "%NODE_CLI%" doctor
echo.
pause