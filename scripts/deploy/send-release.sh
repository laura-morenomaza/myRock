#!/usr/bin/env bash
set -euo pipefail

: "${PI_HOST:?Missing PI_HOST repository variable}"
: "${PI_USER:?Missing PI_USER repository variable}"
: "${PI_SSH_KEY:?Missing PI_SSH_KEY repository secret}"
: "${PI_KNOWN_HOSTS:?Missing PI_KNOWN_HOSTS repository secret}"
: "${GITHUB_SHA:?Run this script from GitHub Actions}"
: "${GITHUB_RUN_ID:?}"
: "${GITHUB_RUN_ATTEMPT:?}"
: "${RUNNER_TEMP:?}"
[[ "$PI_HOST" =~ ^[a-zA-Z0-9][a-zA-Z0-9.-]*$ ]]
[[ "$PI_USER" =~ ^[a-z_][a-z0-9_-]*$ ]]
release_id="$GITHUB_SHA-$GITHUB_RUN_ID-$GITHUB_RUN_ATTEMPT"
release="/srv/myrock-deploy/releases/$release_id"
[[ "$release_id" =~ ^[0-9a-f]{40}-[0-9]+-[0-9]+$ ]]
ssh_dir=$(mktemp -d "$RUNNER_TEMP/myrock-ssh.XXXXXX")
package=$(mktemp -d "$RUNNER_TEMP/myrock-release.XXXXXX")
cleanup() { rm -rf "$ssh_dir" "$package"; }
trap cleanup EXIT
umask 077
printf '%s\n' "$PI_SSH_KEY" > "$ssh_dir/key"
printf '%s\n' "$PI_KNOWN_HOSTS" > "$ssh_dir/known_hosts"
umask 022
ssh_options=(-i "$ssh_dir/key" -o BatchMode=yes -o IdentitiesOnly=yes
    -o StrictHostKeyChecking=yes -o "UserKnownHostsFile=$ssh_dir/known_hosts"
    -o ConnectTimeout=15 -o ServerAliveInterval=15 -o ServerAliveCountMax=3)
target="$PI_USER@$PI_HOST"

# Only committed backend files are packaged; credentials stay on the Pi.
git archive "$GITHUB_SHA" backend | tar -x -C "$package"
cp -a frontend/dist "$package/frontend"
printf '%s\n' "$release_id" > "$package/frontend/deploy-version.txt"
cp scripts/deploy/activate-release.sh "$package/activate.sh"
ssh "${ssh_options[@]}" "$target" "test -d /srv/myrock-deploy/releases && mkdir '$release'"
printf -v rsync_ssh '%q ' ssh "${ssh_options[@]}"
rsync -rltz --chmod=D755,F644 -e "$rsync_ssh" "$package/" "$target:$release/"
ssh "${ssh_options[@]}" "$target" "bash '$release/activate.sh' '$release'"
