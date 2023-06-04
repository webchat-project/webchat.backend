const mongoose = require('mongoose')

const userSchema = mongoose.Schema({
    firstName: String,
    lastName: String,
    username: String,
    phoneNumber: int
})

module.exports = mongoose.model("User", userSchema);