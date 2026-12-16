#!/usr/bin/env bash
# Runs the plugin's tests on a copy of the working tree: tracked files plus new ones not ignored, as they are on disk now.
# A copy keeps local files that are not part of the plugin (logs, bench output) out of the run.
set -euo pipefail
cd "$(dirname "$0")/.."
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
git ls-files -z --cached --others --exclude-standard | while IFS= read -r -d '' f; do
  [ -f "$f" ] && cp --parents -- "$f" "$tmp"
done
cd "$tmp"
CLAUDE_CODE_ENABLE_FUNCTION_HOOKS=1 claude plugin test .
