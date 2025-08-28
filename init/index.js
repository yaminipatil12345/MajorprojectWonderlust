const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");

const MONGO_url = "mongodb://127.0.0.1:27017/wonderlust";

main()
    .then(() => {
        console.log("Connected to MongoDB");
    })
    .catch((err) => {
        console.error("Connection error:", err);
    });

async function main() {
    await mongoose.connect(MONGO_url);
}

const initDB = async () => {
    await Listing.deleteMany({});

    // Add owner field to each listing
    const listingsWithOwner = initData.data.map((obj) => ({
        ...obj,
        owner: "652d0081ae547c5d37e56b5f", // Replace with a valid user ID
    }));

    await Listing.insertMany(listingsWithOwner);
    console.log("Data was initialized");
};

initDB();