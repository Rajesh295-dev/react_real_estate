#!/usr/bin/env bash
set -euo pipefail
BASE=4bbdc96055cc2ccb2824e3b4cb7dd21d2edcd42c
IMAGE=sha256:b51161531c454ffbe3eb89d6944dac931a8ba073072347cbe514077d7f86d758
[[ $(git branch --show-current) == 002-application-reliability && $(git rev-parse HEAD) == "$BASE" ]]
git diff --quiet HEAD -- api/prisma/schema.prisma
[[ $(docker network inspect reactestate-002-isolated --format '{{.Internal}}') == true ]]
[[ $(docker inspect reactestate-002-mongo --format '{{.HostConfig.NetworkMode}}') == reactestate-002-isolated ]]
TMP=$(mktemp -d)
RUNNER="reactestate-002-db-stage1-$$"
DB="reactestate_002_stage1_$(date +%s)_$$"
cleanup(){ docker rm -f "$RUNNER" >/dev/null 2>&1 || true; rm -rf "$TMP"; }
trap cleanup EXIT
cp api/prisma/schema.prisma "$TMP/old.prisma"
python3 - "$TMP" <<'PY'
from pathlib import Path
import sys
p=Path(sys.argv[1]); s=(p/'old.prisma').read_text(); a,b=s.split('model SavedPost {',1); block,c=b.split('\n}',1)
assert block.count('@unique @db.ObjectId')==2
block=block.replace('@unique @db.ObjectId','@db.ObjectId').replace('@@unique([userId, postId])','@@unique([userId, postId])\n  @@index([postId])')
(p/'new.prisma').write_text(a+'model SavedPost {'+block+'\n}'+c)
PY
cat > "$TMP/probe.cjs" <<'JS'
const assert = require('node:assert/strict');
const {PrismaClient}=require('@prisma/client');
const p=new PrismaClient();
const A='000000000000000000000001', B='000000000000000000000002', X='000000000000000000000011', Y='000000000000000000000012';
const save=(userId,postId)=>p.savedPost.create({data:{userId,postId}});
async function duplicate(fn){await assert.rejects(fn,e=>e.code==='P2002');}
async function main(){
 const mode=process.argv[2];
 const indexes=await p.$runCommandRaw({listIndexes:'SavedPost'});
 const keys=indexes.cursor.firstBatch;
 const has=(key,unique)=>keys.some(i=>JSON.stringify(i.key)===JSON.stringify(key)&&Boolean(i.unique)===unique);
 assert(has({userId:1,postId:1},true));
 if(mode==='old'){
  assert(has({userId:1},true)); assert(has({postId:1},true));
  for(const [id,n] of [[A,'a'],[B,'b']]) await p.user.create({data:{id,email:n+'@example.invalid',username:n,password:'synthetic-not-a-login',chatIDs:[]}});
  for(const id of [X,Y]) await p.post.create({data:{id,title:'Synthetic',price:1,images:[],address:'Synthetic',city:'Synthetic',bedroom:1,bathroom:1,latitude:'0',longitude:'0',type:'buy',property:'house',userId:A}});
  await save(A,X); await duplicate(()=>save(A,Y)); await duplicate(()=>save(B,X));
  console.log('PASS original uniqueness defect reproduced');
 }else{
  assert(!has({userId:1},true)); assert(!has({postId:1},true)); assert(has({postId:1},false));
  assert.equal(await p.savedPost.count(),1);
  await save(A,Y); await save(B,X); await duplicate(()=>save(A,X));
  assert.equal(await p.savedPost.count(),3);
  assert.equal((await p.savedPost.deleteMany({where:{userId:A,postId:X}})).count,1);
  assert.equal(await p.savedPost.count({where:{userId:B,postId:X}}),1);
  assert.equal(await p.savedPost.count({where:{userId:A,postId:Y}}),1);
  console.log('PASS corrected indexes, retained data, multi-user/multi-property, duplicate rejection, scoped removal');
 }
 console.log(JSON.stringify(keys));
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>p.$disconnect());
JS
# No project files other than the schema and synthetic probe enter the container.
docker run -d --name "$RUNNER" --network reactestate-002-isolated --user node --workdir /home/node --env "DATABASE_URL=mongodb://reactestate-002-mongo:27017/$DB?replicaSet=rs0" --entrypoint sleep "$IMAGE" infinity >/dev/null
docker exec "$RUNNER" mkdir -p /home/node/qualification
for f in old.prisma new.prisma probe.cjs; do docker exec -i "$RUNNER" sh -c "cat > /home/node/qualification/$f" < "$TMP/$f"; done
run(){ docker exec "$RUNNER" "$@"; }
run ./node_modules/.bin/prisma db push --schema=qualification/old.prisma --skip-generate
run ./node_modules/.bin/prisma generate --schema=qualification/old.prisma
run node qualification/probe.cjs old
# Explicitly authorized only for this fresh synthetic database.
run ./node_modules/.bin/prisma db push --schema=qualification/new.prisma --accept-data-loss --skip-generate
run ./node_modules/.bin/prisma generate --schema=qualification/new.prisma
run node qualification/probe.cjs new
printf 'PASS stage 1 synthetic database: %s\n' "$DB"
printf 'Repository schema unchanged. Synthetic database retained for evidence.\n'
