const mongoose = require('mongoose');



const messageSchema = mongoose.Schema({
    description: String,
    idSender: { type: mongoose.Schema.Types.ObjectId, ref: "Users" },
    idChat: { type: mongoose.Schema.Types.ObjectId, ref: "Chats" }
});

module.exports = mongoose.model("Messages", messageSchema);