import assert from "node:assert/strict";

const databaseUrl = process.env.DATABASE_URL || "";

assert.match(
    databaseUrl,
    /^mongodb:\/\/reactestate-002-mongo:27017\/reactestate_002_api_[0-9_]+\?replicaSet=rs0$/,
    "Refusing to access an unapproved database"
);

const { default: prisma } =
    await import("../../lib/prisma.js");

const { mutateSavedProperty } =
    await import("../../lib/savedProperties.js");

let passed = 0;

function pass(message) {
    passed++;
    console.log(`PASS ${passed}: ${message}`);
}

try {
    assert.equal(await prisma.user.count(), 0);
    assert.equal(await prisma.post.count(), 0);
    assert.equal(await prisma.savedPost.count(), 0);

    pass("Fresh isolated synthetic database");

    const createUser = (name) =>
        prisma.user.create({
            data: {
                username: name,
                email: `${name}@example.invalid`,
                password: "synthetic-not-a-real-password",
            },
        });

    const userA = await createUser("synthetic-a");
    const userB = await createUser("synthetic-b");

    const createPost = (title) =>
        prisma.post.create({
            data: {
                title,
                price: 1000,
                images: [],
                address: "Synthetic address",
                city: "Synthetic city",
                bedroom: 2,
                bathroom: 1,
                latitude: "0",
                longitude: "0",
                type: "rent",
                property: "apartment",
                userId: userA.id,
            },
        });

    const postA = await createPost("Synthetic A");
    const postB = await createPost("Synthetic B");

    const count = (userId, postId) =>
        prisma.savedPost.count({
            where: { userId, postId },
        });

    const mutate = mutateSavedProperty;

    assert.deepEqual(
        await mutate(userA.id, postA.id, "save"),
        { postId: postA.id, isSaved: true }
    );

    assert.equal(await count(userA.id, postA.id), 1);
    pass("Explicit save persists association");

    await mutate(userA.id, postA.id, "save");
    assert.equal(await count(userA.id, postA.id), 1);
    pass("Repeated save is idempotent");

    await mutate(userB.id, postA.id, "save");
    assert.equal(await count(userB.id, postA.id), 1);
    assert.equal(await count(userA.id, postA.id), 1);
    pass("Multiple users can save the same property");

    await mutate(userA.id, postB.id, "save");
    assert.equal(await count(userA.id, postB.id), 1);
    pass("One user can save multiple properties");

    assert.deepEqual(
        await mutate(userA.id, postA.id, "unsave"),
        { postId: postA.id, isSaved: false }
    );

    assert.equal(await count(userA.id, postA.id), 0);
    assert.equal(await count(userB.id, postA.id), 1);
    assert.equal(await count(userA.id, postB.id), 1);
    pass("Unsave preserves unrelated associations");

    await mutate(userA.id, postA.id, "unsave");
    assert.equal(await count(userA.id, postA.id), 0);
    pass("Repeated unsave is idempotent");

    assert.equal(
        (await mutate(userA.id, postA.id, "toggle")).isSaved,
        true
    );

    assert.equal(
        (await mutate(userA.id, postA.id, "toggle")).isSaved,
        false
    );

    pass("Legacy toggle reverses persisted state");

    await assert.rejects(
        mutate(userA.id, "invalid", "save"),
        (error) => error.status === 400
    );

    pass("Malformed property ID rejected");

    await assert.rejects(
        mutate(userA.id, "000000000000000000000000", "save"),
        (error) => error.status === 404
    );

    pass("Missing property rejected");

    await assert.rejects(
        mutate("000000000000000000000000", postA.id, "save"),
        (error) => error.status === 401
    );

    pass("Nonexistent account rejected");

    await prisma.$runCommandRaw({
        update: "Post",
        updates: [{
            q: { _id: { $oid: postA.id } },
            u: { $unset: { revision: "" } },
        }],
    });

    await mutate(userA.id, postA.id, "save");

    assert.equal(
        (await prisma.post.findUnique({
            where: { id: postA.id },
        })).revision,
        1
    );

    pass("Existing MongoDB document with missing revision");

    await prisma.$runCommandRaw({
        update: "Post",
        updates: [{
            q: { _id: { $oid: postA.id } },
            u: { $set: { revision: null } },
        }],
    });

    await mutate(userA.id, postA.id, "unsave");

    assert.equal(
        (await prisma.post.findUnique({
            where: { id: postA.id },
        })).revision,
        1
    );

    pass("Existing MongoDB document with null revision");

    assert.equal(await prisma.savedPost.count(), 2);

    pass("Final association inventory is correct");

    console.log(`INTEGRATION PASS: ${passed}/14`);
} finally {
    await prisma.$disconnect();
}
