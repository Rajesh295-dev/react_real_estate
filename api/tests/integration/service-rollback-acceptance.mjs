import assert from "node:assert/strict";

assert.match(
    process.env.DATABASE_URL || "",
    /^mongodb:\/\/reactestate-002-mongo:27017\/reactestate_002_api_[0-9_]+\?replicaSet=rs0$/,
    "Refusing to access an unapproved database"
);

const { default: prisma } =
    await import("../../lib/prisma.js");

const { mutateSavedProperty } =
    await import("../../lib/savedProperties.js");

try {
    assert.equal(await prisma.user.count(), 0);
    assert.equal(await prisma.post.count(), 0);
    assert.equal(await prisma.savedPost.count(), 0);

    const user = await prisma.user.create({
        data: {
            username: "service-rollback-user",
            email: "rollback@example.invalid",
            password: "synthetic-not-a-real-password",
            revision: 0,
        },
    });

    const post = await prisma.post.create({
        data: {
            title: "Synthetic rollback property",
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
            userId: user.id,
            revision: -1,
        },
    });

    console.log("PASS 1: Synthetic fixtures created");

    await assert.rejects(
        mutateSavedProperty(user.id, post.id, "save"),
        /Invalid property revision/
    );

    console.log("PASS 2: Service rejected invalid revision");

    const afterUser = await prisma.user.findUnique({
        where: { id: user.id },
    });

    assert.equal(afterUser.revision, 0);

    console.log("PASS 3: User revision rolled back");

    const afterPost = await prisma.post.findUnique({
        where: { id: post.id },
    });

    assert.equal(afterPost.revision, -1);

    console.log("PASS 4: Property revision unchanged");

    assert.equal(
        await prisma.savedPost.count({
            where: {
                userId: user.id,
                postId: post.id,
            },
        }),
        0
    );

    console.log("PASS 5: No partial saved association");

    await prisma.post.update({
        where: { id: post.id },
        data: { revision: 0 },
    });

    assert.deepEqual(
        await mutateSavedProperty(
            user.id,
            post.id,
            "save"
        ),
        {
            postId: post.id,
            isSaved: true,
        }
    );

    console.log("PASS 6: Valid service operation recovered");

    assert.equal(
        (await prisma.user.findUnique({
            where: { id: user.id },
        })).revision,
        1
    );

    assert.equal(
        (await prisma.post.findUnique({
            where: { id: post.id },
        })).revision,
        1
    );

    assert.equal(
        await prisma.savedPost.count({
            where: {
                userId: user.id,
                postId: post.id,
            },
        }),
        1
    );

    console.log("PASS 7: Recovered state is consistent");

    console.log("SERVICE ROLLBACK ACCEPTANCE: 7/7 PASS");

} finally {
    await prisma.$disconnect();
}
