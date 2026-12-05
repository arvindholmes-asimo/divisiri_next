#!/bin/sh
# Saves a dump of the shop database in ./backups, next to compose.yml, and checks that
# the file is readable. Run on the server: sh backup.sh
# It deletes nothing. Copy dumps off the server and remove old ones yourself.
set -eu
cd "$(dirname "$0")"

# Dumps will hold customer details.
umask 077
mkdir -p backups
FILE="backups/medusa-$(date +%Y%m%d-%H%M%S).dump"

# A failed dump keeps the .part name, so it can never pass for a good backup.
docker compose exec -T postgres pg_dump -U shop -Fc medusa < /dev/null > "$FILE.part"
docker compose exec -T postgres pg_restore --list < "$FILE.part" > /dev/null
mv "$FILE.part" "$FILE"

echo "Saved $FILE ($(wc -c < "$FILE" | tr -d ' ') bytes)"
