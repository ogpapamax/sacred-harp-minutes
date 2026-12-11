#!/bin/bash
# Deploy Sacred Harp Minutes to GitHub Pages.
# Requires: GH_TOKEN exported (fine-grained PAT with Contents: Read/Write on the repo),
#           repo papamax/sacred-harp-minutes already created, Pages enabled (once).
set -euo pipefail
cd "$(dirname "$0")"

REPO="ogpapamax/sacred-harp-minutes"
: "${GH_TOKEN:?export GH_TOKEN=<your personal access token> first}"
: "${1:?usage: deploy.sh \"commit message\"}"
MSG="$1"

git init -q -b main 2>/dev/null || true
git config user.name "ogpapamax"
git config user.email "ogpapamax@users.noreply.github.com"
git add -A

# SESSION.md reminder: app changed but SESSION.md didn't -> 5s pause to reconsider
if git diff --cached --quiet -- ../SESSION.md 2>/dev/null || [ ! -f ../SESSION.md ]; then
  if ! git diff --cached --quiet -- ../src/ ../singing-minutes.html 2>/dev/null; then
    echo "NOTE: src/ or the build changed but SESSION.md did not."
    echo "If this change affects the startup facts (books, tests, rules), update SESSION.md."
    echo "Continuing in 5 seconds — Ctrl-C to abort and update it first."
    sleep 5
  fi
fi

git commit -q -m "$MSG" 2>/dev/null || echo "nothing to commit"
git remote remove origin 2>/dev/null || true
git remote add origin "https://ogpapamax:${GH_TOKEN}@github.com/${REPO}.git"
git fetch -q origin main 2>/dev/null || true
git push -q -u origin main && echo "Pushed to ${REPO}. Pages will redeploy in 1-2 min: https://ogpapamax.github.io/sacred-harp-minutes/"
