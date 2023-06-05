const mongoose = require('mongoose')
const User = require('./users')

const chatSchema = mongoose.Schema({
    id: String,
    id_user1: {type: mongoose.Schema.Types.ObjectId, ref:"User"},
    id_user2: {type: mongoose.Schema.Types.ObjectId, ref:"User"}
})

module.exports = mongoose.model("Chat", chatSchema)