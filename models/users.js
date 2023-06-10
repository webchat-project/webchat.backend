const mongoose = require('mongoose');
const Chat = require('./chats');



const userSchema = mongoose.Schema({
    firstName: {
        type: String,
        required: true,
        min: 5,
    },
    lastName: {
        type: String,
        required: true,
        min: 5,
    },
    email: {
        type: String,
        required: true,
        min: 5,
        unique: true,
    },
    password: {
        type: String,
        required: true,
        min: 8,
    },
    chats: [{ type: mongoose.Schema.Types.ObjectId, ref: "Chats" }]

});



module.exports = mongoose.model("Users", userSchema);