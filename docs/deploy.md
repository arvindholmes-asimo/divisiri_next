# Test server on Hostinger KVM 1

This runs a **private test copy with ordering closed**. It is not ready to sell:
it shows products whose claims are not approved, so keep the site password on.
Do not add Razorpay keys or prices, and do not change `APP_ENV` to `production`.

## 1. Build (on your computer, Docker running)
```bash
sh scripts/build-images.sh
```
This writes `dist/divisiri-shop-<tag>/` with `images.tar.gz`, its checksum, `compose.yml`,
`Caddyfile`, `backup.sh` and `.env.example`. Do not build on the server.

## 2. Prepare the server (once)
- Install Docker Engine with the Compose plugin. `uname -m` must print `x86_64`.
- Make Docker start after a reboot: `sudo systemctl enable docker`. If your server user is
  not `root` and not in the `docker` group, put `sudo` before every `docker` and
  `sh backup.sh` command below.
- Add 2 GB of swap:
  ```bash
  sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile
  sudo mkswap /swapfile && sudo swapon /swapfile
  echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
  ```
- Allow only ports 22, 80 and 443 in the Hostinger firewall.
- Add a DNS `A` record for your test hostname that points at the server. Change no other record.

## 3. Upload and load
Each build is uploaded to its own folder. The shop always runs from `~/shop`, which keeps
your `.env` and backups.
```bash
scp -r dist/divisiri-shop-<tag> <user>@<server>:~/
# on the server
cd ~/divisiri-shop-<tag>
sha256sum -c images.tar.gz.sha256
gunzip -c images.tar.gz | docker load
mkdir -p ~/shop && cp compose.yml Caddyfile backup.sh .env.example ~/shop/
cd ~/shop
cp .env.example .env && chmod 600 .env   # first time only, then fill it in
```
`ls -a` shows the hidden `.env.example`. Use a long random site password: wrong guesses are
not rate limited.

## 4. First start
```bash
docker compose up -d --wait postgres redis
docker compose run --rm migrate
docker compose run --rm seed             # prints MEDUSA_PUBLISHABLE_KEY; add it to .env
docker compose up -d
docker compose ps                        # every service should become healthy
docker compose exec medusa-server node_modules/.bin/medusa user -e <email> -p <password>
```
The last command runs inside the running container, so it does not start another one.
It can stay in your shell history; clear it, or change the password afterwards.

## 5. Check
- `https://<hostname>` asks for the site password, then shows the shop. Checkout stays closed.
- `https://<hostname>/api/health` also asks for the password, then returns `{"status":"ok"}`.
- `docker stats` shows memory and CPU. If the server runs short, move to a larger plan.

## Admin
The admin is not public. Open a tunnel from your computer and leave it running:
```bash
ssh -L 9443:127.0.0.1:9443 <user>@<server>
```
Then open `https://localhost:9443/app`. The browser warns about the certificate because Caddy
made it itself. Continue only while your own tunnel is open.

Do not upload images in the admin: uploads are not supported yet and would be lost on an
update. Catalogue thumbnails in the admin may look broken.

## Back up
```bash
cd ~/shop && sh backup.sh
```
This saves `backups/medusa-<date>-<time>.dump` and checks only that its contents list can be
read. Copy the file off the server. It deletes nothing, so remove old dumps yourself.
This is a manual backup; automatic off-server backups are still needed before launch.

To prove that a dump restores, load it into a new database and compare the row counts
(products, variants, admin users, orders). They match if nothing changed after the dump.
```bash
docker compose exec -T postgres createdb -U shop restore_check
docker compose exec -T postgres pg_restore -U shop -d restore_check --exit-on-error < backups/<file>.dump
for db in medusa restore_check; do
  docker compose exec -T postgres psql -U shop -d $db -Atc \
    'select (select count(*) from product), (select count(*) from product_variant), (select count(*) from "user"), (select count(*) from "order")'
done
```
`createdb` fails if `restore_check` already exists; use another name.

## Automatic updates (merge to main)
Once the server has been set up by hand (steps 1 to 4), every merge to `main` updates it by
itself, after CI passes: `.github/workflows/deploy.yml` builds the images, uploads them,
takes a backup, runs the migration and the catalogue seed, and restarts the shop. If the new
version does not become healthy it puts the previous `IMAGE_TAG` back. The site stays behind
its password with ordering closed. Nothing is deployed from pull requests or other branches.

Because the seed runs on every update, **the catalogue files in the repo are the source of
truth**: names, products and prices edited by hand in the Medusa admin are overwritten.

One-time setup, on your computer:
```bash
ssh-keygen -t ed25519 -f ~/divisiri-deploy -N '' -C divisiri-deploy   # no passphrase: CI cannot type one
ssh-copy-id -i ~/divisiri-deploy.pub <user>@<server>                  # lets this key log in
ssh-keyscan -t ed25519 <server-ip-or-hostname>                        # prints the server's identity line
```
Then in GitHub: repository, Settings, Secrets and variables, Actions, New repository secret:

| Secret | Value |
|---|---|
| `DEPLOY_HOST` | server IP or hostname |
| `DEPLOY_USER` | the server login used above |
| `DEPLOY_SSH_KEY` | the whole contents of `~/divisiri-deploy` (the private key) |
| `DEPLOY_KNOWN_HOSTS` | the line printed by `ssh-keyscan` |

Delete `~/divisiri-deploy` from your computer afterwards if you do not need it. Until all four
secrets exist the workflow skips itself with a warning. To pause automatic updates, delete
one of them. Progress and errors are on the repository's Actions tab, under "Deploy".

A failed update that rolled back does not undo database migrations; see the next section.

## Update and roll back
Build the new folder, upload it and load its images as in step 3, without copying any files yet.
The shop is offline for part of this update, which leaves more memory for the migration.
1. In `~/shop`, run `sh backup.sh`.
2. Copy `compose.yml`, `Caddyfile` and `backup.sh` from the new folder into `~/shop`, and set
   the new `IMAGE_TAG` in `.env`.
3. ```bash
   docker compose stop web medusa-server medusa-worker
   docker compose run --rm migrate
   docker compose up -d --wait
   docker compose restart caddy   # reads the new Caddyfile
   ```

To roll back, copy `compose.yml` and `Caddyfile` from the old folder, restore the old
`IMAGE_TAG`, then run `docker compose up -d --wait` and `docker compose restart caddy`.
This does not undo database migrations. If the old version fails on the new database, put the
backup from step 1 in its place. The newer database is renamed, not deleted, and anything
written after the dump is not in the restored copy.
```bash
docker compose stop web medusa-server medusa-worker
docker compose exec -T postgres createdb -U shop medusa_restored
docker compose exec -T postgres pg_restore -U shop -d medusa_restored --exit-on-error < backups/<file>.dump
docker compose exec -T postgres psql -U shop -d postgres -v ON_ERROR_STOP=1 --single-transaction \
  -c 'alter database medusa rename to medusa_replaced' \
  -c 'alter database medusa_restored rename to medusa'
docker compose up -d --wait
```

`docker compose down` keeps your data. `docker compose down -v` **deletes it**.
