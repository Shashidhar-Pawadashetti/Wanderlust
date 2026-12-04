const test = require("node:test");
const assert = require("node:assert/strict");
const ExpressError = require("../utils/ExpressError");

test("stores an HTTP status code and error message", () => {
    const error = new ExpressError(404, "Listing not found");

    assert.ok(error instanceof Error);
    assert.equal(error.statusCode, 404);
    assert.equal(error.message, "Listing not found");
});
