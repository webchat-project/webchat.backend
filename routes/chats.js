const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chats');


// /chats/list get lista delle chat dell'utente (id, nome, cognome, immagine(possibilmente thumbnail), ultimo messaggio)
router.get('/list', chatController.getUserChats);

// /chats/:user2Id get lista messaggi (se esiste la chat), altrimenti crea la chat (con info contatto (immagine originale))
router.get('/:chatId', chatController.getUserChat)

// /chats/:chatId
router.delete('/:chatId', chatController.deleteChat)


module.exports = router;