const mongoose = require('mongoose')

const userSchema = mongoose.Schema({
    firstName: String,
    lastName: String,
    username: String,
    phoneNumber: String
})

module.exports = mongoose.model("User", userSchema);