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


    const { default: jwt } = await import("jsonwebtoken");
    const { randomBytes } = await import("node:crypto");

    process.env.JWT_SECRET_KEY =
        randomBytes(32).toString("hex");

    process.env.CLIENT_URL = "http://localhost:5173";

    const appModule = await import("../../app.js");
    const app = appModule.default ?? appModule.app;

    assert.equal(typeof app?.listen, "function");

    const server = app.listen(0, "127.0.0.1");

    try {
        if (!server.listening) {
            await new Promise((resolve, reject) => {
                server.once("listening", resolve);
                server.once("error", reject);
            });
        }

        const base =
            `http://127.0.0.1:${server.address().port}/api`;

        const token = (userId) => jwt.sign(
            { id: userId },
            process.env.JWT_SECRET_KEY,
            {
                algorithm: "HS256",
                expiresIn: "5m",
            }
        );

        const tokenA = token(userA.id);
        const tokenB = token(userB.id);

        async function request(
            method,
            path,
            credential,
            body
        ) {
            const headers = {};

            if (credential) {
                headers.Cookie = `token=${credential}`;
            }

            if (body !== undefined) {
                headers["Content-Type"] = "application/json";
            }

            const response = await fetch(base + path, {
                method,
                headers,
                body: body === undefined
                    ? undefined
                    : JSON.stringify(body),
                signal: AbortSignal.timeout(10000),
            });

            return {
                status: response.status,
                headers: response.headers,
                body: await response.json(),
            };
        }

        function privateCache(response, varyCookie = false) {
            const cache = response.headers.get("cache-control") || "";

            assert.match(cache, /private/i);
            assert.match(cache, /no-store/i);

            if (varyCookie) {
                assert.match(
                    response.headers.get("vary") || "",
                    /Cookie/i
                );
            }
        }

        const path = `/users/saved/${postA.id}`;

        for (const method of ["PUT", "DELETE"]) {
            const response = await request(method, path);
            assert.equal(response.status, 401);
        }

        pass("Explicit endpoints reject missing authentication");

        for (const method of ["PUT", "DELETE"]) {
            const response = await request(
                method, path, "invalid-token"
            );

            assert.equal(response.status, 401);
        }

        pass("Explicit endpoints reject invalid authentication with 401");

        const saved = await request("PUT", path, tokenA);

        assert.equal(saved.status, 200);
        assert.deepEqual(saved.body, {
            postId: postA.id,
            isSaved: true,
        });

        privateCache(saved);

        pass("Authenticated PUT response contract");

        const repeated = await request("PUT", path, tokenA);

        assert.equal(repeated.status, 200);
        assert.equal(repeated.body.isSaved, true);
        assert.equal(await count(userA.id, postA.id), 1);

        pass("HTTP PUT remains idempotent");

        const removed = await request("DELETE", path, tokenA);

        assert.equal(removed.status, 200);
        assert.deepEqual(removed.body, {
            postId: postA.id,
            isSaved: false,
        });

        privateCache(removed);

        assert.equal(await count(userA.id, postA.id), 0);
        assert.equal(await count(userB.id, postA.id), 1);

        pass("HTTP DELETE preserves other accounts");

        const repeatedDelete =
            await request("DELETE", path, tokenA);

        assert.equal(repeatedDelete.status, 200);
        assert.equal(repeatedDelete.body.isSaved, false);

        pass("HTTP DELETE remains idempotent");

        for (const method of ["PUT", "DELETE"]) {
            const response = await request(
                method,
                "/users/saved/invalid",
                tokenA
            );

            assert.equal(response.status, 400);
        }

        pass("HTTP malformed property IDs rejected");

        for (const method of ["PUT", "DELETE"]) {
            const response = await request(
                method,
                "/users/saved/000000000000000000000000",
                tokenA
            );

            assert.equal(response.status, 404);
        }

        pass("HTTP missing properties rejected");

        const anonymous = await request(
            "GET", `/posts/${postA.id}`
        );

        assert.equal(anonymous.status, 200);
        assert.equal(anonymous.body.isSaved, false);
        assert.equal("revision" in anonymous.body, false);

        privateCache(anonymous, true);

        pass("Anonymous detail is private and not personalized");

        const invalidOptional = await request(
            "GET",
            `/posts/${postA.id}`,
            "invalid-token"
        );

        assert.equal(invalidOptional.status, 200);
        assert.equal(invalidOptional.body.isSaved, false);

        privateCache(invalidOptional, true);

        pass("Invalid optional authentication remains anonymous");

        const detailA = await request(
            "GET", `/posts/${postA.id}`, tokenA
        );

        const detailB = await request(
            "GET", `/posts/${postA.id}`, tokenB
        );

        assert.equal(detailA.status, 200);
        assert.equal(detailB.status, 200);
        assert.equal(detailA.body.isSaved, false);
        assert.equal(detailB.body.isSaved, true);

        privateCache(detailA, true);
        privateCache(detailB, true);

        pass("Property detail isolates account saved state");

        for (const [credential, expected] of [
            [undefined, false],
            [tokenA, false],
            [tokenB, true],
        ]) {
            const response = await request(
                "GET", "/posts", credential
            );

            assert.equal(response.status, 200);
            assert.ok(Array.isArray(response.body));

            const property = response.body.find(
                item => item.id === postA.id
            );

            assert.ok(property);
            assert.equal(property.isSaved, expected);

            assert.ok(response.body.every(item =>
                typeof item.isSaved === "boolean" &&
                !("revision" in item)
            ));

            privateCache(response, true);
        }

        pass("Search responses isolate saved state and cache");

        const profileA = await request(
            "GET", "/users/profilePosts", tokenA
        );

        const profileB = await request(
            "GET", "/users/profilePosts", tokenB
        );

        assert.equal(profileA.status, 200);
        assert.equal(profileB.status, 200);

        assert.ok(profileA.body.savedPosts.some(
            item => item.id === postB.id
        ));

        assert.ok(!profileA.body.savedPosts.some(
            item => item.id === postA.id
        ));

        assert.ok(profileB.body.savedPosts.some(
            item => item.id === postA.id
        ));

        for (const profile of [profileA, profileB]) {
            assert.ok(profile.body.savedPosts.every(
                item => item.isSaved === true &&
                    !("revision" in item)
            ));

            assert.ok(profile.body.userPosts.every(
                item => typeof item.isSaved === "boolean" &&
                    !("revision" in item)
            ));

            privateCache(profile, true);
        }

        pass("Profile saved state is account-specific");

        const legacySave = await request(
            "POST",
            "/users/save",
            tokenA,
            { postId: postA.id }
        );

        assert.equal(legacySave.status, 200);
        assert.deepEqual(legacySave.body, {
            message: "saved post  Successfully!",
        });

        const legacyRemove = await request(
            "POST",
            "/users/save",
            tokenA,
            { postId: postA.id }
        );

        assert.equal(legacyRemove.status, 200);
        assert.deepEqual(legacyRemove.body, {
            message: "saved post removed Successfully!",
        });

        pass("Legacy HTTP response compatibility");


        // F08: Extended backend acceptance.

        const expiredToken = jwt.sign(
            { id: userA.id },
            process.env.JWT_SECRET_KEY,
            { algorithm: "HS256", expiresIn: -60 }
        );

        for (const method of ["PUT", "DELETE"]) {
            assert.equal(
                (await request(method, path, expiredToken)).status,
                401
            );
        }

        pass("Expired JWT rejected by explicit endpoints");

        const missingAccountToken =
            token("000000000000000000000000");

        for (const method of ["PUT", "DELETE"]) {
            assert.equal(
                (await request(
                    method, path, missingAccountToken
                )).status,
                401
            );
        }

        pass("Nonexistent account JWT rejected");

        const legacyInvalid = await request(
            "POST",
            "/users/save",
            "invalid-token",
            { postId: postA.id }
        );

        assert.equal(legacyInvalid.status, 403);

        pass("Legacy authentication behavior preserved");

        // Account deletion removes only its own saves.
        const departing = await createUser("departing-account");
        const departingToken = token(departing.id);

        await mutate(departing.id, postA.id, "save");
        await mutate(departing.id, postB.id, "save");

        const unauthorizedAccountDelete = await request(
            "DELETE",
            `/users/${departing.id}`,
            tokenA
        );

        assert.equal(unauthorizedAccountDelete.status, 403);

        assert.equal(
            await prisma.savedPost.count({
                where: { userId: departing.id }
            }),
            2
        );

        pass("Unauthorized account deletion preserves saves");

        const accountDelete = await request(
            "DELETE",
            `/users/${departing.id}`,
            departingToken
        );

        assert.equal(accountDelete.status, 200);

        assert.equal(
            await prisma.user.findUnique({
                where: { id: departing.id }
            }),
            null
        );

        assert.equal(
            await prisma.savedPost.count({
                where: { userId: departing.id }
            }),
            0
        );

        assert.equal(await count(userB.id, postA.id), 1);
        assert.equal(await count(userA.id, postB.id), 1);

        pass("Account deletion removes only departing user's saves");

        for (const method of ["PUT", "DELETE"]) {
            assert.equal(
                (await request(
                    method, path, departingToken
                )).status,
                401
            );
        }

        pass("Deleted account cannot mutate saved properties");

        // Repeated concurrent account deletion/save races.
        for (let i = 0; i < 10; i++) {
            const account = await createUser(`account-race-${i}`);
            const credential = token(account.id);

            const [saveResult, deleteResult] =
                await Promise.all([
                    request("PUT", path, credential),
                    request(
                        "DELETE",
                        `/users/${account.id}`,
                        credential
                    ),
                ]);

            assert.equal(deleteResult.status, 200);
            assert.ok([200, 401].includes(saveResult.status));

            assert.equal(
                await prisma.user.findUnique({
                    where: { id: account.id }
                }),
                null
            );

            assert.equal(
                await prisma.savedPost.count({
                    where: { userId: account.id }
                }),
                0
            );
        }

        pass("Ten account deletion/save races leave no orphans");

        // Populated property detail and saved associations.
        const detailedPost =
            await createPost("Detailed deletion fixture");

        await prisma.postDetail.create({
            data: {
                postId: detailedPost.id,
                desc: "Synthetic property description",
                size: 100,
            },
        });

        await mutate(userA.id, detailedPost.id, "save");
        await mutate(userB.id, detailedPost.id, "save");

        const detailDelete = await request(
            "DELETE",
            `/posts/${detailedPost.id}`,
            tokenA
        );

        assert.equal(detailDelete.status, 200);

        assert.equal(
            await prisma.post.findUnique({
                where: { id: detailedPost.id }
            }),
            null
        );

        assert.equal(
            await prisma.postDetail.count({
                where: { postId: detailedPost.id }
            }),
            0
        );

        assert.equal(
            await prisma.savedPost.count({
                where: { postId: detailedPost.id }
            }),
            0
        );

        pass("Property deletion removes populated dependent records");

        // Exercise real transaction rollback after dependent writes.
        const {
            withTransaction,
            advanceUserRevision,
            advancePostRevision,
        } = await import("../../lib/transaction.js");

        const rollbackUser =
            await createUser("rollback-account");

        const rollbackPost =
            await createPost("Rollback fixture");

        await mutate(
            rollbackUser.id,
            rollbackPost.id,
            "save"
        );

        const beforeUser = await prisma.user.findUnique({
            where: { id: rollbackUser.id }
        });

        const beforePost = await prisma.post.findUnique({
            where: { id: rollbackPost.id }
        });

        const failure = new Error("Synthetic rollback marker");

        await assert.rejects(
            withTransaction(async tx => {
                await advanceUserRevision(tx, beforeUser);
                await advancePostRevision(tx, beforePost);

                await tx.savedPost.deleteMany({
                    where: {
                        userId: rollbackUser.id,
                        postId: rollbackPost.id,
                    },
                });

                throw failure;
            }),
            error => error === failure
        );

        assert.equal(
            (await prisma.user.findUnique({
                where: { id: rollbackUser.id }
            })).revision,
            beforeUser.revision
        );

        assert.equal(
            (await prisma.post.findUnique({
                where: { id: rollbackPost.id }
            })).revision,
            beforePost.revision
        );

        assert.equal(
            await count(rollbackUser.id, rollbackPost.id),
            1
        );

        pass("Failed transaction restores both revisions and association");

        // User response protection.
        const { default: bcrypt } = await import("bcrypt");

        const testPassword = "synthetic-login-password";

        const loginUser = await prisma.user.create({
            data: {
                username: "response-protection",
                email: "response-protection@example.invalid",
                password: await bcrypt.hash(testPassword, 10),
            },
        });

        const login = await request(
            "POST",
            "/auth/login",
            undefined,
            {
                username: loginUser.username,
                password: testPassword,
            }
        );

        assert.equal(login.status, 200);
        assert.equal(login.body.id, loginUser.id);
        assert.equal("password" in login.body, false);
        assert.equal("revision" in login.body, false);

        pass("Login excludes password and internal revision");

        const updated = await request(
            "PUT",
            `/users/${loginUser.id}`,
            token(loginUser.id),
            { username: "response-protection-updated" }
        );

        assert.equal(updated.status, 200);
        assert.equal("password" in updated.body, false);
        assert.equal("revision" in updated.body, false);

        pass("Profile update excludes password and internal revision");

        // Final referential integrity inventory.
        for (const association of await prisma.savedPost.findMany()) {
            assert.ok(await prisma.user.findUnique({
                where: { id: association.userId }
            }));

            assert.ok(await prisma.post.findUnique({
                where: { id: association.postId }
            }));
        }

        pass("Final saved association inventory has no orphans");


        // AD04: Dependency-protected account lifecycle.
        {

        const { addPost } =
            await import("../../controllers/post.controller.js");

        const { postChat } =
            await import("../../controllers/chat.controller.js");

        const { deleteUser } =
            await import("../../controllers/user.controller.js");

        const invoke = async (controller, req) => {
            const res = {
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

            await controller(req, res);
            return res;
        };

        const removeAccount = id =>
            invoke(deleteUser, {
                userId: id,
                params: { id },
            });

        const addProperty = (id, title) =>
            invoke(addPost, {
                userId: id,
                body: {
                    postData: {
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
                    },
                    postDetail: {
                        desc: "Synthetic lifecycle fixture",
                    },
                },
            });

        const addChat = (senderId, receiverId) =>
            invoke(postChat, {
                userId: senderId,
                body: { receiverId },
            });

        const accountExists = async id =>
            Boolean(await prisma.user.findUnique({
                where: { id },
            }));

        // Property dependency independently blocks deletion.
        const owner = await createUser("protected-owner");

        const owned = await addProperty(
            owner.id, "Protected property"
        );

        assert.equal(owned.statusCode, 200);

        await mutate(owner.id, postA.id, "save");

        const ownerBefore = await prisma.user.findUnique({
            where: { id: owner.id },
        });

        const blockedOwner = await request(
            "DELETE",
            `/users/${owner.id}`,
            token(owner.id)
        );

        assert.equal(blockedOwner.status, 409);
        assert.ok(await accountExists(owner.id));

        const preservedPost = await prisma.post.findUnique({
            where: { id: owned.body.id },
        });

        assert.equal(preservedPost.userId, owner.id);

        pass("Owned property independently blocks account deletion");

        assert.equal(
            (await prisma.user.findUnique({
                where: { id: owner.id },
            })).revision,
            ownerBefore.revision
        );

        assert.equal(await count(owner.id, postA.id), 1);

        pass("Rejected deletion rolls back revision and preserves saves");

        // Chat dependency independently blocks deletion.
        const participant =
            await createUser("protected-participant");

        const chat = await addChat(
            participant.id, userB.id
        );

        assert.equal(chat.statusCode, 200);

        const message = await prisma.message.create({
            data: {
                text: "Synthetic protected message",
                userId: participant.id,
                chatId: chat.body.id,
            },
        });

        assert.equal(
            (await request(
                "DELETE",
                `/users/${participant.id}`,
                token(participant.id)
            )).status,
            409
        );

        assert.ok(await accountExists(participant.id));

        assert.ok(await prisma.chat.findUnique({
            where: { id: chat.body.id },
        }));

        assert.ok(await prisma.message.findUnique({
            where: { id: message.id },
        }));

        pass("Chat dependency blocks deletion and preserves messages");

        // Deletion wins before property or chat creation.
        const removedLifecycleAccount = await createUser("removed-lifecycle");

        assert.equal(
            (await removeAccount(removedLifecycleAccount.id)).statusCode,
            200
        );

        assert.equal(
            (await addProperty(
                removedLifecycleAccount.id, "Rejected property"
            )).statusCode,
            401
        );

        assert.equal(
            await prisma.post.count({
                where: { userId: removedLifecycleAccount.id },
            }),
            0
        );

        pass("Deleted account cannot create properties");

        assert.equal(
            (await addChat(removedLifecycleAccount.id, userB.id)).statusCode,
            401
        );

        assert.equal(
            (await addChat(userB.id, removedLifecycleAccount.id)).statusCode,
            404
        );

        assert.equal(
            await prisma.chat.count({
                where: {
                    userIDs: { has: removedLifecycleAccount.id },
                },
            }),
            0
        );

        pass("Deleted account cannot initiate or receive chats");

        // Property creation versus account deletion.
        for (let i = 0; i < 10; i++) {
            const account =
                await createUser(`property-lifecycle-race-${i}`);

            const [created, deleted] = await Promise.all([
                addProperty(account.id, `Race property ${i}`),
                removeAccount(account.id),
            ]);

            const exists = await accountExists(account.id);

            const properties = await prisma.post.count({
                where: { userId: account.id },
            });

            if (deleted.statusCode === 200) {
                assert.equal(created.statusCode, 401);
                assert.equal(exists, false);
                assert.equal(properties, 0);
            } else {
                assert.equal(deleted.statusCode, 409);
                assert.equal(created.statusCode, 200);
                assert.equal(exists, true);
                assert.equal(properties, 1);
            }
        }

        pass("Ten property creation/deletion races preserve integrity");

        // Chat sender deletion and receiver deletion races.
        for (const role of ["sender", "receiver"]) {
            for (let i = 0; i < 10; i++) {
                const account =
                    await createUser(`${role}-lifecycle-race-${i}`);

                const senderId =
                    role === "sender" ? account.id : userB.id;

                const receiverId =
                    role === "receiver" ? account.id : userB.id;

                const [created, deleted] = await Promise.all([
                    addChat(senderId, receiverId),
                    removeAccount(account.id),
                ]);

                const exists = await accountExists(account.id);

                const chats = await prisma.chat.count({
                    where: {
                        userIDs: { has: account.id },
                    },
                });

                if (deleted.statusCode === 200) {
                    assert.equal(
                        created.statusCode,
                        role === "sender" ? 401 : 404
                    );
                    assert.equal(exists, false);
                    assert.equal(chats, 0);
                } else {
                    assert.equal(deleted.statusCode, 409);
                    assert.equal(created.statusCode, 200);
                    assert.equal(exists, true);
                    assert.equal(chats, 1);
                }
            }

            pass(`Ten chat ${role} deletion races preserve integrity`);
        }

        // Complete lifecycle fixture inventory.
        for (const property of await prisma.post.findMany()) {
            assert.ok(property.userId);
            assert.ok(await accountExists(property.userId));
        }

        for (const conversation of await prisma.chat.findMany()) {
            for (const id of conversation.userIDs) {
                assert.ok(await accountExists(id));
            }
        }

        for (const message of await prisma.message.findMany()) {
            assert.ok(await accountExists(message.userId));
            assert.ok(await prisma.chat.findUnique({
                where: { id: message.chatId },
            }));
        }

        pass("All lifecycle fixtures retain valid account references");

        for (const association of await prisma.savedPost.findMany()) {
            assert.ok(await accountExists(association.userId));

            assert.ok(await prisma.post.findUnique({
                where: { id: association.postId },
            }));
        }

        pass("Final saved association integrity remains intact");

        }

        assert.equal(passed, 50);

        console.log(`ACCOUNT LIFECYCLE ACCEPTANCE PASS: ${passed}/50`);


    } finally {
        await new Promise(resolve => server.close(resolve));
    }

} finally {
    await prisma.$disconnect();
}
