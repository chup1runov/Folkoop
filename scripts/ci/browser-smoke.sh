#!/usr/bin/env bash
set -euo pipefail
mkdir -p _qa
ln -sfn "$(pwd)/_site" _qa/Folkoop
python3 -m http.server 4173 --directory _qa >/tmp/folkoop-http.log 2>&1 &
SERVER_PID=$!
trap 'kill "$SERVER_PID" >/dev/null 2>&1 || true' EXIT
for _ in $(seq 1 20); do
 if curl -fsS http://127.0.0.1:4173/Folkoop/ >/dev/null; then break; fi
 sleep .25
done
export BASE_URL=http://127.0.0.1:4173/Folkoop/
# Exercise Google popup -> callback -> UI -> real local session handler.
# Pin this popup test to the Chromium revision paired with the pinned driver.
python3 -m playwright install --only-shell chromium
(
 node tests/support/session-server.mjs >/tmp/folkoop-session-test.log 2>&1 &
 SESSION_TEST_PID=$!
 trap 'kill "$SESSION_TEST_PID" >/dev/null 2>&1 || true' EXIT
 for _ in $(seq 1 20); do
  if curl -fsS http://localhost:4490/network-config.js >/dev/null; then break; fi
  sleep .25
 done
 DEBUG=pw:browser python3 tests/e2e/server-session-browser.py || { cat /tmp/folkoop-session-test.log; exit 1; }
 python3 tests/e2e/email-recovery-browser.py
 python3 tests/e2e/session-tabs-browser.py
)
python3 tests/support/city-regression.py tests/e2e/browser.py
python3 tests/support/city-regression.py tests/e2e/about-browser.py
python3 tests/e2e/folkoop-browser.py
python3 tests/e2e/guest-demo-browser.py
python3 tests/e2e/network-form-focus-browser.py
python3 tests/e2e/network-browser.py
python3 tests/e2e/marketplace-browser.py
python3 tests/e2e/purchase-lifecycle-browser.py
python3 tests/e2e/activity-chat-browser.py
python3 tests/e2e/message-history-browser.py
python3 tests/e2e/account-devices-browser.py
python3 tests/e2e/navigation-ia-browser.py
python3 tests/e2e/meeting-browser.py
python3 tests/e2e/newcomer-meeting-browser.py
python3 tests/e2e/email-link-browser.py
python3 tests/e2e/theme-visual-browser.py
python3 tests/e2e/neighborhood-browser.py
python3 tests/e2e/onboarding-browser.py
python3 tests/e2e/home-browser.py
python3 tests/e2e/home-welcome-browser.py
python3 tests/e2e/security-csp-browser.py
python3 tests/e2e/entry-welcome-audit-browser.py
python3 tests/e2e/onboarding-audit-browser.py
python3 tests/e2e/mura-chat-browser.py
python3 tests/e2e/i18n-route-matrix-browser.py
python3 tests/e2e/entry-dependency-browser.py
python3 tests/e2e/first-contact-preview-browser.py
python3 tests/e2e/first-contact-guest-browser.py
python3 tests/e2e/guide-interactive-browser.py
python3 tests/e2e/mura-cache-update-browser.py
python3 tests/e2e/account-search-browser.py

python3 tests/e2e/compact-profile-browser.py
python3 tests/e2e/city-theme-scroll-browser.py
python3 tests/e2e/compact-dialogue-browser.py
python3 tests/e2e/city-report-handoff-browser.py

python3 tests/e2e/navigation-settings-browser.py

python3 tests/e2e/purchase-journey-browser.py

python3 tests/e2e/for-you-browser.py
python3 tests/e2e/discovery-browser.py

python3 tests/e2e/stories-browser.py
python3 tests/e2e/profile-exchange-browser.py
python3 tests/e2e/shared-progress-browser.py
