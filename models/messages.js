const mongoose = require('mongoose')
const AutoIncrement = require('mongoose-sequence')(mongoose);

const messageSchema = mongoose.Schema({
    id: {type: Number, unique: true},
    description: String,
    idSender: {type: mongoose.Schema.Types.ObjectId, ref: "User"},
    idChat: {type: mongoose.Schema.Types.ObjectId, ref: "Chat"}
})
messageSchema.plugin(AutoIncrement, { inc_field: 'id' });

module.exports = mongoose.model("Message", messageSchema)