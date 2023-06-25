const Chat = require('../models/chats')
const Messages = require('../models/messages')
const User = require('../models/users')
const jwtTokenUtil = require('../auth/jwtTokenUtil');
const BaseResponse = require('../utils/BaseResponse');

module.exports = {

  createMessage: async (req, res) => {
    try {
      const senderId = jwtTokenUtil.extractUserIdFromJWTToken(req);
      // Verifica se la chat esiste nel database
      const existingChat = await Chat.findById(req.body.chatId);
      if (!existingChat) {
        // se non esiste la chat
        return res.status(404).json(new BaseResponse(null, 'Chat inesistente!'));
      }

      // Crea un nuovo messaggio
      const nuovoMessaggio = await Messages.create({
        description: req.body.description,
        idSender: senderId,
        chatId: req.body.chatId
      });

      // Aggiungi il messaggio alla chat
      existingChat.messages.unshift(nuovoMessaggio);

      // Salva le modifiche della chat nel database
      await existingChat.save();

      // Sposto la chat in alto sia nell'utente1 che nell'utente2
      const user1 = await User.findById(existingChat.user1Id);
      const user2 = await User.findById(existingChat.user2Id);

      let chat = user1.chats.splice(user1.chats.indexOf(existingChat._id), 1)[0];
      user1.chats.unshift(chat);

      chat = user2.chats.splice(user2.chats.indexOf(existingChat._id), 1)[0];
      user2.chats.unshift(chat)

      // Salvo i 2 utenti
      await user1.save();
      await user2.save();

      // Restituisci il messaggio appena creato come risposta
      return res.status(201).json(new BaseResponse("Messaggio inviato correttamente", null));
    } catch (error) {
      return res.status(400).json(new BaseResponse(null, "Si è verificato un errore nell'invio del messaggio."));
    }
  }

}