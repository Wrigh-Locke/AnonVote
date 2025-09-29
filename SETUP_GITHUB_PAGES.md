# GitHub Pages 设置指南

## ⚠️ 重要：首次部署前必须手动启用 GitHub Pages

GitHub Actions 工作流已经配置好，但需要先在仓库设置中启用 GitHub Pages。

## 📝 设置步骤

### 1. 启用 GitHub Pages

1. 进入你的 GitHub 仓库: https://github.com/Wrigh-Locke/AnonVote
2. 点击 **Settings** (设置) 标签
3. 在左侧菜单中找到 **Pages** 
4. 在 **Source** (源) 部分选择 **GitHub Actions**
5. 点击 **Save** (保存)

### 2. 触发部署

设置完成后，有几种方式触发部署：

**方法 1: 推送代码**
```bash
git push origin main
```

**方法 2: 手动触发**
1. 进入仓库的 **Actions** 标签
2. 选择 "Deploy to GitHub Pages" 工作流
3. 点击 **Run workflow** 按钮
4. 选择 `main` 分支并点击 **Run workflow**

### 3. 查看部署状态

1. 进入 **Actions** 标签
2. 查看最新的工作流运行状态
3. 部署成功后，网站将在以下地址可用：
   - https://wrigh-locke.github.io/AnonVote

## 🔧 故障排除

### 问题 1: "HttpError: Not Found"
**原因**: GitHub Pages 未启用
**解决**: 按照上述步骤 1 启用 GitHub Pages

### 问题 2: "Repository not found"
**原因**: 仓库权限或名称问题
**解决**: 确认仓库是公开的，且名称正确

### 问题 3: 构建失败
**原因**: 依赖安装或构建过程出错
**解决**: 检查 Actions 日志，确认 Node.js 版本和依赖

### 问题 4: 页面显示 404
**原因**: 路由配置问题
**解决**: 检查 base path 设置和 SPA 路由配置

## 📋 检查清单

在首次部署前，请确认：

- [ ] GitHub Pages 已在仓库设置中启用
- [ ] Source 设置为 "GitHub Actions"
- [ ] 仓库是公开的（私有仓库需要 Pro 账户）
- [ ] main 分支存在且包含最新代码
- [ ] 工作流文件在 `.github/workflows/` 目录中

## 🌐 部署后访问

部署成功后，你的 AnonVote 应用将在以下地址可用：
- **主页**: https://wrigh-locke.github.io/AnonVote
- **管理面板**: 通过连接 Web3 钱包访问

## 🔄 后续更新

每次推送到 main 分支时，GitHub Actions 会自动重新构建和部署网站。

## 💡 提示

- 首次部署可能需要几分钟时间
- DNS 传播可能需要额外时间
- 可以在 Actions 标签中实时查看部署进度
