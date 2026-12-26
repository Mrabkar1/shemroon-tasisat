#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# Shemron Tasisat — Safe Auto-Update & Rollback Script
# Repository: https://github.com/Mrabkar1/shemroon-tasisat.git
# ==============================================================================

REPO_URL="${REPO_URL:-https://github.com/Mrabkar1/shemroon-tasisat.git}"
BRANCH="${DEPLOY_BRANCH:-main}"
DEPLOY_MODE="${DEPLOY_MODE:-auto}" # auto | docker | node
HEALTH_URL="${HEALTH_URL:-http://127.0.0.1:3000/api/system/health}"
PM2_APP_NAME="${PM2_APP_NAME:-shemroon-tasisat}"
SYSTEMD_SERVICE="${SYSTEMD_SERVICE:-shemroon-tasisat}"
FORCE_UPDATE=false

if [ "${1:-}" = "--force" ]; then
  FORCE_UPDATE=true
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_DIR="${DEPLOY_DIR:-$(cd "$SCRIPT_DIR/.." && pwd)}"
LOCK_FILE="/tmp/shemroon-tasisat-auto-update.lock"

exec 9>"$LOCK_FILE"
if ! flock -n 9; then
  echo "[auto-update] Another update is already running. Exiting."
  exit 0
fi

cd "$APP_DIR"

if [ ! -d ".git" ]; then
  echo "[auto-update] ERROR: $APP_DIR is not a git repository."
  echo "[auto-update] Clone first: git clone -b $BRANCH $REPO_URL $APP_DIR"
  exit 1
fi

git remote set-url origin "$REPO_URL" >/dev/null 2>&1 || true

echo "[auto-update] Checking updates from $REPO_URL ($BRANCH)..."
git fetch origin "$BRANCH" --quiet

LOCAL_COMMIT="$(git rev-parse HEAD)"
REMOTE_COMMIT="$(git rev-parse "origin/$BRANCH")"

if [ "$LOCAL_COMMIT" = "$REMOTE_COMMIT" ] && [ "$FORCE_UPDATE" = "false" ]; then
  echo "[auto-update] Already up to date (${LOCAL_COMMIT:0:7})."
  exit 0
fi

echo "[auto-update] Updating ${LOCAL_COMMIT:0:7} -> ${REMOTE_COMMIT:0:7}..."

resolve_mode() {
  if [ "$DEPLOY_MODE" != "auto" ]; then
    echo "$DEPLOY_MODE"
    return
  fi
  if command -v docker >/dev/null 2>&1 && docker compose version >/dev/null 2>&1 && [ -f "docker-compose.yml" ]; then
    if docker ps --format '{{.Names}}' | grep -q '^shemron_frontend_web$'; then
      echo "docker"
      return
    fi
  fi
  echo "node"
}

ACTIVE_MODE="$(resolve_mode)"
echo "[auto-update] Active deployment mode: $ACTIVE_MODE"

wait_for_health() {
  local retries=15
  local delay=2
  for i in $(seq 1 "$retries"); do
    if curl -fsS "$HEALTH_URL" >/dev/null 2>&1; then
      echo "[auto-update] Health check PASSED ($HEALTH_URL)."
      return 0
    fi
    sleep "$delay"
  done
  echo "[auto-update] Health check FAILED after $((retries * delay))s ($HEALTH_URL)."
  return 1
}

deploy_current_commit() {
  if [ "$ACTIVE_MODE" = "docker" ]; then
    docker compose up -d --build frontend_web
  else
    npm ci || npm install
    npm run build

    if command -v pm2 >/dev/null 2>&1 && pm2 describe "$PM2_APP_NAME" >/dev/null 2>&1; then
      pm2 reload "$PM2_APP_NAME" --update-env
    elif command -v systemctl >/dev/null 2>&1 && systemctl list-unit-files | grep -q "^${SYSTEMD_SERVICE}\.service"; then
      sudo systemctl restart "$SYSTEMD_SERVICE"
    else
      echo "[auto-update] Build completed. Note: no PM2 app ('$PM2_APP_NAME') or systemd service ('$SYSTEMD_SERVICE') detected; restart your Node process if needed."
      return 0
    fi
  fi
  wait_for_health
}

rollback() {
  echo "[auto-update] ROLLBACK: Restoring previous commit ${LOCAL_COMMIT:0:7}..."
  git reset --hard "$LOCAL_COMMIT"
  deploy_current_commit || true
  echo "[auto-update] Rollback completed."
}

git reset --hard "$REMOTE_COMMIT"

if deploy_current_commit; then
  echo "[auto-update] SUCCESS: Deployed commit ${REMOTE_COMMIT:0:7} at $(date -u +'%Y-%m-%dT%H:%M:%SZ')."
else
  rollback
  exit 1
fi
