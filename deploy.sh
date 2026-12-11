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
git config user.name "papamax"
git config user.email "sacredharpminutesapp.9iiep@simplelogin.com"
git add -A
git commit -q -m "$MSG" 2>/dev/null || echo "nothing to commit"
git remote remove origin 2>/dev/null || true
git remote add origin "https://ogpapamax:${GH_TOKEN}@github.com/${REPO}.git"
git fetch -q origin main 2>/dev/null || true
git push -q -u origin main && echo "Pushed to ${REPO}. Pages will redeploy in 1-2 min: https://ogpapamax.github.io/sacred-harp-minutes/"
