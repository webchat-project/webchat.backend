const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);



const messageSchema = mongoose.Schema({
    id: { type: Number, unique: true },
    description: String,
    idSender: { type: mongoose.Schema.Types.ObjectId, ref: "Users" },
    idChat: { type: mongoose.Schema.Types.ObjectId, ref: "Chats" }
});


messageSchema.plugin(AutoIncrement, { inc_field: 'id' });

module.exports = mongoose.model("Messages", messageSchema);