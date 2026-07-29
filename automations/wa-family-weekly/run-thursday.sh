#!/usr/bin/env bash
#
# run-thursday.sh — the autonomous Thursday runner for the weekly family corner.
# Started by launchd (com.yadin.wafamilycorner) every Thursday at 08:00.
#
# Flow:
#   1. Guards: already sent today -> exit; past the 11:00 hard cutoff -> exit.
#   2. Generate the episode first (generate.sh talks to Claude, not WhatsApp),
#      unless a fresh unsent message.txt from today already exists (crash rerun).
#   3. Pick a RANDOM send time between now and 10:00 and sleep until it.
#   4. Send via send-family.js. The WhatsApp session is shared with wa-morning,
#      which also runs Thursdays 08:00-10:00: if the session is busy
#      (send-family exits 3), retry every 60s until the 11:00 hard cutoff,
#      then log and give up. Any other failure is fatal (no retry — a retry
#      after an ambiguous send could double-post to the family group).
#
# The whole run holds a caffeinate power assertion so the Mac cannot doze off
# mid-wait (same pattern as wa-morning/send.js).
#
# --dry-run: verify everything (paths, tools, guards, session state, planned
# timing) but do not generate, sleep, or send.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$(readlink -f "${BASH_SOURCE[0]}")")" && pwd)"
cd "$SCRIPT_DIR"

# launchd starts us with a minimal PATH; node + claude live in the nvm bin dir.
export PATH="/Users/yadinsinuani/.nvm/versions/node/v23.3.0/bin:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin"

LOG_DIR="$SCRIPT_DIR/logs"
RUNNER_LOG="$LOG_DIR/runner.log"
LAST_SENT_FILE="$SCRIPT_DIR/.last-sent"
MESSAGE_FILE="$SCRIPT_DIR/message.txt"

NORMAL_END_HOUR=10   # random send time falls before this
CUTOFF_HOUR=11       # hard cutoff: after this, give up entirely
RETRY_INTERVAL=60    # seconds between retries while the session is busy

DRY_RUN=0
[[ "${1:-}" == "--dry-run" ]] && DRY_RUN=1

mkdir -p "$LOG_DIR"
log() {
  local line="[$(date '+%Y-%m-%dT%H:%M:%S%z')] $*"
  echo "$line"
  ((DRY_RUN)) || echo "$line" >> "$RUNNER_LOG"
}

epoch_at() {  # epoch_at HH -> today's epoch seconds at HH:00 local time
  date -j -f '%Y-%m-%d %H:%M:%S' "$(date +%Y-%m-%d) $1:00:00" +%s
}

# ---- keep the Mac awake for the lifetime of this script (wa-morning pattern) --
if [[ "$(uname)" == "Darwin" && $DRY_RUN -eq 0 ]]; then
  /usr/bin/caffeinate -i -m -w $$ & disown
  log "caffeinate active — system kept awake until the run completes"
fi

NOW=$(date +%s)
NORMAL_END=$(epoch_at $NORMAL_END_HOUR)
CUTOFF=$(epoch_at $CUTOFF_HOUR)

# ---- guard: already sent today ------------------------------------------------
# .last-sent holds an ISO (UTC) timestamp written by send-family.js on a
# confirmed send; during the 08:00-11:00 window the UTC date equals the local one.
if [[ -f "$LAST_SENT_FILE" ]] && [[ "$(cut -c1-10 "$LAST_SENT_FILE")" == "$(date -u +%Y-%m-%d)" ]]; then
  log "already sent today ($(cat "$LAST_SENT_FILE" | tr -d '\n')) — nothing to do"
  exit 0
fi

# ---- guard: hard cutoff -------------------------------------------------------
if (( NOW >= CUTOFF )); then
  log "started after the ${CUTOFF_HOUR}:00 hard cutoff — skipping this week"
  ((DRY_RUN)) && log "[dry-run] (ignoring cutoff so the checks below still run)" || exit 0
fi

# ---- step 1: generate (no WhatsApp involved) ----------------------------------
# If a message.txt generated today is still unsent (a previous run crashed after
# generation), reuse it instead of burning another episode.
have_fresh_message() {
  [[ -s "$MESSAGE_FILE" ]] || return 1
  [[ "$(date -r "$(stat -f %m "$MESSAGE_FILE")" +%Y-%m-%d)" == "$(date +%Y-%m-%d)" ]]
}

if ((DRY_RUN)); then
  log "[dry-run] would run generate.sh now (skipped)"
else
  if have_fresh_message; then
    log "reusing today's unsent message.txt (previous run generated but did not send)"
  else
    log "generating this week's episode..."
    if ! ./generate.sh; then
      log "FATAL: generate.sh failed — nothing will be sent this week"
      exit 1
    fi
    log "episode generated"
  fi
fi

