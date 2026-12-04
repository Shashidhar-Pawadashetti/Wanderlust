const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");

delete process.env.CLOUD_NAME;
delete process.env.CLOUD_API_KEY;
delete process.env.CLOUD_API_SECRET;

const uploadImage = require("../utils/uploadImage");
const uploadDirectory = path.join(__dirname, "..", "public", "uploads");

test("saves an image locally when Cloudinary is not configured", async () => {
    const imageBuffer = Buffer.from("wanderlust-local-upload-test");
    const result = await uploadImage(imageBuffer, "test-image.png");

    assert.match(result.secure_url, /^\/uploads\/[a-f0-9-]+\.png$/);
    assert.ok(result.public_id.endsWith(".png"));

    const storedFile = path.join(uploadDirectory, result.public_id);

    try {
        const storedBuffer = await fs.readFile(storedFile);
        assert.deepEqual(storedBuffer, imageBuffer);
    } finally {
        await fs.rm(storedFile, { force: true });
    }
});
