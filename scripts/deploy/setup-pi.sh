#!/usr/bin/env bash
set -euo pipefail

# One-time migration of the existing deployment. Run with sudo on the Pi.
[[ "$EUID" -eq 0 ]] || { echo 'Run this script with sudo' >&2; exit 1; }
app_user=${SUDO_USER:?Run sudo from the application account}
[[ "$app_user" != root ]]
app_home=$(getent passwd "$app_user" | cut -d: -f6)
app_group=$(id -gn "$app_user")
repo="$app_home/Code/MyRock"
deploy_root=/srv/myrock-deploy
[[ -f "$repo/backend/.env" && -f /srv/myrock/index.html ]]
for tool in node npm rsync caddy curl flock python3 visudo; do command -v "$tool" > /dev/null; done
[[ -f /etc/systemd/system/myrock.service ]]

install -d -o "$app_user" -g "$app_group" -m 755 "$deploy_root" "$deploy_root/releases"
if [[ ! -L "$deploy_root/current" ]]; then
    [[ ! -e "$deploy_root/current" ]] || { echo 'current must be a symlink' >&2; exit 1; }
    initial="$deploy_root/releases/bootstrap-$(date +%Y%m%d-%H%M%S)"
    install -d -m 755 "$initial/backend" "$initial/frontend"
    rsync -a --exclude=.env "$repo/backend/" "$initial/backend/"
    rsync -a /srv/myrock/ "$initial/frontend/"
    ln -s "$repo/backend/.env" "$initial/backend/.env"
    chown -R "$app_user:$app_group" "$initial"
    chmod -R a+rX "$initial/frontend"
    ln -s "$initial" "$deploy_root/current"
    chown -h "$app_user:$app_group" "$deploy_root/current"
fi

backup=$(mktemp -d /etc/caddy/myrock-setup.XXXXXX)
cp -a /etc/caddy/Caddyfile "$backup/Caddyfile"
override=/etc/systemd/system/myrock.service.d/20-github-actions.conf
if [[ -f "$override" ]]; then cp -a "$override" "$backup/service.conf"; fi
sudoers=/etc/sudoers.d/myrock-deploy
if [[ -f "$sudoers" ]]; then cp -a "$sudoers" "$backup/sudoers"; fi
restore() {
    status=$?
    trap - EXIT
    if [[ "$status" -ne 0 ]]; then
        echo "Setup failed; restoring configuration from $backup" >&2
        cp -a "$backup/Caddyfile" /etc/caddy/Caddyfile
        if [[ -f "$backup/service.conf" ]]; then cp -a "$backup/service.conf" "$override"; else rm -f "$override"; fi
        if [[ -f "$backup/sudoers" ]]; then cp -a "$backup/sudoers" "$sudoers"; else rm -f "$sudoers"; fi
        systemctl daemon-reload
        systemctl restart myrock.service || true
        systemctl reload caddy.service || true
    fi
    exit "$status"
}
trap restore EXIT

python3 <<'PY'
from pathlib import Path
import re
path = Path('/etc/caddy/Caddyfile')
text = path.read_text()
text, count = re.subn(r'(?m)^([ \t]*)root \* /srv/myrock[ \t]*$',
                     r'\1root * /srv/myrock-deploy/current/frontend', text)
if not count and 'root * /srv/myrock-deploy/current/frontend' not in text:
    raise SystemExit('Expected myRock web root was not found; inspect Caddyfile')
text = text.replace('handle /api/* {', '@myrock_backend path /api/* /auth/* /static/*\n    handle @myrock_backend {')
path.write_text(text)
PY
caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile
install -d -m 755 "$(dirname "$override")"
printf '[Service]\nWorkingDirectory=%s/current/backend\n' "$deploy_root" > "$override"
printf '%s ALL=(root) NOPASSWD: /usr/bin/systemctl restart myrock.service\n' "$app_user" > "$backup/new-sudoers"
visudo -cf "$backup/new-sudoers"
install -o root -g root -m 440 "$backup/new-sudoers" "$sudoers"
systemctl daemon-reload
systemctl restart myrock.service
systemctl reload caddy.service
healthy=false
for attempt in {1..20}; do
    if curl --fail --silent --max-time 3 http://127.0.0.1:9000/ > /dev/null; then healthy=true; break; fi
    sleep 1
done
[[ "$healthy" == true ]]
curl --fail --silent --show-error --max-time 15 https://myrock.mazita.fr/ > /dev/null
printf 'Pi ready for GitHub Actions. Configuration backup: %s\n' "$backup"
