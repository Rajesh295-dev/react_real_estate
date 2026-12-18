
import { test, before, after, afterEach, mock } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import jwt from "jsonwebtoken";

const TEST_SECRET = randomBytes(32).toString("hex");
const TEST_USER_ID = "synthetic-user-001";
const OTHER_USER_ID = "synthetic-user-002";

const unexpectedCalls = [];

let server;
let baseURL;

const originalSecret = process.env.JWT_SECRET_KEY;
const originalClientURL = process.env.CLIENT_URL;

function blockedDependency(name) {
    return new Proxy(Object.create(null), {
        get(_target, property) {
            const operation = `${name}.${String(property)}`;

            unexpectedCalls.push(operation);

            throw new Error(
                `Unexpected infrastructure access: ${operation}`
            );
        },
    });
}

// Permit only explicitly controlled synthetic property lookups.
const blockedPrisma = blockedDependency("Prisma");
const propertyLookups = [];
let expectedPropertyId = null;

const syntheticPrisma = new Proxy(blockedPrisma, {
    get(target, property) {
        if (property === "post" && expectedPropertyId !== null) {
            return new Proxy(Object.create(null), {
                get(_target, operation) {
                    if (operation === "findUnique") {
                        return async (query) => {
                            propertyLookups.push(query.where.id);
                            assert.equal(
                                query.where.id,
                                expectedPropertyId
                            );
                            return null;
                        };
                    }
                    return blockedDependency("Prisma.post")[operation];
                },
            });
        }
        return Reflect.get(target, property);
    },
});

mock.module(
    new URL("../lib/prisma.js", import.meta.url),
    {
        defaultExport: syntheticPrisma,
    }
);

// Prevent native password operations.
mock.module("bcrypt", {
    defaultExport: blockedDependency("bcrypt"),
});

// Prevent external HTTP requests.
mock.module("axios", {
    defaultExport: blockedDependency("Axios"),
});

before(async () => {
    process.env.JWT_SECRET_KEY = TEST_SECRET;
    process.env.CLIENT_URL = "http://localhost";

    const { default: app } = await import("../app.js");

    server = app.listen(0, "127.0.0.1");

    await once(server, "listening");

    baseURL = `http://127.0.0.1:${server.address().port}`;
});

afterEach(() => {
    const calls = unexpectedCalls.splice(0);

    assert.deepEqual(
        calls,
        [],
        "Unexpected infrastructure access occurred"
    );
});

after(async () => {
    try {
        if (server) {
            await new Promise((resolve, reject) => {
                server.close((error) => {
                    if (error) {
                        reject(error);
                    } else {
                        resolve();
                    }
                });
            });
        }
    } finally {
        mock.restoreAll();

        if (originalSecret === undefined) {
            delete process.env.JWT_SECRET_KEY;
        } else {
            process.env.JWT_SECRET_KEY = originalSecret;
        }

        if (originalClientURL === undefined) {
            delete process.env.CLIENT_URL;
        } else {
            process.env.CLIENT_URL = originalClientURL;
        }
    }
});

function createToken(options = {}) {
    return jwt.sign(
        {
            id: TEST_USER_ID,
            isAdmin: false,
        },
        TEST_SECRET,
        {
            expiresIn: "5m",
            ...options,
        }
    );
}

async function request(
    path,
    { method = "GET", token, body } = {}
) {
    const headers = {};

    if (token !== undefined) {
        headers.Cookie = `token=${token}`;
    }

    if (body !== undefined) {
        headers["Content-Type"] = "application/json";
    }

    const response = await fetch(`${baseURL}${path}`, {
        method,
        headers,
        body: body === undefined
            ? undefined
            : JSON.stringify(body),
        redirect: "manual",
        signal: AbortSignal.timeout(5000),
    });

    return {
        status: response.status,
        headers: response.headers,
        body: await response.text(),
    };
}

const removedEndpoints = [
    "/api/debug",
    "/api/set-cookie",
    "/api/get-cookie",
    "/api/test-token",
    "/api/test/should-be-logged-in",
    "/api/test/should-be-admin",
    "/api/users",
];

for (const endpoint of removedEndpoints) {
    test(`SEC-001 HTTP: GET ${endpoint} returns 404`, async () => {
        const response = await request(endpoint);

        assert.equal(response.status, 404);
        assert.equal(response.headers.get("set-cookie"), null);
    });
}

test("SEC-001 HTTP: health endpoint remains functional", async () => {
    const response = await request("/api/health");

    assert.equal(response.status, 200);

    assert.deepEqual(
        JSON.parse(response.body),
        { status: "OK" }
    );
});

const protectedEndpoints = [
    {
        method: "GET",
        path: "/api/users/profilePosts",
    },
    {
        method: "GET",
        path: "/api/users/notification",
    },
    {
        method: "POST",
        path: "/api/users/save",
        body: { postId: "synthetic-post-001" },
    },
    {
        method: "PUT",
        path: `/api/users/${TEST_USER_ID}`,
        body: { username: "synthetic-user" },
    },
    {
        method: "DELETE",
        path: `/api/users/${TEST_USER_ID}`,
    },
];

for (const endpoint of protectedEndpoints) {
    test(
        `SEC-001 HTTP: ${endpoint.method} ${endpoint.path} rejects missing token`,
        async () => {
            const response = await request(endpoint.path, {
                method: endpoint.method,
                body: endpoint.body,
            });

            assert.equal(response.status, 401);

            assert.deepEqual(
                JSON.parse(response.body),
                { message: "Token is missing" }
            );
        }
    );
}

