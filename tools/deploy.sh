#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT_DIR"

REMOTE_HOST="${DEPLOY_HOST:-kasumi}"
REMOTE_DIR="${DEPLOY_DIR:-~/apps/koldblog/}"
BACKUP_BRANCH="${BACKUP_BRANCH:-source}"
COMMIT_MSG="${*:-deploy: $(date '+%Y-%m-%d %H:%M')}"

echo "==> [1/3] 构建静态站点..."
npx hexo clean
npx hexo generate

echo "==> [2/3] 同步到服务器 ${REMOTE_HOST}:${REMOTE_DIR}..."
rsync -avz --delete public/ "${REMOTE_HOST}:${REMOTE_DIR}"
echo "✓ 已上线：https://blog.redkold.xin"

echo "==> [3/3] 备份博客源码到 GitHub (${BACKUP_BRANCH} 分支)..."
CURRENT_BRANCH="$(git rev-parse --abbrev-ref HEAD)"
if [ "$CURRENT_BRANCH" != "$BACKUP_BRANCH" ]; then
  echo "✗ 当前分支是 '${CURRENT_BRANCH}'，为防止误覆盖 GitHub Pages 的 main 迁移页，已跳过 GitHub 推送。"
  echo "  请切换回 '${BACKUP_BRANCH}' 分支（git checkout ${BACKUP_BRANCH}）后重试。"
  exit 1
fi

git add -A
if ! git diff --cached --quiet; then
  git commit -m "$COMMIT_MSG"
else
  echo "  源码无新增改动，直接同步远端分支。"
fi

push_github() {
  if [ -n "${GIT_SSH_COMMAND:-}" ]; then
    git push -u origin "$BACKUP_BRANCH"
    return $?
  fi
  if GIT_SSH_COMMAND="ssh -o ConnectTimeout=8 -o ServerAliveInterval=10 -o ServerAliveCountMax=2" \
      git push -u origin "$BACKUP_BRANCH"; then
    return 0
  fi
  echo "  GitHub 22 端口连接超时，自动改用 ssh.github.com:443 重试..."
  GIT_SSH_COMMAND="ssh -o ConnectTimeout=15 -o HostName=ssh.github.com -p 443" \
    git push -u origin "$BACKUP_BRANCH"
}

if push_github; then
  echo "✓ 源码已备份到 GitHub (origin/${BACKUP_BRANCH})"
else
  echo "⚠ 服务器已成功上线，但 GitHub 推送失败；网络恢复后可手动执行：git push origin ${BACKUP_BRANCH}"
  exit 1
fi
