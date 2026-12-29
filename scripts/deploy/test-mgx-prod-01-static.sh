#!/usr/bin/env bash
set -euo pipefail

script="scripts/deploy/mgx-prod-01.sh"
workflow=".github/workflows/deploy-mgx-prod-01.yml"
bash -n "$script"
bash -n scripts/ci/run-with-backend.sh
bash -n scripts/deploy/backup_mgx_prod_01.sh
bash -n scripts/deploy/rollback_mgx_prod_01.sh
bash -n scripts/deploy/configure-mgx-backend-workers.sh
bash -n scripts/deploy/install-mgx-prod-admin.sh
python3 tests/scripts/test_mgx_prod_admin.py

restart_line="$(grep -n 'mgx-prod-admin workers' "$script" | cut -d: -f1)"
backend_health_line="$(grep -n '^verify_backend_after_restart$' "$script" | cut -d: -f1)"
sync_line="$(grep -n 'syncing frontend dist' "$script" | cut -d: -f1)"
test -n "$restart_line"
test -n "$backend_health_line"
test -n "$sync_line"
test "$restart_line" -lt "$backend_health_line"
test "$backend_health_line" -lt "$sync_line"
check_line="$(grep -n 'mgx-prod-admin check' "$script" | cut -d: -f1)"
pull_line="$(grep -n '^git pull' "$script" | cut -d: -f1)"
test "$check_line" -lt "$pull_line"
grep -q 'FRONTEND_DIST="$APP_DIR/dist"' "$script"
grep -q 'mgx-prod-admin check' "$workflow"
if grep -q 'source .*BACKEND_ENV_FILE' "$script"; then
  echo "backend environment file must not be evaluated as shell code" >&2
  exit 1
fi
grep -q 'verify_live_frontend' "$script"
grep -q 'verify_no_stale_nested_frontend_assets' "$script"
grep -q 'DEPLOY_TARGET}/dev/assets' "$script"
grep -q 'verify_live_p2p_rest_route' "$script"
grep -q -- '--max-time 5' "$script"
grep -q 'Sec-WebSocket-Key: MDEyMzQ1Njc4OWFiY2RlZg==' "$script"
grep -q 'expected protocol upgrade 101' "$script"
if grep -q 'bWd4LXByb2Qtd3Mtc21va2U=' "$script"; then
  echo "deploy WebSocket smoke must not use the invalid 17-byte legacy key" >&2
  exit 1
fi
grep -q 'friend-match deep link did not return the current SPA asset' "$script"
grep -q 'npm run test:build:onnx' "$script"
test "$(grep -c -- '-o ServerAliveInterval=30 -o ServerAliveCountMax=20' "$workflow")" -eq 3
grep -q 'scripts/deploy/create_verified_backup.py' "$workflow"
deploy_condition="$(awk '/^  deploy:/{in_deploy=1;next} in_deploy && /^  [a-z][a-z0-9-]*:/{exit} in_deploy && /^    if: /{sub(/^    if: /, "");print;exit}' "$workflow")"
if [[ "$deploy_condition" != "success() && github.ref == 'refs/heads/main' && (github.event_name == 'push' || github.event_name == 'workflow_dispatch')" ]]; then
  echo "deploy must require successful QA on a main push or a manual run on main" >&2
  exit 1
fi
browser_qa_timeout="$(awk '/^  release-candidate-browser-qa:/{in_job=1;next} in_job && /^  [a-z][a-z0-9-]*:/{exit} in_job && /timeout-minutes:/{print $2;exit}' "$workflow")"
if [[ ! "$browser_qa_timeout" =~ ^[0-9]+$ ]] || (( browser_qa_timeout < 180 )); then
  echo "release-candidate-browser-qa must allow 180 minutes for cold browser setup and full QA" >&2
  exit 1
fi
deploy_checkout_line="$(awk '/^  deploy:/{in_deploy=1} in_deploy && /uses: actions\/checkout@v6/{print NR;exit}' "$workflow")"
deploy_backup_line="$(awk '/^  deploy:/{in_deploy=1} in_deploy && /name: Back up and verify the current production release/{print NR;exit}' "$workflow")"
if [[ -z "$deploy_checkout_line" || -z "$deploy_backup_line" || "$deploy_checkout_line" -ge "$deploy_backup_line" ]]; then
  echo "deploy must check out the tested commit before reading the backup script" >&2
  exit 1
fi
grep -q 'mktemp -d /tmp/mgx-frontend-build' "$script"
grep -q 'git archive --format=tar HEAD' "$script"
# Match the literal guard against shared node_modules deletion.
# shellcheck disable=SC2016
if grep -q 'rm -rf -- "$APP_DIR/node_modules"' "$script"; then
  echo "deploy must not mutate a possibly root-owned shared node_modules tree" >&2
  exit 1
fi
grep -q 'configure_nginx_wasm_mime' "$script"
grep -q 'verify_live_onnx_wasm' "$script"
if grep -q '^[[:space:]]*types[[:space:]]*{' infra/nginx/mgx-wasm-types.conf; then
  echo "global WASM config must not replace nginx's inherited MIME map" >&2
  exit 1
fi
grep -q 'default_type application/wasm;' infra/nginx/mgx-poker.com.conf.example
grep -q 'default_type application/wasm;' infra/nginx/mgx-poker.com-ssl.conf.example
grep -q 'rolling back' "$script"
grep -q 'sudo -n rsync' "$script"
grep -q 'browser ArrayBuffer fallback remains supported' "$script"
grep -q 'application/octet-stream' "$script"
grep -q 'live browser QA must confirm' "$script"
grep -q 'install_override 1' scripts/deploy/configure-mgx-backend-workers.sh
grep -q "install_override \"\$TARGET_WORKERS\"" scripts/deploy/configure-mgx-backend-workers.sh
grep -q 'rolling back worker override' scripts/deploy/configure-mgx-backend-workers.sh
grep -q 'HEALTH_TIMEOUT_SECONDS=180' scripts/deploy/configure-mgx-backend-workers.sh
grep -q -- '--workers 2' infra/systemd/mgx-backend.service.example
grep -q 'NoNewPrivileges=true' infra/systemd/mgx-backend.service.example
grep -q 'ProtectSystem=strict' infra/systemd/mgx-backend.service.example
grep -q 'Strict-Transport-Security' infra/nginx/mgx-poker.com-ssl.conf.example
grep -q 'X-Content-Type-Options' infra/nginx/mgx-poker.com-ssl.conf.example

echo "deploy static safety: PASS"

node --test scripts/deploy/release-identity.test.mjs

node --test scripts/deploy/production-concurrency.test.mjs
