const mongoose = require('mongoose');



const messageSchema = mongoose.Schema({
    description: String,
    image: {
        type: mongoose.Schema.Types.Mixed,
    },
    idSender: { type: mongoose.Schema.Types.ObjectId, ref: "Users" },
    chatId: { type: mongoose.Schema.Types.ObjectId, ref: "Chats" },
    time: Number,
});

module.exports = mongoose.model("Messages", messageSchema);