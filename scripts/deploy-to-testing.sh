#!/usr/bin/env bash

set -euo pipefail

original_branch=$(git symbolic-ref --quiet --short HEAD) || {
  echo "Check out a branch before deploying to testing." >&2
  exit 1
}
commit=$(git rev-parse --verify HEAD)

if [[ "$original_branch" == "testing-repo" ]]; then
  echo "Check out the branch you want to deploy before running this script." >&2
  exit 1
fi

if [[ -n "$(git status --porcelain --untracked-files=normal)" ]]; then
  echo "Commit or stash all changes, including untracked files, before deploying." >&2
  exit 1
fi

restore_branch() {
  local status=$?
  if ! git switch --no-overwrite-ignore "$original_branch"; then
    echo "Failed to return to $original_branch." >&2
    status=1
  fi
  exit "$status"
}

git switch --no-overwrite-ignore testing-repo
trap restore_branch EXIT

git reset --hard "$commit"
git push --force origin testing-repo:testing-repo