test("SEC-001 HTTP: invalid JWT is rejected", async () => {
    const response = await request(
        "/api/users/profilePosts",
        { token: "invalid-synthetic-token" }
    );

    assert.equal(response.status, 403);
});

test("SEC-001 HTTP: expired JWT is rejected", async () => {
    const response = await request(
        "/api/users/profilePosts",
        { token: createToken({ expiresIn: -60 }) }
    );

    assert.equal(response.status, 403);
});

test("SEC-001 HTTP: cross-user update is rejected", async () => {
    const response = await request(
        `/api/users/${OTHER_USER_ID}`,
        {
            method: "PUT",
            token: createToken(),
            body: {
                username: "unauthorized-update",
            },
        }
    );

    assert.equal(response.status, 403);

    assert.deepEqual(
        JSON.parse(response.body),
        { message: "Not Authorized!" }
    );
});

test("SEC-001 HTTP: cross-user deletion is rejected", async () => {
    const response = await request(
        `/api/users/${OTHER_USER_ID}`,
        {
            method: "DELETE",
            token: createToken(),
        }
    );

    assert.equal(response.status, 403);

    assert.deepEqual(
        JSON.parse(response.body),
        { message: "Not Authorized!" }
    );
});


test("SEC-002 HTTP: obsolete property endpoint returns 404", async () => {
    const response = await request("/api/zillowData");
    assert.equal(response.status, 404);
    assert.equal(response.headers.get("set-cookie"), null);
});

for (const id of ["507f1f77bcf86cd799439011", "12345678"]) {
    test(`SEC-002 HTTP: property ${id} validates identifier before lookup`, async () => {
        expectedPropertyId = id;
        propertyLookups.length = 0;

        try {
            const response = await request(`/api/posts/${id}`);

            assert.equal(response.status, 404);
            assert.deepEqual(
                JSON.parse(response.body),
                { message: "Post not found" }
            );
            assert.deepEqual(propertyLookups, id.length === 24 ? [id] : []);
        } finally {
            expectedPropertyId = null;
            propertyLookups.length = 0;
        }
    });
}


test("SEC-003 HTTP: socket ticket requires authentication", async () => {
    const response = await request("/api/auth/socket-ticket", {
        method: "POST",
    });

    assert.equal(response.status, 401);
});

test("SEC-003 HTTP: JWT without identity is rejected", async () => {
    const token = jwt.sign({}, TEST_SECRET, {
        expiresIn: "5m",
    });

    const response = await request("/api/users/profilePosts", {
        token,
    });

    assert.equal(response.status, 403);
});

test("SEC-003 HTTP: alternate JWT algorithm is rejected", async () => {
    const response = await request("/api/users/profilePosts", {
        token: createToken({ algorithm: "HS384" }),
    });

    assert.equal(response.status, 403);
});

test("SEC-003 HTTP: malformed profile fields are rejected", async () => {
    const response = await request(`/api/users/${TEST_USER_ID}`, {
        method: "PUT",
        token: createToken(),
        body: {
            username: { set: "unexpected-operation" },
        },
    });

    assert.equal(response.status, 400);
});

test("SEC-003 HTTP: malformed property creation is rejected", async () => {
    const response = await request("/api/posts", {
        method: "POST",
        token: createToken(),
        body: {
            postData: [],
            postDetail: {},
        },
    });

    assert.equal(response.status, 400);
});

test("SEC-003 HTTP: property ownership-only update is rejected", async () => {
    const response = await request("/api/posts/synthetic-post", {
        method: "PUT",
        token: createToken(),
        body: {
            userId: OTHER_USER_ID,
        },
    });

    assert.equal(response.status, 400);
});

test("SEC-003 HTTP: invalid message rejected before database access", async () => {
    const response = await request("/api/messages/synthetic-chat", {
        method: "POST",
        token: createToken(),
        body: {
            text: { unexpected: true },
        },
    });

    assert.equal(response.status, 400);
});

test("SEC-003 HTTP: weak socket signing secret rejected", async () => {
    const original = process.env.SOCKET_SIGNING_SECRET;

    try {
        process.env.SOCKET_SIGNING_SECRET = "weak";

        const response = await request("/api/auth/socket-ticket", {
            method: "POST",
            token: createToken(),
        });

        assert.equal(response.status, 503);
    } finally {
        if (original === undefined) {
            delete process.env.SOCKET_SIGNING_SECRET;
        } else {
            process.env.SOCKET_SIGNING_SECRET = original;
        }
    }
});

test("SEC-003 HTTP: API issues scoped socket credential", async () => {
    const original = process.env.SOCKET_SIGNING_SECRET;
    const secret = randomBytes(48).toString("hex");

    try {
        process.env.SOCKET_SIGNING_SECRET = secret;

        const response = await request("/api/auth/socket-ticket", {
            method: "POST",
            token: createToken(),
        });

        assert.equal(response.status, 200);
        assert.equal(response.headers.get("cache-control"), "no-store");

        const { ticket } = JSON.parse(response.body);

        const payload = jwt.verify(ticket, secret, {
            algorithms: ["HS256"],
            audience: "reactestate-socket",
            issuer: "reactestate-api",
        });

        assert.equal(payload.sub, TEST_USER_ID);
        assert.equal(payload.purpose, "socket-connect");
        assert.equal(payload.exp - payload.iat, 300);

        assert.throws(() => jwt.verify(ticket, TEST_SECRET));
    } finally {
        if (original === undefined) {
            delete process.env.SOCKET_SIGNING_SECRET;
        } else {
            process.env.SOCKET_SIGNING_SECRET = original;
        }
    }
});
