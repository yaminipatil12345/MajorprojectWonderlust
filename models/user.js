// const { required } = require("joi");
// const mongoose = require("mongoose");
// const Schema = mongoose.Schema;
// const passportLocalMongoose = require('passport-local-mongoose');

// const User = new Schema({
//     email : {
//         type : String,
//         required : true,
//     },
// });

// userSchema.plugin(passportLocalMongoose);

// module.exports = mongoose.model('User', User);
const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const passportLocalMongoose = require('passport-local-mongoose');

// Define the User schema
const User = new Schema({
    email: {
        type: String,
        required: true,
    },
});

// Plugin passport-local-mongoose to handle username and password hashing
User.plugin(passportLocalMongoose);

// Export the User model
module.exports = mongoose.model('User', User);