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


    const { deletePost } =
        await import("../../controllers/post.controller.js");

    async function deleteProperty(userId, postId) {
        const response = {
            statusCode: 200,
            body: null,
            status(code) {
                this.statusCode = code;
                return this;
            },
            json(body) {
                this.body = body;
                return this;
            },
        };

        await deletePost({
            params: { id: postId },
            userId,
        }, response);

        return response;
    }

    // Concurrent saves of the same association.
    const samePost = await createPost("Concurrent same pair");

    const sameResults = await Promise.all([
        mutate(userA.id, samePost.id, "save"),
        mutate(userA.id, samePost.id, "save"),
    ]);

    assert.ok(sameResults.every(result => result.isSaved));
    assert.equal(await count(userA.id, samePost.id), 1);

    pass("Concurrent same-pair saves remain unique");

    // Concurrent saves by different users.
    const sharedPost = await createPost("Concurrent shared");

    await Promise.all([
        mutate(userA.id, sharedPost.id, "save"),
        mutate(userB.id, sharedPost.id, "save"),
    ]);

    assert.equal(await count(userA.id, sharedPost.id), 1);
    assert.equal(await count(userB.id, sharedPost.id), 1);

    pass("Concurrent different-user saves are preserved");

    // Opposing operations must produce a valid serial outcome.
    const opposingPost = await createPost("Opposing operations");

    const opposingResults = await Promise.all([
        mutate(userA.id, opposingPost.id, "save"),
        mutate(userA.id, opposingPost.id, "unsave"),
    ]);

    assert.equal(opposingResults[0].isSaved, true);
    assert.equal(opposingResults[1].isSaved, false);

    const opposingCount =
        await count(userA.id, opposingPost.id);

    assert.ok([0, 1].includes(opposingCount));

    pass("Opposing concurrent operations complete");

    // Unauthorized deletion must preserve data.
    const unauthorized = await deleteProperty(
        userB.id,
        sharedPost.id
    );

    assert.equal(unauthorized.statusCode, 403);

    assert.ok(await prisma.post.findUnique({
        where: { id: sharedPost.id },
    }));

    assert.equal(await count(userA.id, sharedPost.id), 1);
    assert.equal(await count(userB.id, sharedPost.id), 1);

    pass("Unauthorized deletion preserves property and saves");

    // Save first, then delete.
    const saveFirst = await createPost("Save before delete");

    await mutate(userB.id, saveFirst.id, "save");

    const deleted = await deleteProperty(
        userA.id,
        saveFirst.id
    );

    assert.equal(deleted.statusCode, 200);

    assert.equal(await prisma.post.findUnique({
        where: { id: saveFirst.id },
    }), null);

    assert.equal(await prisma.savedPost.count({
        where: { postId: saveFirst.id },
    }), 0);

    pass("Deletion removes previously saved associations");

    // Delete first, then attempt save.
    const deleteFirst = await createPost("Delete before save");

    assert.equal(
        (await deleteProperty(
            userA.id,
            deleteFirst.id
        )).statusCode,
        200
    );

    await assert.rejects(
        mutate(userB.id, deleteFirst.id, "save"),
        error => error.status === 404
    );

    assert.equal(await count(userB.id, deleteFirst.id), 0);

    pass("Deleted property cannot acquire a new save");

    // Exercise concurrent save/delete repeatedly.
    for (let iteration = 0; iteration < 10; iteration++) {
        const racePost = await createPost(
            `Save delete race ${iteration}`
        );

        const [saveResult, deleteResult] =
            await Promise.allSettled([
                mutate(userB.id, racePost.id, "save"),
                deleteProperty(userA.id, racePost.id),
            ]);

        assert.equal(deleteResult.status, "fulfilled");
        assert.equal(deleteResult.value.statusCode, 200);

        if (saveResult.status === "rejected") {
            assert.equal(saveResult.reason.status, 404);
        } else {
            assert.equal(saveResult.value.isSaved, true);
        }

        assert.equal(await prisma.post.findUnique({
            where: { id: racePost.id },
        }), null);

        assert.equal(await prisma.savedPost.count({
            where: { postId: racePost.id },
        }), 0);
    }

    pass("Ten concurrent save/delete races leave no orphans");

    // Check all remaining saved associations.
    const associations = await prisma.savedPost.findMany();

    for (const association of associations) {
        assert.ok(await prisma.post.findUnique({
            where: { id: association.postId },
        }));

        assert.ok(await prisma.user.findUnique({
            where: { id: association.userId },
        }));
    }

    pass("Remaining associations reference existing records");


    // Compatibility with historical User documents.
    const historicalUser =
        await createUser("historical-user");

    for (const update of [
        { $unset: { revision: "" } },
        { $set: { revision: null } },
    ]) {
        await prisma.$runCommandRaw({
            update: "User",
            updates: [{
                q: { _id: { $oid: historicalUser.id } },
                u: update,
            }],
        });

        await mutate(
            historicalUser.id,
            postA.id,
            "save"
        );

        assert.equal(
            (await prisma.user.findUnique({
                where: { id: historicalUser.id },
            })).revision,
            1
        );
    }

    pass("Missing and null User revisions remain compatible");

    const { deleteUser } =
        await import("../../controllers/user.controller.js");

    const departing =
        await createUser("relationship-owner");

    const retainedPost =
        await createPost("Retained owned property");

    await prisma.post.update({
        where: { id: retainedPost.id },
        data: { userId: departing.id },
    });

    const retainedDetail =
        await prisma.postDetail.create({
            data: {
                postId: retainedPost.id,
                desc: "Synthetic retained property",
            },
        });

    const retainedChat = await prisma.chat.create({
        data: {
            userIDs: [departing.id, userB.id],
            seenBy: [],
        },
    });

    const retainedMessage =
        await prisma.message.create({
            data: {
                text: "Synthetic retained message",
                userId: departing.id,
                chatId: retainedChat.id,
            },
        });

    await mutate(
        departing.id,
        postA.id,
        "save"
    );

    await mutate(
        userB.id,
        retainedPost.id,
        "save"
    );

    const response = {
        statusCode: 200,
        body: null,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(body) {
            this.body = body;
            return this;
        },
    };

    await deleteUser({
        params: { id: departing.id },
        userId: departing.id,
    }, response);

    console.log(
        "Account relationship deletion response:",
        response.statusCode,
        response.body
    );

    assert.equal(response.statusCode, 200);

    assert.equal(
        await prisma.user.findUnique({
            where: { id: departing.id },
        }),
        null
    );

    const remainingPost =
        await prisma.post.findUnique({
            where: { id: retainedPost.id },
        });

    assert.ok(remainingPost);

    console.log(
        "Retained property owner:",
        remainingPost.userId
    );

    assert.ok(await prisma.postDetail.findUnique({
        where: { id: retainedDetail.id },
    }));

    assert.equal(
        await count(userB.id, retainedPost.id),
        1
    );

    assert.equal(
        await prisma.savedPost.count({
            where: { userId: departing.id },
        }),
        0
    );

    pass("Account deletion preserves owned property and other user's saves");

    const remainingChat =
        await prisma.chat.findUnique({
            where: { id: retainedChat.id },
        });

    assert.ok(remainingChat);

    assert.ok(await prisma.message.findUnique({
        where: { id: retainedMessage.id },
    }));

    console.log(
        "Deleted account remains in chat membership:",
        remainingChat.userIDs.includes(departing.id)
    );

    pass("Account deletion preserves chat and message records");

    assert.equal(passed, 25);

    console.log(`FINAL CONCURRENCY PASS: ${passed}/25`);


} finally {
    await prisma.$disconnect();
}
