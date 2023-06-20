const mongoose = require('mongoose');
const User = require('./users');

// Autoincrement viene da mongoose-sequence, e serve per autoincrementare l'id
//const AutoIncrement = require('mongoose-sequence')(mongoose);


const chatSchema = mongoose.Schema({
    //chatId: { type: Number, unique: true },
    user1Id: { type: mongoose.Schema.Types.ObjectId, ref: "Users" },
    user2Id: { type: mongoose.Schema.Types.ObjectId, ref: "Users" },
    messages: [{ type: mongoose.Schema.Types.ObjectId, ref: "Messages"}],
    status: {type: Boolean, default: true }
});

//chatSchema.plugin(AutoIncrement, { inc_field: 'chatId' });



module.exports = mongoose.model("Chats", chatSchema);