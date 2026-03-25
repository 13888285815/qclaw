#!/bin/bash
# ============================================================
# GitHub 自动推送脚本
# 使用方法: ./auto-push.sh <github_token>
# ============================================================

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 项目信息
REPO_URL="https://github.com/13888285815/qclaw.git"
PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"

# 打印函数
print_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

# 检查参数
if [ -z "$1" ]; then
    echo "================================================"
    echo "  GitHub 自动推送工具"
    echo "================================================"
    echo ""
    echo "使用方法:"
    echo "  ./auto-push.sh <your_github_token>"
    echo ""
    echo "获取 GitHub Token:"
    echo "  1. 访问 https://github.com/settings/tokens"
    echo "  2. 点击 'Generate new token (classic)'"
    echo "  3. 勾选 'repo' 权限"
    echo "  4. 生成并复制 token"
    echo ""
    echo "示例:"
    echo "  ./auto-push.sh ghp_xxxxxxxxxxxx"
    echo ""
    exit 1
fi

GITHUB_TOKEN="$1"

# 进入项目目录
cd "$PROJECT_DIR"
print_info "项目目录: $PROJECT_DIR"

# 检查 git 仓库
if [ ! -d ".git" ]; then
    print_error "当前目录不是 git 仓库"
    exit 1
fi

# 显示当前状态
print_info "当前 Git 状态:"
git status --short

# 检查是否有未提交的更改
if [ -n "$(git status --porcelain)" ]; then
    print_warning "检测到未提交的更改，正在提交..."
    git add .
    git commit -m "Auto commit before push: $(date '+%Y-%m-%d %H:%M:%S')"
    print_success "更改已提交"
fi

# 配置 git 凭证助手
git config --local credential.helper 'cache --timeout=3600'

# 设置远程仓库
print_info "配置远程仓库: $REPO_URL"
git remote remove origin 2>/dev/null || true
git remote add origin "https://13888285815:${GITHUB_TOKEN}@github.com/13888285815/qclaw.git"

# 推送代码
print_info "正在推送到 GitHub..."
if git push -u origin main; then
    print_success "✅ 推送成功!"
    echo ""
    echo "================================================"
    echo "  🎉 项目已成功推送到 GitHub"
    echo "================================================"
    echo ""
    echo "仓库地址: https://github.com/13888285815/qclaw"
    echo ""
    echo "提交记录:"
    git log --oneline -5
    echo ""
else
    print_error "❌ 推送失败"
    echo ""
    echo "可能的原因:"
    echo "  1. Token 无效或已过期"
    echo "  2. 仓库不存在 (需要先创建)"
    echo "  3. 网络连接问题"
    echo ""
    echo "解决方法:"
    echo "  1. 检查 token 是否有 'repo' 权限"
    echo "  2. 访问 https://github.com/new 创建仓库 'qclaw'"
    echo "  3. 检查网络连接"
    echo ""
    exit 1
fi

# 清理凭证
print_info "清理临时凭证..."
git remote set-url origin "$REPO_URL"
git config --local --unset credential.helper 2>/dev/null || true

print_success "完成!"
echo ""
echo "访问 https://github.com/13888285815/qclaw 查看项目"