#!/bin/sh
# Builds the shop and Medusa images for an x86-64 server and packs every image the test
# server needs into one file. Usage, from anywhere: sh scripts/build-images.sh
set -eu
cd "$(dirname "$0")/.."

# The legal pages print these. Do not package a shop that still shows "[to be filled]".
if grep -q '\[to be filled\]' src/lib/business.ts && [ "${ALLOW_LEGAL_PLACEHOLDERS:-}" != 1 ]; then
  echo "src/lib/business.ts still has [to be filled] details. Fill them in, or set ALLOW_LEGAL_PLACEHOLDERS=1 for a private test build." >&2
  exit 1
fi

PLATFORM=linux/amd64
TAG="$(date +%Y%m%d)-$(git rev-parse --short HEAD)"
# Marks images that contain work not yet committed.
[ -z "$(git status --porcelain)" ] || TAG="$TAG-local"

docker buildx build --platform "$PLATFORM" --load -t "divisiri-shop-web:$TAG" -f Dockerfile .
docker buildx build --platform "$PLATFORM" --load -t "divisiri-shop-backend:$TAG" -f backend/Dockerfile .

OTHERS="postgres:18-alpine redis:7.4-alpine caddy:2-alpine"
for image in $OTHERS; do
  docker pull --platform "$PLATFORM" "$image"
done

OUT="dist/divisiri-shop-$TAG"
mkdir -p "$OUT"
# shellcheck disable=SC2086 # OTHERS is a list
docker save --platform "$PLATFORM" -o "$OUT/images.tar" \
  "divisiri-shop-web:$TAG" "divisiri-shop-backend:$TAG" $OTHERS
gzip -f "$OUT/images.tar"

cp infra/deploy/compose.yml infra/deploy/Caddyfile infra/deploy/.env.example \
  infra/deploy/backup.sh docs/deploy.md "$OUT/"
(cd "$OUT" && shasum -a 256 images.tar.gz > images.tar.gz.sha256)

echo
echo "IMAGE_TAG=$TAG"
echo "Upload this folder to the server: $OUT"
