const test = require("node:test");
const assert = require("node:assert/strict");
const wrapAsync = require("../utils/wrapAsync");

test("forwards rejected async handler errors to Express next", async () => {
    const expectedError = new Error("Database request failed");

    const receivedError = await new Promise((resolve) => {
        const handler = wrapAsync(async () => {
            throw expectedError;
        });

        handler({}, {}, resolve);
    });

    assert.equal(receivedError, expectedError);
});

test("does not call next when the async handler resolves", async () => {
    let nextCalled = false;
    const handler = wrapAsync(async () => "success");

    handler({}, {}, () => {
        nextCalled = true;
    });

    await new Promise((resolve) => setImmediate(resolve));
    assert.equal(nextCalled, false);
});
