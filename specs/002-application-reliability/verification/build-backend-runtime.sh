#!/usr/bin/env bash
set -euo pipefail
D=specs/002-application-reliability/verification
CTX=$(mktemp -d)
trap 'rm -rf "$CTX"' EXIT
mkdir "$CTX/prisma"
cp api/package.json api/yarn.lock "$CTX/"
cp api/prisma/schema.prisma "$CTX/prisma/"
cp "$D/Dockerfile.backend" "$CTX/Dockerfile"
(cd "$CTX"; shasum -a 256 package.json yarn.lock prisma/schema.prisma Dockerfile)
TAG=reactestate-002-reproducible:br07
if docker image inspect "$TAG" >/dev/null 2>&1; then echo 'Refusing to replace existing image'; exit 1; fi
docker build --platform linux/arm64 --no-cache --progress plain -t "$TAG" "$CTX" 2>&1 | tee "$D/br07-build.log"
docker image inspect "$TAG" --format '{{.Id}}' | tee "$D/br07-runtime-id.txt"
