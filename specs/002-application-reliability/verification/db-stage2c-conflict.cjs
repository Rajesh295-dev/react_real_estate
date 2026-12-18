const assert = require("node:assert/strict");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.create({
    data: {
      username: "synthetic_original",
      email: "conflict@example.invalid",
      password: "synthetic-only"
    }
  });

  const options = {
    maxWait: 5000,
    timeout: 20000
  };

  let conflict;

  try {
    await prisma.$transaction(async stale => {
      const original = await stale.user.findUnique({
        where: { id: user.id }
      });

      assert.equal(
        original.username,
        "synthetic_original"
      );

      // Commit a competing write after the first
      // transaction has established its snapshot.
      await prisma.$transaction(async winner => {
        await winner.user.update({
          where: { id: user.id },
          data: { username: "winning_write" }
        });
      }, options);

      console.log("PASS: Competing transaction committed");

      await stale.user.update({
        where: { id: user.id },
        data: { username: "stale_write" }
      });

    }, options);

  } catch (error) {
    conflict = error;
  }

  assert.ok(conflict, "Expected transaction conflict");

  console.log("Observed Prisma error code:", conflict.code);

  assert.equal(
    conflict.code,
    "P2034",
    "Unexpected conflict classification"
  );

  console.log("PASS: Prisma classified write conflict");

  const persisted = await prisma.user.findUnique({
    where: { id: user.id }
  });

  assert.equal(persisted.username, "winning_write");

  console.log("PASS: Stale transaction did not overwrite winner");

  await prisma.$transaction(async fresh => {
    const current = await fresh.user.findUnique({
      where: { id: user.id }
    });

    assert.equal(current.username, "winning_write");

    await fresh.user.update({
      where: { id: user.id },
      data: { username: "retried_write" }
    });
  }, options);

  const final = await prisma.user.findUnique({
    where: { id: user.id }
  });

  assert.equal(final.username, "retried_write");

  console.log("PASS: Fresh transaction retry committed");
  console.log("PASS: Stage 2C write-conflict experiment");
}

main()
  .catch(error => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
