const mongoose = require('mongoose')
const Chat = require('./chats')

const userSchema = mongoose.Schema({
    firstName: String,
    lastName: String,
    username: String,
    email: String,
    password: String,
    chats: [{type: mongoose.Schema.Types.ObjectId, ref: "Chat"}]

})

module.exports = mongoose.model("User", userSchema);