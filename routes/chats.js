const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chats');

router.get('/chats/:username', chatController.getChatsByUsername );
router.post('/chats', chatController.createChat);