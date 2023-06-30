const express = require('express');
const router = express.Router();
const messagesController = require('../controllers/messages');


// /messages post creazione messaggio con description e chatId (senderId è preso dal token)
//router.post('/', messagesController.createMessage)


module.exports = router;