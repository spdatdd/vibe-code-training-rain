@echo off
REM Dong goi tung game (gom ca Three.js trong lib\) thanh dist\*.js. Can Node.js (lan dau: npm install).
REM Danh sach game lay tu games\*.html (xem tools\build.mjs).
if not exist node_modules\esbuild call npm install
node tools\build.mjs
