const fs = require("node:fs/promises");
const path = require("node:path");
const { randomUUID } = require("node:crypto");
const { cloudinary } = require("../cloudConfig");

const uploadDirectory = path.join(__dirname, "..", "public", "uploads");

const hasCloudinaryCredentials = () => (
    Boolean(process.env.CLOUD_NAME) &&
    Boolean(process.env.CLOUD_API_KEY) &&
    Boolean(process.env.CLOUD_API_SECRET)
);

const uploadToCloudinary = (buffer) => new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
        {
            folder: "wanderlust_DEV",
            resource_type: "image",
            allowed_formats: ["png", "jpg", "jpeg"]
        },
        (error, result) => {
            if (error) {
                return reject(error);
            }

            resolve({
                secure_url: result.secure_url,
                public_id: result.public_id
            });
        }
    );

    uploadStream.end(buffer);
});

const saveLocally = async (buffer, originalName) => {
    await fs.mkdir(uploadDirectory, { recursive: true });

    const extension = path.extname(originalName || "").toLowerCase();
    const safeExtension = [".jpg", ".jpeg", ".png"].includes(extension)
        ? extension
        : ".jpg";
    const filename = `${randomUUID()}${safeExtension}`;
    const destination = path.join(uploadDirectory, filename);

    await fs.writeFile(destination, buffer);

    return {
        secure_url: `/uploads/${filename}`,
        public_id: filename
    };
};

const uploadImage = async (buffer, originalName) => {
    if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
        throw new Error("A valid image buffer is required.");
    }

    if (hasCloudinaryCredentials()) {
        return uploadToCloudinary(buffer);
    }

    return saveLocally(buffer, originalName);
};

module.exports = uploadImage;
