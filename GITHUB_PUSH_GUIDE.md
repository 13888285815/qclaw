# GitHub 推送指南

## 项目信息
- **仓库地址**: https://github.com/13888285815/qclaw
- **本地路径**: `~/.qclaw/workspace/news-subscription-agent/`
- **分支**: main

## 推送步骤

### 方法一：使用 HTTPS + Personal Access Token

1. **生成 GitHub Token**
   - 访问: https://github.com/settings/tokens
   - 点击 "Generate new token (classic)"
   - 勾选 `repo` 权限
   - 生成并复制 token

2. **本地推送**
   ```bash
   cd ~/.qclaw/workspace/news-subscription-agent
   
   # 配置远程仓库（如果还没有）
   git remote add origin https://github.com/13888285815/qclaw.git
   
   # 推送（会提示输入用户名和 token）
   git push -u origin main
   
   # 用户名: 13888285815
   # 密码: 粘贴你的 Personal Access Token
   ```

### 方法二：使用 SSH 密钥

1. **生成 SSH 密钥**
   ```bash
   ssh-keygen -t ed25519 -C "your_email@example.com"
   cat ~/.ssh/id_ed25519.pub
   ```

2. **添加公钥到 GitHub**
   - 访问: https://github.com/settings/keys
   - 点击 "New SSH key"
   - 粘贴公钥内容

3. **修改远程地址为 SSH**
   ```bash
   git remote set-url origin git@github.com:13888285815/qclaw.git
   git push -u origin main
   ```

### 方法三：使用 GitHub Desktop 或 VSCode

1. 打开 GitHub Desktop
2. File → Add local repository
3. 选择 `~/.qclaw/workspace/news-subscription-agent`
4. 点击 "Publish repository"

## 验证推送

推送成功后，访问:
```
https://github.com/13888285815/qclaw
```

应该能看到所有项目文件。

## 项目结构预览

```
qclaw/
├── README.md
├── ARCHITECTURE.md
├── ROADMAP.md
├── CHANGELOG.md
├── PROJECT_SUMMARY.md
├── docker-compose.yml
├── .env.example
├── .gitignore
├── backend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── Dockerfile
│   ├── prisma/schema.prisma
│   └── src/
│       ├── index.ts
│       ├── middleware/
│       ├── news/
│       ├── payment/
│       ├── routes/
│       ├── scheduler/
│       └── video/
└── frontend/
    ├── package.json
    ├── tsconfig.json
    ├── next.config.js
    ├── tailwind.config.ts
    ├── Dockerfile
    └── src/
        ├── app/
        ├── components/
        ├── hooks/
        ├── lib/
        └── store/
```

## 后续更新

推送后，日常更新使用：
```bash
git add .
git commit -m "更新说明"
git push origin main
```

---

**提示**: 如果仓库 `13888285815/qclaw` 不存在，需要先在 GitHub 上创建空仓库。