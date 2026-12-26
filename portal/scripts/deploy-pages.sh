#!/usr/bin/env bash
# Build the portal and publish dist/ to the gh-pages branch of every git remote (Cisco GitHub and github.com).
set -euo pipefail

cd "$(dirname "$0")/.."
REMOTES=()
while read -r name; do REMOTES+=("$name|$(git remote get-url "$name")"); done < <(git remote)
SHA="$(git rev-parse --short HEAD)"

npm run build

STAGE="$(mktemp -d)"
trap 'rm -rf "$STAGE"' EXIT
cp -R dist/. "$STAGE/"
touch "$STAGE/.nojekyll"

cd "$STAGE"
git init -q -b gh-pages
git add -A
git commit -q -m "Deploy study portal from $SHA"
failed=0
for r in "${REMOTES[@]}"; do
  if GIT_TERMINAL_PROMPT=0 git push -q --force "${r#*|}" gh-pages; then
    echo "Published to gh-pages on ${r%%|*}."
  else
    echo "Could not publish to ${r%%|*} (check credentials)." >&2
    failed=1
  fi
done
exit $failed
