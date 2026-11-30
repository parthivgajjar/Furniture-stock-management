const assert = require("node:assert/strict");
const test = require("node:test");
const jwt = require("jsonwebtoken");
const requireAuth = require("../middleware/requireAuth");

const secret = "test-only-signing-secret-that-is-long-enough";

function runMiddleware(authorization, configuredSecret = secret) {
    if (configuredSecret) {
        process.env.JWT_SECRET = configuredSecret;
    } else {
        delete process.env.JWT_SECRET;
    }

    const req = {
        get: () => authorization
    };
    const result = {
        statusCode: null,
        body: null,
        nextCalled: false
    };
    const res = {
        status(code) {
            result.statusCode = code;
            return this;
        },
        json(body) {
            result.body = body;
            return this;
        }
    };

    requireAuth(req, res, () => {
        result.nextCalled = true;
    });

    return { req, ...result };
}

test("accepts a signed token and attaches its user ID", () => {
    const userId = "507f1f77bcf86cd799439011";
    const token = jwt.sign({ sub: userId }, secret, { expiresIn: "1m" });
    const result = runMiddleware(`Bearer ${token}`);

    assert.equal(result.nextCalled, true);
    assert.deepEqual(result.req.user, { id: userId });
});

test("rejects missing and invalid bearer tokens", () => {
    const missing = runMiddleware("");
    const invalid = runMiddleware("Bearer not-a-valid-token");

    assert.equal(missing.statusCode, 401);
    assert.equal(missing.nextCalled, false);
    assert.equal(invalid.statusCode, 401);
    assert.equal(invalid.nextCalled, false);
});

test("fails closed when the JWT secret is missing or too short", () => {
    const missingSecret = runMiddleware("Bearer token", "");
    const shortSecret = runMiddleware("Bearer token", "short");

    assert.equal(missingSecret.statusCode, 503);
    assert.equal(shortSecret.statusCode, 503);
    assert.equal(missingSecret.nextCalled, false);
    assert.equal(shortSecret.nextCalled, false);
});
