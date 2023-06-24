const Chat = require('../models/chats')
const Messages = require('../models/messages')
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

      // Restituisci il messaggio appena creato come risposta
      return res.status(201).json(new BaseResponse("Messaggio inviato correttamente", null));
    } catch (error) {
      return res.status(400).json(new BaseResponse(null, "Si è verificato un errore nell'invio del messaggio."));
    }
  }

}