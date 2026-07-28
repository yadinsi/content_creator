#!/usr/bin/env bash
#
# run-corner.sh — the full weekly-corner chain, one manual command:
#   1. generate.sh    — generate a fresh episode into message.txt
#   2. send-family.js — send it to the WhatsApp group from .env
#
# Any non-zero exit aborts the chain (a failed generation never gets sent).
# Flags (e.g. --force) are passed through to send-family.js.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$(readlink -f "${BASH_SOURCE[0]}")")" && pwd)"
cd "$SCRIPT_DIR"

echo "== [1/2] Generating episode ==" >&2
./generate.sh

echo "== [2/2] Sending to WhatsApp ==" >&2
node send-family.js "$@"

echo "== Done: episode generated and sent ==" >&2
