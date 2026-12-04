const test = require("node:test");
const assert = require("node:assert/strict");
const { listingSchema, reviewSchema } = require("../schema");

test("accepts a valid listing payload", () => {
    const result = listingSchema.validate({
        listing: {
            title: "Mountain stay",
            description: "A quiet place in the hills",
            location: "Coorg",
            country: "India",
            price: 2500
        }
    });

    assert.equal(result.error, undefined);
});

test("rejects a listing with a negative price", () => {
    const result = listingSchema.validate({
        listing: {
            title: "Mountain stay",
            description: "A quiet place in the hills",
            location: "Coorg",
            country: "India",
            price: -1
        }
    });

    assert.ok(result.error);
});

test("rejects a review rating outside the 1-5 range", () => {
    const result = reviewSchema.validate({
        review: {
            rating: 6,
            comment: "Good stay"
        }
    });

    assert.ok(result.error);
});
