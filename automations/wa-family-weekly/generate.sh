#!/usr/bin/env bash
#
# generate.sh — generate one episode of the weekly WhatsApp family corner.
#
# Runs headless Claude Code (claude -p) with web search enabled, feeding it
# corner-prompt.md + memory.json + today's date. On success writes message.txt
# and updates memory.json (episode+1, new history record). On failure or
# invalid output: writes nothing, exits non-zero.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$(readlink -f "${BASH_SOURCE[0]}")")" && pwd)"
PROMPT_FILE="$SCRIPT_DIR/corner-prompt.md"
MEMORY_FILE="$SCRIPT_DIR/memory.json"
MESSAGE_FILE="$SCRIPT_DIR/message.txt"
RAW_FILE="$SCRIPT_DIR/.last-raw-output.txt"

fail() { echo "ERROR: $*" >&2; exit 1; }

[[ -f "$PROMPT_FILE" ]] || fail "missing $PROMPT_FILE"
[[ -f "$MEMORY_FILE" ]] || fail "missing $MEMORY_FILE"
command -v claude >/dev/null || fail "claude CLI not found in PATH"
command -v python3 >/dev/null || fail "python3 not found in PATH"

TODAY="$(date +%Y-%m-%d) ($(date +%A))"
MEMORY="$(cat "$MEMORY_FILE")"

FULL_PROMPT="$(cat "$PROMPT_FILE")

---

## נתוני הריצה הנוכחית

התאריך היום: $TODAY

תוכן memory.json הנוכחי:
\`\`\`json
$MEMORY
\`\`\`

צא לדרך: חפש, בחר סיפור, וכתוב את הודעת הפינה. זכור — פלט JSON בלבד."

echo "Generating episode (today: $TODAY)..." >&2

set +e
RAW_OUTPUT="$(claude -p "$FULL_PROMPT" \
  --allowedTools "WebSearch,WebFetch" \
  --output-format text 2>>"$RAW_FILE.stderr")"
CLAUDE_EXIT=$?
set -e

printf '%s\n' "$RAW_OUTPUT" > "$RAW_FILE"

[[ $CLAUDE_EXIT -eq 0 ]] || fail "claude -p exited with code $CLAUDE_EXIT (see $RAW_FILE.stderr)"
[[ -n "${RAW_OUTPUT//[[:space:]]/}" ]] || fail "claude -p returned empty output"

# Validate the output and, only if everything checks out, write message.txt
# and update memory.json.
python3 - "$RAW_FILE" "$MEMORY_FILE" "$MESSAGE_FILE" "$(date +%Y-%m-%d)" <<'PYEOF'
import json, sys

raw_path, memory_path, message_path, today = sys.argv[1:5]
raw = open(raw_path, encoding="utf-8").read().strip()

# Tolerate code fences or stray text around the JSON object.
start, end = raw.find("{"), raw.rfind("}")
if start == -1 or end == -1 or end <= start:
    sys.exit("ERROR: no JSON object found in claude output")
try:
    data = json.loads(raw[start:end + 1])
except json.JSONDecodeError as e:
    sys.exit(f"ERROR: claude output is not valid JSON: {e}")

for key in ("topic", "title", "summary", "score", "message"):
    if key not in data:
        sys.exit(f"ERROR: missing key '{key}' in claude output")

message = str(data["message"]).strip()
if not message:
    sys.exit("ERROR: empty message")
if "מד אמינות היסטורית" not in message:
    sys.exit("ERROR: message is missing the credibility meter line")
try:
    score = int(data["score"])
    assert 1 <= score <= 10
except (ValueError, AssertionError, TypeError):
    sys.exit(f"ERROR: invalid score: {data['score']!r}")

# Opener tracking: the prompt must not reuse last week's opener, so remember
# this week's. Fall back to the message's first line if the model omitted it.
opener = str(data.get("opener", "")).strip() or message.split("\n", 1)[0].strip()

memory = json.load(open(memory_path, encoding="utf-8"))
episode = memory.get("episode", 0) + 1
memory["episode"] = episode
memory["last_opener"] = opener
memory.setdefault("history", []).append({
    "episode": episode,
    "date": today,
    "topic": str(data["topic"]).strip(),
    "title": str(data["title"]).strip(),
    "summary": str(data["summary"]).strip(),
    "score": score,
})

with open(message_path, "w", encoding="utf-8") as f:
    f.write(message + "\n")
with open(memory_path, "w", encoding="utf-8") as f:
    json.dump(memory, f, ensure_ascii=False, indent=2)
    f.write("\n")

print(f"OK: episode {episode} written to {message_path}")
PYEOF
