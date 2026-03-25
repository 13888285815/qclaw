#!/bin/bash
# GitHub 一键推送脚本
# 使用说明: ./push-to-github.sh

echo "🚀 GitHub 推送助手"
echo "=================="
echo ""

# 检查是否在项目目录
if [ ! -f "package.json" ] || [ ! -d "backend" ]; then
    echo "❌ 请在 news-subscription-agent 目录下运行此脚本"
    exit 1
fi

# 检查 git 状态
echo "📋 当前 Git 状态:"
git status --short
echo ""

# 检查远程仓库
echo "🔗 远程仓库配置:"
git remote -v
echo ""

# 询问推送方式
echo "选择推送方式:"
echo "1) HTTPS + Personal Access Token (推荐新手)"
echo "2) SSH 密钥 (推荐长期使用)"
echo "3) 先创建 GitHub 仓库"
read -p "请输入选项 (1/2/3): " choice

case $choice in
    1)
        echo ""
        echo "📖 HTTPS 推送步骤:"
        echo "1. 访问 https://github.com/settings/tokens"
        echo "2. 点击 'Generate new token (classic)'"
        echo "3. 勾选 'repo' 权限，生成 token"
        echo "4. 运行: git push -u origin main"
        echo "5. 用户名: 13888285815"
        echo "6. 密码: 粘贴你的 token"
        echo ""
        read -p "按回车继续..."
        git push -u origin main
        ;;
    2)
        echo ""
        echo "🔑 设置 SSH 密钥..."
        if [ ! -f ~/.ssh/id_ed25519 ]; then
            read -p "输入你的邮箱: " email
            ssh-keygen -t ed25519 -C "$email" -f ~/.ssh/id_ed25519 -N ""
            echo ""
            echo "📋 公钥内容 (请复制到 GitHub):"
            cat ~/.ssh/id_ed25519.pub
            echo ""
            echo "🔗 访问 https://github.com/settings/keys 添加 SSH key"
            read -p "添加完成后按回车继续..."
        fi
        
        # 切换到 SSH 地址
        git remote set-url origin git@github.com:13888285815/qclaw.git
        git push -u origin main
        ;;
    3)
        echo ""
        echo "📝 请先在 GitHub 创建仓库:"
        echo "1. 访问 https://github.com/new"
        echo "2. 仓库名: qclaw"
        echo "3. 选择 Public 或 Private"
        echo "4. 不要初始化 README"
        echo "5. 点击 'Create repository'"
        echo ""
        read -p "创建完成后按回车继续..."
        git push -u origin main
        ;;
    *)
        echo "❌ 无效选项"
        exit 1
        ;;
esac

echo ""
echo "✅ 完成！"
echo "访问 https://github.com/13888285815/qclaw 查看仓库"