
require("dotenv").config({
    path: require("path").join(__dirname, "../.env")
});

const mongoose = require("mongoose");
const axios = require("axios");

const initData = require("./data.js");
const Listing = require("../models/Listing.js");
const User = require("../models/user.js");

const MONGO_URL = process.env.MONGO_URL;

async function initDB() {
    try {
        // 1. Connect to MongoDB Atlas
        await mongoose.connect(MONGO_URL);
        console.log("MongoDB Atlas connected successfully");

        // 2. Avoid inserting duplicate listings
        const count = await Listing.countDocuments();

        if (count > 0) {
            console.log("Listings already exist:", count);
            console.log("Skipping seed operation.");
            return;
        }

        // 3. Find an existing registered user
        const owner = await User.findOne();

        if (!owner) {
            throw new Error(
                "No registered user found. First create an account on your website."
            );
        }

        // 4. Add owner and location coordinates to sample data
        const listings = [];

        for (const obj of initData.data) {

            const response = await axios.get(
                "https://nominatim.openstreetmap.org/search",
                {
                    params: {
                        q: `${obj.location}, ${obj.country}`,
                        format: "json",
                        limit: 1
                    },
                    headers: {
                        "User-Agent": "StayEaseLocalSeed/1.0"
                    }
                }
            );

            if (!response.data.length) {
                throw new Error(
                    `Location not found: ${obj.location}, ${obj.country}`
                );
            }

            const coordinates = [
                Number(response.data[0].lon),
                Number(response.data[0].lat)
            ];

            listings.push({
                ...obj,
                owner: owner._id,
                geometry: {
                    type: "Point",
                    coordinates: coordinates
                }
            });

            // Respect Nominatim's one-request-per-second limit
            await new Promise(resolve => setTimeout(resolve, 1100));
        }

        // 5. Insert sample listings into Atlas
        await Listing.insertMany(listings);

        console.log("Data initialized successfully!");
        console.log("Total listings inserted:", listings.length);

    } catch (err) {
        console.error("Seeding failed:", err.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
        console.log("Database connection closed");
    }
}

initDB();
