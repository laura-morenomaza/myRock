# Deploy myRock with GitHub Actions

The workflow checks backend JavaScript syntax, installs dependencies and builds Vue on a GitHub-hosted runner using Node 22. Pull requests run these checks. A push to `main`, or a manual run on `main`, also deploys when the repository variable `PI_DEPLOY_ENABLED` is `true`.

## First setup

1. Run `sudo bash scripts/deploy/setup-pi.sh` on the Pi from a checkout containing this script. It expects the existing service `myrock`, backend configuration at `~/Code/MyRock/backend/.env`, and public files in `/srv/myrock`.
2. Add a dedicated deployment SSH public key to the application user's `~/.ssh/authorized_keys`, prefixed with `restrict`. Store its private key in the GitHub Actions secret `PI_SSH_KEY`.
3. Set `PI_KNOWN_HOSTS` to a trusted SSH known-hosts entry for the Pi's public SSH hostname. Obtain the host public key through an already trusted Pi connection. The workflow requires host verification.
4. Set repository variables `PI_HOST` (currently `mazita.fr`) and `PI_USER` (currently `laurless`). Oracle forwards public TCP 22 through WireGuard to the Pi. Keep `PI_DEPLOY_ENABLED` unset until setup succeeds, then set it to `true` and run **Check and deploy myRock** from the Actions tab on `main`.

Setup creates `/srv/myrock-deploy`, copies the existing running application into a bootstrap release, changes the systemd working directory and Caddy web root to a shared `current` symlink, and allows the application user to restart only `myrock.service` without a password. It also forwards `/auth/*` and `/static/*` to Node, alongside `/api/*`. Configuration backups are stored under `/etc/caddy/myrock-setup.*`. A setup failure restores the previous service and Caddy configuration.

## Each deployment

GitHub packages the committed backend and compiled frontend. Secrets, local uncommitted changes and backend `node_modules` are excluded. The Pi installs its own production dependencies, which is necessary for ARM64 native modules such as bcrypt. The existing `.env` is linked into the new release. MariaDB is checked with `SELECT 1`; database creation scripts and migrations are not run.

The release becomes active by replacing one symlink. The backend restarts, then local health, the public release marker and the public climbing-area API are checked. If activation or those checks fail, the previous release is restored and restarted. Compilation or dependency-installation failures leave the active version in place. A file lock serializes activation, in addition to workflow concurrency.

Caddy keeps serving during deployment. Its files and Node code switch together, with a brief backend restart. Users already viewing the old page may need to refresh after an update. Sessions currently held in Node memory are lost at restart. Release directories are retained for rollback and should be monitored for disk usage.

The existing `.env` and MariaDB data stay on the Pi. Keep `~/Code/MyRock/backend/.env` in place after setup. GitHub only deploys committed versions on `main`; feature branches and uncommitted work are not published.

## Manual rollback

Choose the full path of a previous directory under `/srv/myrock-deploy/releases`, then on the Pi replace `current` under the same lock used by deployments:

```bash
(
  flock -x 9
  previous=/srv/myrock-deploy/releases/REPLACE_WITH_PREVIOUS_RELEASE
  test -f "$previous/backend/server.js" && test -f "$previous/frontend/index.html" || exit 1
  ln -s "$previous" /srv/myrock-deploy/.current-next
  mv -Tf /srv/myrock-deploy/.current-next /srv/myrock-deploy/current
  sudo /usr/bin/systemctl restart myrock.service
) 9>/srv/myrock-deploy/.deploy.lock
```

A rollback changes application code and static files. Database migrations, when needed, require their own backup and rollback plan.
