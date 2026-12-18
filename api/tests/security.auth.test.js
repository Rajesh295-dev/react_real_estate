
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import jwt from "jsonwebtoken";

import { verifyToken } from "../middleware/verifyToken.js";

const TEST_SECRET = randomBytes(32).toString("hex");
const TEST_USER_ID = "synthetic-user-001";

let originalSecret;

before(() => {
    originalSecret = process.env.JWT_SECRET_KEY;
    process.env.JWT_SECRET_KEY = TEST_SECRET;
});

after(() => {
    if (originalSecret === undefined) {
        delete process.env.JWT_SECRET_KEY;
    } else {
        process.env.JWT_SECRET_KEY = originalSecret;
    }
});

function createToken(payload = {}, options = {}) {
    return jwt.sign(
        {
            id: TEST_USER_ID,
            ...payload,
        },
        TEST_SECRET,
        {
            expiresIn: "5m",
            ...options,
        }
    );
}

function executeMiddleware(cookies) {
    const req = { cookies };

    const result = {
        statusCode: null,
        body: null,
        nextCalls: 0,
    };

    const res = {
        status(code) {
            result.statusCode = code;
            return this;
        },

        json(body) {
            result.body = body;
            return this;
        },
    };

    verifyToken(req, res, () => {
        result.nextCalls++;
    });

    return { req, ...result };
}

function assertRejected(result, expectedStatus) {
    assert.equal(result.statusCode, expectedStatus);
    assert.equal(result.nextCalls, 0);
    assert.equal(result.req.userId, undefined);
    assert.equal(result.req.isAdmin, undefined);
}

test("SEC-001 AUTH: missing cookies are rejected", () => {
    const result = executeMiddleware(undefined);

    assertRejected(result, 401);
});

test("SEC-001 AUTH: missing token is rejected", () => {
    const result = executeMiddleware({});

    assertRejected(result, 401);
});

test("SEC-001 AUTH: empty token is rejected", () => {
    const result = executeMiddleware({ token: "" });

    assertRejected(result, 401);
});

test("SEC-001 AUTH: malformed JWT is rejected", () => {
    const result = executeMiddleware({
        token: "invalid-synthetic-token",
    });

    assertRejected(result, 403);
});

test("SEC-001 AUTH: incorrect signing secret is rejected", () => {
    const token = jwt.sign(
        { id: TEST_USER_ID },
        randomBytes(32).toString("hex"),
        { expiresIn: "5m" }
    );

    const result = executeMiddleware({ token });

    assertRejected(result, 403);
});

test("SEC-001 AUTH: expired JWT is rejected", () => {
    const token = createToken({}, { expiresIn: -60 });

    const result = executeMiddleware({ token });

    assertRejected(result, 403);
});

test("SEC-001 AUTH: valid synthetic JWT is accepted", () => {
    const result = executeMiddleware({
        token: createToken(),
    });

    assert.equal(result.statusCode, null);
    assert.equal(result.nextCalls, 1);
});

test("SEC-001 AUTH: authenticated user identity is assigned", () => {
    const result = executeMiddleware({
        token: createToken(),
    });

    assert.equal(result.req.userId, TEST_USER_ID);
    assert.equal(result.nextCalls, 1);
});

test("SEC-001 AUTH: admin defaults to false", () => {
    const result = executeMiddleware({
        token: createToken(),
    });

    assert.equal(result.req.isAdmin, false);
    assert.equal(result.nextCalls, 1);
});

test("SEC-001 AUTH: signed admin flag is preserved", () => {
    const result = executeMiddleware({
        token: createToken({ isAdmin: true }),
    });

    assert.equal(result.req.isAdmin, true);
    assert.equal(result.nextCalls, 1);
});

test("SEC-001 AUTH: authentication payload is not logged", () => {
    const capturedLogs = [];

    const originalLog = console.log;
    const originalError = console.error;

    try {
        console.log = (...args) => {
            capturedLogs.push(args);
        };

        console.error = (...args) => {
            capturedLogs.push(args);
        };

        const result = executeMiddleware({
            token: createToken(),
        });

        assert.equal(result.nextCalls, 1);
        assert.equal(capturedLogs.length, 0);

    } finally {
        console.log = originalLog;
        console.error = originalError;
    }
});
