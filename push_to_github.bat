@echo off

echo 正在初始化Git仓库...
git init

echo 正在添加文件...
git add .

echo 正在提交文件...
git commit -m "Initial commit: 2026跨年祝福网页应用"

echo 正在关联远程仓库...
git remote add origin https://github.com/enal1/newyear.git

echo 正在推送到GitHub...
git push -u origin main

echo 推送完成！
pause