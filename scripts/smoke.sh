#!/usr/bin/env bash
# Post-build smoke test against a Cloudflare Pages emulator (wrangler pages dev).
# Usage: scripts/smoke.sh            (runs both scenarios)
#        scripts/smoke.sh 1|2        (one scenario)
# Scenario 1: launch visibility from content/visibility.yaml.
# Scenario 2: same + school.dance.locking public (temp CONTENT_DIR visibility + draft locking page).
# Scenario 2 requires SMOKE_DRAFTS_DIR (the local drafts folder containing school/dance/locking.md).
# Never modifies content/visibility.yaml.
set -uo pipefail
cd "$(dirname "$0")/.."
ROOT="$PWD"
PORT="${SMOKE_PORT:-8799}"
DRAFTS="${SMOKE_DRAFTS_DIR:-}"
FAIL=0
TMP="$(mktemp -d)"
WPID=""
cleanup() { [ -n "$WPID" ] && kill_tree "$WPID"; rm -rf "$TMP"; }
kill_tree() { local c; for c in $(pgrep -P "$1" 2>/dev/null); do kill_tree "$c"; done; kill "$1" 2>/dev/null; }
trap cleanup EXIT

expect() { # expect <label> <want_status> <path> [body_substring]
  local label="$1" want="$2" p="$3" sub="${4:-}"
  local code body follow=""
  # Cloudflare Pages answers /x with 308 -> /x/; for slashless paths follow it and require the final 200
  case "$label" in *"no slash"*) follow="-L" ;; esac
  code=$(curl -s $follow -o "$TMP/body" -w '%{http_code}' --max-time 10 "http://127.0.0.1:$PORT$p")
  body=$(cat "$TMP/body")
  if [ "$code" != "$want" ]; then echo "FAIL  $label: $p -> $code (want $want)"; FAIL=1; return; fi
  if [ -n "$sub" ] && ! grep -q -- "$sub" "$TMP/body"; then echo "FAIL  $label: $p body lacks '$sub'"; FAIL=1; return; fi
  echo "ok    $label: $p -> $code"
}

serve() {
  npx --yes wrangler pages dev out --port "$PORT" --ip 127.0.0.1 >"$TMP/wrangler.log" 2>&1 &
  WPID=$!
  for _ in $(seq 1 60); do
    curl -s -o /dev/null --max-time 2 "http://127.0.0.1:$PORT/" && return 0
    kill -0 "$WPID" 2>/dev/null || { echo "wrangler exited:"; tail -20 "$TMP/wrangler.log"; return 1; }
    sleep 1
  done
  echo "wrangler did not start:"; tail -20 "$TMP/wrangler.log"; return 1
}
stop() { [ -n "$WPID" ] && kill_tree "$WPID"; wait "$WPID" 2>/dev/null; WPID=""; }

build() { rm -rf out .next; env -u DRAFTS_DIR -u CONTENT_DIR npm run build >"$TMP/build.log" 2>&1 || { echo "build failed"; tail -30 "$TMP/build.log"; FAIL=1; return 1; }; }

common() {
  expect "team about (no slash)" 200 /team/about
  expect "team about (slash)" 200 /team/about/
  expect "home" 200 /
  expect "hidden team training" 404 /team/training/
  expect "hidden en team training" 404 /en/team/training/
  expect "hidden school faq" 404 /school/faq/
  expect "unknown page, custom 404" 404 /no-such-page/ "找不到這個頁面"
  expect "placeholder gone" 404 /school/dance/_placeholder/
}

scenario1() {
  echo "== Scenario 1: launch visibility =="
  build || return
  serve || { FAIL=1; return; }
  common
  expect "dance index hidden" 404 /school/dance/
  expect "locking hidden" 404 /school/dance/locking/
  stop
}

scenario2() {
  echo "== Scenario 2: school.dance.locking public =="
  if [ -z "$DRAFTS" ] || [ ! -f "$DRAFTS/school/dance/locking.md" ]; then
    echo "SMOKE_DRAFTS_DIR must be set to the drafts folder containing school/dance/locking.md (scenario 2)"; FAIL=1; return
  fi
  mkdir -p "$TMP/vis"
  cp content/visibility.yaml "$TMP/vis/visibility.yaml"
  echo "school.dance.locking: public" >> "$TMP/vis/visibility.yaml"
  rm -rf out .next
  mkdir -p "$TMP/drafts/school/dance"
  cp "$DRAFTS/school/dance/locking.md" "$TMP/drafts/school/dance/locking.md"
  CONTENT_DIR="$TMP/vis" DRAFTS_DIR="$TMP/drafts" npm run build >"$TMP/build.log" 2>&1 || { echo "build failed"; tail -30 "$TMP/build.log"; FAIL=1; return; }
  serve || { FAIL=1; return; }
  common
  expect "locking public" 200 /school/dance/locking/
  expect "locking public (no slash)" 200 /school/dance/locking
  expect "dance index still hidden" 404 /school/dance/
  stop
}

case "${1:-all}" in
  1) scenario1 ;;
  2) scenario2 ;;
  *) scenario1; scenario2 ;;
esac
trash out .next
env -u DRAFTS_DIR -u CONTENT_DIR npm run build >"$TMP/final.log" 2>&1 || { echo "final launch-visibility rebuild failed"; tail -30 "$TMP/final.log"; FAIL=1; }  # leave a launch-visibility build behind
[ "$FAIL" = 0 ] && echo "SMOKE PASSED" || { echo "SMOKE FAILED"; exit 1; }
