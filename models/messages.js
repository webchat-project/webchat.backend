const mongoose = require('mongoose')
const User = require('./users')
const Chat = require('./chats')

const messageSchema = mongoose.Schema({
    id: String,
    description: String,
    idSender: {type: mongoose.Schema.Types.ObjectId, ref: "User"},
    idChat: {type: mongoose.Schema.Types.ObjectId, ref: "Chat"}
})

module.exports = mongoose.model("Message", messageSchema)