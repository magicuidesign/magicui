#!/bin/sh
# Run with sh apps/www/tests/registry-hook.sh from the repository root.
set -eu

root=$(git rev-parse --show-toplevel)
fixture=$(mktemp -d "${TMPDIR:-/tmp}/magicui-hook.XXXXXXXX")
case "$fixture" in
  "${TMPDIR:-/tmp}"/magicui-hook.????????) ;;
  *) exit 1 ;;
esac
trap 'rm -rf "$fixture"' EXIT
cp "$root/lefthook.yml" "$fixture/"
cd "$fixture"
git init -q
mkdir -p apps/www/lib apps/www/scripts apps/www/config
touch apps/www/lib/prop-reference.ts apps/www/scripts/build-registry.mts apps/www/scripts/extract-props.ts
git add apps
git -c core.hooksPath=/dev/null -c commit.gpgSign=false \
  -c user.name=Test -c user.email=test@example.com commit -qm initial
touch apps/www/config/site.ts
git add apps/www/config/site.ts

for input in apps/www/lib/* apps/www/scripts/*; do
  echo "unstaged edit" > "$input"
  if output=$("$root/node_modules/.bin/lefthook" run pre-commit --job registry-inputs --no-auto-install 2>&1); then
    echo "Registry job accepted unstaged changes in $input"
    exit 1
  fi
  echo "$output" | grep -F "Stage or stash" || { echo "$output"; exit 1; }
  git restore "$input"
done

mkdir -p node_modules/.bin
printf '#!/bin/sh\nexec "%s/node_modules/.bin/oxfmt" "$@"\n' "$root" > node_modules/.bin/oxfmt
chmod +x node_modules/.bin/oxfmt
script=apps/www/scripts/build-registry.mts
echo 'export const value=1' > "$script"
git add "$script"
"$root/node_modules/.bin/lefthook" run pre-commit --job registry-inputs --job format --no-auto-install
git show ":$script" | grep -F 'export const value = 1'
git diff --quiet -- "$script"
