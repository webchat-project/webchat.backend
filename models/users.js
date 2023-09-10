const mongoose = require('mongoose');

const userSchema = mongoose.Schema({

    firstName: {
        type: String,
        required: true
    },
    lastName: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        validate: {
            validator: function (v) {
                return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(v)
            },
            message: () => `Inserisci un'email corretta!`
        }
    },
    password: {
        type: String,
        required: true,
        validate: {
            validator: function (v) { //   OLD REGEX /(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*\W).{8,}$/
                return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(v)
            },
            message: () => `La password deve contenere almeno 8 caratteri, uno maiuscolo, uno minuscolo uno speciale e un numero!`
        }
    },
    image: { type: mongoose.Schema.ObjectId, ref: "Images" },
    thumbnail: { type: mongoose.Schema.ObjectId, ref: "Images" },
    chats: [{ type: mongoose.Schema.Types.ObjectId, ref: "Chats" }],
    contacts: [{ type: mongoose.Schema.Types.ObjectId, ref: "Users" }],
    requests: {
        type: mongoose.Schema.Types.Mixed,
        default: {
            sent: [],       //array di id di utenti a cui l'utente ha inviato una richiesta
            received: []    //array di id di utenti da cui l'utente ha ricevuto una richiesta
        }
    },
    online: {
        type: Boolean,
        default: false
    },
    lastSeen: {
        type: Number,
        default: new Date().getTime()
    },
    code: { type: Number },
    verified: { type: Boolean }
});



module.exports = mongoose.model("Users", userSchema);