# ---- step 2: random send time between now and 10:00 ---------------------------
NOW=$(date +%s)  # generation may have taken a few minutes
if (( NOW >= NORMAL_END )); then
  SEND_AT=$NOW
  log "past ${NORMAL_END_HOUR}:00 — sending as soon as possible"
else
  RANGE=$(( NORMAL_END - NOW ))
  SEND_AT=$(( NOW + RANDOM * RANGE / 32768 ))
  log "random send time chosen: $(date -r $SEND_AT '+%H:%M:%S')"
fi

if ((DRY_RUN)); then
  log "[dry-run] would sleep until $(date -r $SEND_AT '+%H:%M:%S'), then send"
else
  WAIT=$(( SEND_AT - NOW ))
  (( WAIT > 0 )) && { log "sleeping ${WAIT}s until send time..."; sleep $WAIT; }
fi

# ---- stale-lock cleanup -------------------------------------------------------
# If a previous wa-morning run crashed, it leaves a Chromium SingletonLock whose
# owner pid is dead. send-family.js treats that as fatal (by design — it never
# touches the shared session on its own). For autonomy, clean it here, but ONLY
# when the owner is provably dead and no wa-morning sender is running; a live
# lock is "busy" and stays untouched.
SESSION_DIR="$SCRIPT_DIR/../wa-morning/.wwebjs_auth/session"
clean_stale_lock() {
  local lock="$SESSION_DIR/SingletonLock" target pid
  [[ -e "$lock" || -L "$lock" ]] || return 0
  pgrep -f 'wa-morning/(send|test-group)\.js' >/dev/null 2>&1 && return 0
  target=$(readlink "$lock" 2>/dev/null) || return 0
  pid=${target##*-}
  [[ "$pid" =~ ^[0-9]+$ ]] || return 0
  if ! kill -0 "$pid" 2>/dev/null; then
    log "removing stale SingletonLock (owner pid $pid is dead)"
    rm -f "$SESSION_DIR"/Singleton*
  fi
}

# ---- step 3: send, retrying while the shared session is busy ------------------
# send-family.js exit codes: 0 sent+acked, 3 session busy (wa-morning running /
# live SingletonLock) — the ONLY retryable case, 4 sent but unconfirmed (never
# retry: the message may be out), anything else fatal.
if ((DRY_RUN)); then
  log "[dry-run] send skipped — running send-family.js guard checks only:"
  if pgrep -f 'wa-morning/(send|test-group)\.js' >/dev/null 2>&1; then
    log "[dry-run]   session busy right now (wa-morning sender running) — live run would retry every ${RETRY_INTERVAL}s until ${CUTOFF_HOUR}:00"
  else
    log "[dry-run]   no wa-morning sender running"
  fi
  AUTH_LOCK="$SESSION_DIR/SingletonLock"
  if [[ -e "$AUTH_LOCK" || -L "$AUTH_LOCK" ]]; then
    LOCK_PID="$(readlink "$AUTH_LOCK" 2>/dev/null)"; LOCK_PID="${LOCK_PID##*-}"
    if [[ "$LOCK_PID" =~ ^[0-9]+$ ]] && kill -0 "$LOCK_PID" 2>/dev/null; then
      log "[dry-run]   LIVE SingletonLock (pid $LOCK_PID) — live run would treat the session as busy and retry"
    else
      log "[dry-run]   STALE SingletonLock (owner pid ${LOCK_PID:-?} dead) — live run would clean it before sending"
    fi
  else
    log "[dry-run]   no SingletonLock on the shared session"
  fi
  command -v node >/dev/null && log "[dry-run]   node: $(command -v node)" || log "[dry-run]   MISSING: node"
  command -v claude >/dev/null && log "[dry-run]   claude: $(command -v claude)" || log "[dry-run]   MISSING: claude"
  command -v python3 >/dev/null && log "[dry-run]   python3: $(command -v python3)" || log "[dry-run]   MISSING: python3"
  log "[dry-run] done — no message generated, nothing sent"
  exit 0
fi

while :; do
  clean_stale_lock
  node send-family.js
  CODE=$?
  case $CODE in
    0)
      log "SUCCESS: episode sent and acked"
      exit 0
      ;;
    3)
      NOW=$(date +%s)
      if (( NOW + RETRY_INTERVAL >= CUTOFF )); then
        log "GAVE UP: session still busy at the ${CUTOFF_HOUR}:00 hard cutoff — not sent this week"
        exit 1
      fi
      log "session busy (wa-morning) — retrying in ${RETRY_INTERVAL}s"
      sleep $RETRY_INTERVAL
      ;;
    4)
      log "WARNING: sent but no server ack — NOT retrying (risk of double-post); verify on the phone"
      exit 4
      ;;
    *)
      log "FATAL: send-family.js exited $CODE — not retrying"
      exit $CODE
      ;;
  esac
done
