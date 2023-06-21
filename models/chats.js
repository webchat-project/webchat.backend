const mongoose = require('mongoose');
const User = require('./users');




const chatSchema = mongoose.Schema({
    user1Id: { type: mongoose.Schema.Types.ObjectId, ref: "Users" },
    user2Id: { type: mongoose.Schema.Types.ObjectId, ref: "Users" },
    messages: [{ type: mongoose.Schema.Types.ObjectId, ref: "Messages"}]
});





module.exports = mongoose.model("Chats", chatSchema);