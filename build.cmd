@echo off
REM Dong goi tung game (gom ca Three.js trong lib\) thanh dist\*.js. Can Node.js.
for %%G in (quay-trai-cay mau-hay-chu dan-ca-chep den-long shipper chim-se the-bai cho-phien nga-tu gach-hoa thoi-tien can-dia ghep-tieng tuc-ngu dom-dom khac-biet bat-den cap-doi chen-tra so-dien-thoai buoc-da da-thay lat-the tim-do tam-nhin dem-hat doi-khac so-lon luat-an chi-huong nguoc-chieu truot-o ai-cao tiep-theo chong-dia dung-sai dau-phep tong-dich xao-chu dong-nghia chinh-ta lac-loai) do (
  call npx --yes esbuild src/games/%%G/main.js --bundle --format=iife --minify --loader:.glb=binary --alias:three=./lib/three.module.js --outfile=dist/%%G.js
)
REM Trang chu va trang Tien bo
call npx --yes esbuild src/home/main.js --bundle --format=iife --minify --outfile=dist/home.js
call npx --yes esbuild src/home/progress.js --bundle --format=iife --minify --outfile=dist/progress.js
call npx --yes esbuild src/home/settings.js --bundle --format=iife --minify --outfile=dist/settings.js
