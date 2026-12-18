
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const readSource = (path) =>
    readFileSync(new URL(path, import.meta.url), "utf8");

const app = readSource("../app.js");
const userRoutes = readSource("../routes/user.route.js");
const authMiddleware = readSource("../middleware/verifyToken.js");

const debugRoutes = [
    "/api/set-cookie",
    "/api/get-cookie",
    "/api/debug",
    "/api/test-token"
];

for (const route of debugRoutes) {
    test(`SEC-001: debug route ${route} must be removed`, () => {
        assert.equal(
            app.includes(`"${route}"`) ||
            app.includes(`'${route}'`),
            false,
            "Insecure debug route remains in source"
        );
    });
}

test("SEC-001: environment variables must not be exposed", () => {
    assert.equal(
        /env\s*:\s*process\.env\b/.test(app),
        false,
        "Environment disclosure pattern detected"
    );
});

test("SEC-001: test router must not be publicly mounted", () => {
    assert.equal(
        /app\.use\s*\(\s*["']\/api\/test["']/.test(app),
        false,
        "Test router remains mounted"
    );
});

test("SEC-001: unrestricted user listing must be removed", () => {
    assert.equal(
        /router\.get\s*\(\s*["']\/["']\s*,\s*getUsers\b/.test(userRoutes),
        false,
        "Unrestricted user listing remains"
    );
});

test("SEC-001: embedded JWT must be removed", () => {
    const jwtPattern =
        /\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/;

    assert.equal(
        jwtPattern.test(authMiddleware),
        false,
        "Embedded JWT detected"
    );
});

test("SEC-001: authentication payload must not be logged", () => {
    assert.equal(
        /console\.log\s*\(\s*["']Token payload:/.test(authMiddleware),
        false,
        "Authentication payload logging detected"
    );
});

test("SEC-001: health endpoint must remain registered", () => {
    assert.equal(
        /app\.get\s*\(\s*["']\/api\/health["']/.test(app),
        true,
        "Health endpoint registration missing"
    );
});


test("SEC-001: unsafe user retrieval controllers must be removed", () => {
    const controller = readSource("../controllers/user.controller.js");

    assert.equal(
        /export\s+const\s+getUsers?\s*=/.test(controller),
        false,
        "Unsafe user retrieval controller remains"
    );
});
test("SEC-002: obsolete external property endpoint is removed", () => {
    const source = readFileSync(
        new URL("../app.js", import.meta.url), "utf8"
    );
    assert.equal(source.includes("/api/zillowData"), false);
});

test("SEC-002: property detail requests use the MongoDB controller directly", () => {
    const source = readFileSync(
        new URL("../routes/post.route.js", import.meta.url), "utf8"
    );
    assert.equal(source.includes("conditionalRoute"), false);
    assert.match(source, /router\.get\("\/:id",\s*getPost\)/);
});
