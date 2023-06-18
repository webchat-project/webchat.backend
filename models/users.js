const mongoose = require('mongoose');
const Chat = require('./chats');


const userSchema = mongoose.Schema({

    firstName: {
        type: String,
        required: true,
        min: 5
    },
    lastName: {
        type: String,
        required: true,
        min: 5
    },
    email: {
        type: String,
        required: true,
        min: 5,
        unique: true
    },
    password: {
        type: String,
        required: true,
        min: 8
    },
    image: {
        type: String,
        default: ''
    },
    theme: {
        type: String,
        default: 'light'
    },
    chats: [{ type: mongoose.Schema.Types.ObjectId, ref: "Chats" }],
    contacts: [{ type: mongoose.Schema.Types.ObjectId, ref: "Users"}],
    requests: {
        type: mongoose.Schema.Types.Mixed,
        default: {
            sent: [],       //array di id di utenti a cui l'utente ha inviato una richiesta
            received: []    //array di id di utenti da cui l'utente ha ricevuto una richiesta
        }
    }

});



module.exports = mongoose.model("Users", userSchema);