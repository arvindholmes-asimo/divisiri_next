# Test server on Hostinger KVM 1

This runs a **private test copy with ordering closed**. It is not ready to sell:
it shows products whose claims are not approved, so keep the site password on.
Do not add Razorpay keys or prices, and do not change `APP_ENV` to `production`.

## 1. Build (on your computer, Docker running)
```bash
sh scripts/build-images.sh
```
This writes `dist/divisiri-shop-<tag>/` with `images.tar.gz`, its checksum, `compose.yml`,
`Caddyfile` and `.env.example`. Do not build on the server.

## 2. Prepare the server (once)
- Install Docker Engine with the Compose plugin. `uname -m` must print `x86_64`.
- Add 2 GB of swap:
  ```bash
  sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile
  sudo mkswap /swapfile && sudo swapon /swapfile
  echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
  ```
- Allow only ports 22, 80 and 443 in the Hostinger firewall.
- Add a DNS `A` record for your test hostname that points at the server. Change no other record.

## 3. Upload and load
```bash
scp -r dist/divisiri-shop-<tag> <user>@<server>:~/shop
# on the server
cd ~/shop
sha256sum -c images.tar.gz.sha256
gunzip -c images.tar.gz | docker load
cp .env.example .env && chmod 600 .env   # then fill it in
```
`ls -a` shows the hidden `.env.example`.

## 4. First start
```bash
docker compose up -d --wait postgres redis
docker compose run --rm migrate
docker compose run --rm seed             # prints MEDUSA_PUBLISHABLE_KEY; add it to .env
docker compose up -d
docker compose ps                        # every service should become healthy
docker compose run --rm medusa-server node_modules/.bin/medusa user -e <email> -p <password>
```
The last command can stay in your shell history; clear it, or change the password afterwards.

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

## Back up
```bash
docker compose exec -T postgres pg_dump -U shop -Fc medusa > medusa-$(date +%F).dump
```
Copy the file off the server. This is a manual backup; automatic off-server backups are still
needed before launch. Product images uploaded in the admin are not kept across updates.

## Update and roll back
Build and upload the new folder, load its images, then:
1. Back up.
2. Set the new `IMAGE_TAG` in `.env` and copy over `compose.yml` and `Caddyfile`.
3. `docker compose run --rm migrate && docker compose up -d`

To roll back, restore the old `IMAGE_TAG` and run `docker compose up -d`. This does not undo
database migrations. If the old version fails on the new database, restore the backup from step 1.

`docker compose down` keeps your data. `docker compose down -v` **deletes it**.
