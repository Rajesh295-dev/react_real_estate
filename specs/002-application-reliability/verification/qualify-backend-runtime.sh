#!/usr/bin/env bash
set -euo pipefail
D=specs/002-application-reliability/verification
R=$(cat "$D/br07-runtime-id.txt")
N=reactestate-002-isolated
test "$(docker network inspect "$N" --format '{{.Internal}}')" = true
test "$(docker inspect reactestate-002-mongo --format '{{.State.Running}}')" = true
test "$(docker image inspect "$R" --format '{{.Config.User}}')" = node
git diff --check
manifest(){ git ls-files --cached --others --exclude-standard -- api | LC_ALL=C sort -u | while IFS= read -r f; do shasum -a 256 "$f"; done; }
manifest > "$D/backend-source-br07-candidate.sha256"
COPYFILE_DISABLE=1 tar -cf - api/app.js api/server.js api/package.json api/controllers api/lib api/middleware api/routes api/prisma/schema.prisma api/tests | docker run --rm -i --network none --user node --entrypoint /bin/sh "$R" -c 'set -eu; W=$(mktemp -d); tar -xf - -C "$W"; ln -s /home/node/node_modules "$W/api/node_modules"; cd "$W/api"; unset DATABASE_URL JWT_SECRET_KEY SOCKET_SIGNING_SECRET CLIENT_URL; node --version; yarn --version; yarn --offline test' 2>&1 | tee "$D/br07-regression.tap"
for marker in '# pass 70' '# fail 0' '# skipped 0' '# cancelled 0' '# todo 0'; do grep -Fxq "$marker" "$D/br07-regression.tap"; done
for H in account-lifecycle-acceptance backend-qualified-concurrency service-rollback-acceptance message-atomicity-acceptance property-id-acceptance; do
 DB=reactestate_002_api_$(date +%s)_${RANDOM}_$$
 echo "Synthetic database: $DB" | tee "$D/br07-$H.log"
 COPYFILE_DISABLE=1 tar -cf - api/app.js api/package.json api/controllers api/lib api/middleware api/routes api/prisma/schema.prisma "api/tests/integration/$H.mjs" | docker run --rm -i --network "$N" --user node -e DATABASE_URL="mongodb://reactestate-002-mongo:27017/$DB?replicaSet=rs0" --entrypoint /bin/sh "$R" -c 'set -eu; W=$(mktemp -d); tar -xf - -C "$W"; ln -s /home/node/node_modules "$W/api/node_modules"; cd "$W/api"; unset JWT_SECRET_KEY SOCKET_SIGNING_SECRET CLIENT_URL; ./node_modules/.bin/prisma validate; ./node_modules/.bin/prisma generate; ./node_modules/.bin/prisma db push --skip-generate; node "tests/integration/$1.mjs"' sh "$H" 2>&1 | tee -a "$D/br07-$H.log"
done
grep -Fxq 'SERVICE ROLLBACK ACCEPTANCE: 7/7 PASS' "$D/br07-service-rollback-acceptance.log"
grep -Fxq 'MESSAGE ATOMICITY: PASS' "$D/br07-message-atomicity-acceptance.log"
grep -Fxq 'PROPERTY ID ACCEPTANCE: PASS' "$D/br07-property-id-acceptance.log"
manifest | diff - "$D/backend-source-br07-candidate.sha256"
git diff --check
shasum -a 256 "$D"/br07-*.log "$D/br07-regression.tap" "$D/backend-source-br07-candidate.sha256"
echo 'BR07 execution complete; review all suite counts before acceptance.'
