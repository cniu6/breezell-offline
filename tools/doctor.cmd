@echo off
chcp 65001 >nul
title Breezell 离线补丁 - 多版本兼容体检
set "NODE_CLI=%USERPROFILE%\Breezell-Work\patch\breezell-offline\pkg\extension\src\patchCli.js"
if not exist "%NODE_CLI%" set "NODE_CLI=%~dp0..\extension\src\patchCli.js"
where node >nul 2>nul || (echo [x] 未找到 node.exe，请先安装 Node.js & pause & exit /b 1)
node "%NODE_CLI%" doctor %*
echo.
echo 说明：OK / AUTO-OK 表示离线核心解锁全部生效；NEED-PATCH 表示需要关闭 Breezell 后重打补丁。
pause