const mongoose = require("mongoose");
const passportLocalMongoose = require("passport-local-mongoose");

const userSchema = new mongoose.Schema({
    email:{
        type: String,
        required: true
    }
})

userSchema.plugin(passportLocalMongoose); //It automatically creates username,hashing,salting&password

module.exports = mongoose.model("User",userSchema);