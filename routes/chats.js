const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chats');


// Get lista delle chat dell'utente (nome, cognome, thumbnail, ultimo messaggio, online)
router.get('/list', chatController.getUserChats);

// Get lista messaggi (nome, cognome, immagine, ultimo accesso, lista messaggi)
router.get('/:chatId', chatController.getUserChat)

// Delete di tutti i messaggi di una chat
router.delete('/:chatId', chatController.deleteChat)


module.exports = router;