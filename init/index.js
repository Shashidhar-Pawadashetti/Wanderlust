const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");

async function main() {
  await mongoose.connect("mongodb://127.0.0.1:27017/wanderlust");
}
main().then(() => console.log("Mongoose connected"));

const initDB = async () => {
    await Listing.deleteMany({});
    initData.data = initData.data.map((obj) => ({...obj,owner:"68a609a30c1346a8f8a18e07"}));
    await Listing.insertMany(initData.data);
    console.log("Data initialized");
};

initDB();
