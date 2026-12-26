#!/usr/bin/env bash
set -euo pipefail

# Installs a 5-minute cron job that checks https://github.com/Mrabkar1/shemroon-tasisat.git
# and automatically updates & restarts the live site when new commits are pushed.

INTERVAL_MINUTES="${1:-5}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
UPDATE_SCRIPT="$APP_DIR/scripts/auto-update.sh"
LOG_FILE="${LOG_FILE:-/var/log/shemroon-tasisat-auto-update.log}"

chmod +x "$UPDATE_SCRIPT"

CRON_LINE="*/${INTERVAL_MINUTES} * * * * DEPLOY_DIR='$APP_DIR' DEPLOY_BRANCH='${DEPLOY_BRANCH:-main}' DEPLOY_MODE='${DEPLOY_MODE:-auto}' '$UPDATE_SCRIPT' >> '$LOG_FILE' 2>&1 # shemroon-tasisat-auto-update"

(crontab -l 2>/dev/null | grep -v "shemroon-tasisat-auto-update" || true; echo "$CRON_LINE") | crontab -

echo "Installed auto-update cron (every ${INTERVAL_MINUTES} minutes):"
echo "  $CRON_LINE"
echo "Logs: $LOG_FILE"
