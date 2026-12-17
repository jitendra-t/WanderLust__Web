// Seeds the database with sample listings owned by a demo user.
//   npm run seed            -> only seeds an empty database
//   npm run seed -- --reset -> deletes existing listings first
// Uses ATLASDB_URL (from .env locally). Demo login: SEED_USERNAME (default
// "demo") with SEED_PASSWORD, or a random password printed once.
if (process.env.NODE_ENV != "production") require("dotenv").config();

const crypto = require("crypto");
const mongoose = require("mongoose");
const { data } = require("./data.js");
const coordinates = require("./coordinates.js");
const Listing = require("../models/listing.js");
const User = require("../models/user.js");

const dbUrl = process.env.ATLASDB_URL || "mongodb://127.0.0.1:27017/wanderlust";
const reset = process.argv.includes("--reset");

async function getDemoUser() {
    const username = process.env.SEED_USERNAME || "demo";
    const existing = await User.findOne({ username });
    if (existing) return existing;
    const password = process.env.SEED_PASSWORD || crypto.randomBytes(9).toString("base64url");
    const user = await User.register(new User({ username, email: `${username}@example.com` }), password);
    console.log(`Created demo user "${username}"` + (process.env.SEED_PASSWORD ? "" : ` with password: ${password}`));
    return user;
}

async function main() {
    await mongoose.connect(dbUrl);
    const count = await Listing.countDocuments();
    if (count > 0 && !reset) {
        console.log(`Database already has ${count} listings; nothing done. Use --reset to replace them.`);
        return;
    }
    if (reset) await Listing.deleteMany({});

    const owner = await getDemoUser();
    const listings = data.map((obj) => ({
        ...obj,
        owner: owner._id,
        geometry: {
            type: "Point",
            coordinates: coordinates[`${obj.location}, ${obj.country}`] || [0, 0],
        },
    }));
    await Listing.insertMany(listings);
    console.log(`Inserted ${listings.length} listings.`);
}

main()
    .catch((err) => {
        console.error(err.message);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
