import { test, mock } from "node:test";
import assert from "node:assert/strict";

let transactionHandler;

mock.module(
    new URL("../lib/prisma.js", import.meta.url),
    {
        defaultExport: {
            $transaction: (...args) =>
                transactionHandler(...args),
        },
    }
);

const {
    withTransaction,
    advancePostRevision,
} = await import("../lib/transaction.js");

const POST_ID = "507f1f77bcf86cd799439011";

function databaseError(code) {
    return Object.assign(
        new Error("Synthetic database failure"),
        { code }
    );
}

test("Transaction succeeds on first attempt", async () => {
    let attempts = 0;

    transactionHandler = async (operation) => {
        attempts++;
        return operation({});
    };

    const result = await withTransaction(
        async () => "success"
    );

    assert.equal(result, "success");
    assert.equal(attempts, 1);
});

test("P2034 retries with a fresh transaction", async () => {
    let attempts = 0;

    transactionHandler = async (operation) => {
        attempts++;

        if (attempts < 3) {
            throw databaseError("P2034");
        }

        return operation({ attempt: attempts });
    };

    const result = await withTransaction(
        async (tx) => tx.attempt
    );

    assert.equal(result, 3);
    assert.equal(attempts, 3);
});

test("P2034 retry limit is three attempts", async () => {
    let attempts = 0;
    const failure = databaseError("P2034");

    transactionHandler = async () => {
        attempts++;
        throw failure;
    };

    await assert.rejects(
        withTransaction(async () => {}),
        (error) => error === failure
    );

    assert.equal(attempts, 3);
});

for (const code of [
    "P2002",
    "P2028",
    "P2025",
    "UNKNOWN_COMMIT_RESULT",
]) {
    test(`${code} is not automatically retried`, async () => {
        let attempts = 0;
        const failure = databaseError(code);

        transactionHandler = async () => {
            attempts++;
            throw failure;
        };

        await assert.rejects(
            withTransaction(async () => {}),
            (error) => error === failure
        );

        assert.equal(attempts, 1);
    });
}

const revisionCases = [
    ["missing", undefined, 1],
    ["null", null, 1],
    ["zero", 0, 1],
    ["existing", 15, 16],
    ["integer rollover", 2147483647, 0],
];

for (const [name, revision, expected] of revisionCases) {
    test(`Revision handles ${name}`, async () => {
        const writes = [];

        const tx = {
            post: {
                update: async (query) => {
                    writes.push(query);
                    return { id: POST_ID };
                },
            },
        };

        const post = { id: POST_ID };

        if (revision !== undefined) {
            post.revision = revision;
        }

        await advancePostRevision(tx, post);

        assert.deepEqual(writes, [{
            where: { id: POST_ID },
            data: { revision: expected },
            select: { id: true },
        }]);
    });
}

for (const revision of [
    -1,
    1.5,
    "invalid",
    2147483648,
    NaN,
]) {
    test(`Invalid revision rejected: ${revision}`, async () => {
        let writes = 0;

        const tx = {
            post: {
                update: async () => {
                    writes++;
                },
            },
        };

        await assert.rejects(
            advancePostRevision(tx, {
                id: POST_ID,
                revision,
            }),
            /Invalid property revision/
        );

        assert.equal(writes, 0);
    });
}
