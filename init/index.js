require("dotenv").config();

const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");
const User = require("../models/user.js");

async function seedListings() {
    const dbUrl = process.env.ATLASDB_URL;
    const ownerId = process.env.SEED_OWNER_ID?.trim();
    const resetRequested = process.argv.includes("--reset");

    if (!dbUrl) {
        throw new Error("ATLASDB_URL is required. Configure it in your .env file.");
    }

    await mongoose.connect(dbUrl);

    let owner;

    if (ownerId) {
        if (!mongoose.isValidObjectId(ownerId)) {
            throw new Error("SEED_OWNER_ID must be a valid MongoDB ObjectId.");
        }

        owner = await User.findById(ownerId);

        if (!owner) {
            throw new Error(
                "No user was found for SEED_OWNER_ID. Check the ID or remove SEED_OWNER_ID to use the first registered user."
            );
        }
    } else {
        // By default, attach the sample listings to the first registered account.
        owner = await User.findOne().sort({ _id: 1 });
    }

    if (!owner) {
        throw new Error(
            "No registered users found. Start the app with 'npm start', " +
            "create an account at http://localhost:8080/signup, then run 'node init/index.js' again."
        );
    }

    const existingCount = await Listing.countDocuments({ owner: owner._id });

    if (existingCount > 0 && !resetRequested) {
        console.log(
            `Found ${existingCount} listing(s) for ${owner.username}. No data was changed. ` +
            "Pass --reset only when you intentionally want to replace this user's listings."
        );
        return;
    }

    if (resetRequested && existingCount > 0) {
        console.warn(
            `Reset requested: deleting ${existingCount} listing(s) owned by ${owner.username}.`
        );
        await Listing.deleteMany({ owner: owner._id });
    }

    const listings = initData.data.map((listing) => ({
        ...listing,
        owner: owner._id
    }));

    await Listing.insertMany(listings);
    console.log(`Inserted ${listings.length} sample listing(s) for ${owner.username}.`);
}

seedListings()
    .catch((error) => {
        console.error("Seed operation failed:", error.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }
    });
