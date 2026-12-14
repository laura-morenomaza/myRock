#!/usr/bin/env bash
set -euo pipefail

# Runs as the application user on the Pi. Database migrations are separate.
deploy_root=/srv/myrock-deploy
release=${1:?Pass the absolute release directory}
case "$release" in
    "$deploy_root"/releases/*) ;;
    *) echo 'Unexpected release directory' >&2; exit 1 ;;
esac
release_id=${release##*/}
[[ "$release_id" =~ ^[0-9a-f]{40}-[0-9]+-[0-9]+$ ]] || exit 1
[[ -d "$release/backend" && -f "$release/frontend/index.html" ]] || exit 1
[[ -L "$deploy_root/current" ]] || { echo 'Run the Pi setup first' >&2; exit 1; }

exec 9>"$deploy_root/.deploy.lock"
flock -w 600 9
previous=$(readlink -f "$deploy_root/current")
[[ "$previous" != "$release" ]] || { echo 'Release already active'; exit 0; }
[[ -f "$previous/backend/.env" ]] || { echo 'Backend configuration is missing' >&2; exit 1; }
ln -s "$(readlink -f "$previous/backend/.env")" "$release/backend/.env"

cd "$release/backend"
npm ci --omit=dev --no-audit --no-fund
# Verify the existing database before changing the running application.
node <<'JS'
require('dotenv').config({ quiet: true });
const db = require('./utils/db.include.js');
db.query('SELECT 1').then(() => db.end()).catch(error => {
    console.error('Database check failed:', error.code || error.name);
    process.exitCode = 1;
    return db.end();
});
JS

switched=false
rollback() {
    status=$?
    trap - EXIT
    rm -f "$deploy_root/.current-next"
    if [[ "$status" -ne 0 && "$switched" == true ]]; then
        echo 'Deployment failed; restoring the previous release' >&2
        ln -s "$previous" "$deploy_root/.current-next"
        mv -Tf "$deploy_root/.current-next" "$deploy_root/current"
        sudo -n /usr/bin/systemctl restart myrock.service || true
    fi
    exit "$status"
}
trap rollback EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
ln -s "$release" "$deploy_root/.current-next"
mv -Tf "$deploy_root/.current-next" "$deploy_root/current"
switched=true
sudo -n /usr/bin/systemctl restart myrock.service

healthy=false
for attempt in {1..20}; do
    if curl --fail --silent --max-time 3 http://127.0.0.1:9000/ > /dev/null; then
        healthy=true
        break
    fi
    sleep 1
done
[[ "$healthy" == true ]] || { echo 'Backend did not recover' >&2; exit 1; }
# Test HTTPS and routing through Caddy before declaring this release healthy.
[[ "$(curl --fail --silent --show-error --max-time 15 https://myrock.mazita.fr/deploy-version.txt)" == "$release_id" ]]
curl --fail --silent --show-error --max-time 15 https://myrock.mazita.fr/api/climbing-areas/list > /dev/null
printf 'Release %s is healthy\n' "$release_id"
