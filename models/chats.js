const mongoose = require('mongoose');
const User = require('./users');

// Autoincrement viene da mongoose-sequence, e serve per autoincrementare l'id
const AutoIncrement = require('mongoose-sequence')(mongoose);


const chatSchema = mongoose.Schema({
    chatId: { type: Number, unique: true },
    id_user1: { type: mongoose.Schema.Types.ObjectId, ref: "Users" },
    id_user2: { type: mongoose.Schema.Types.ObjectId, ref: "Users" },
    messages: []
});

chatSchema.plugin(AutoIncrement, { inc_field: 'chatId' });



module.exports = mongoose.model("Chats", chatSchema);