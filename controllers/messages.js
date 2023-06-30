const Chat = require('../models/chats')
const Messages = require('../models/messages')
const User = require('../models/users')
const jwtTokenUtil = require('../auth/jwtTokenUtil');
const BaseResponse = require('../utils/BaseResponse');

module.exports = {

  // chiamato solo dall'evento di sendMessage del socket
  createMessage: async (data) => {
    try {
      const senderId = jwtTokenUtil.extractUserIdFromJwtToken(data.jwtToken);
      // Verifica se la chat esiste nel database
      const existingChat = await Chat.findById(data.chatId);
      if (!existingChat) {
        // se non esiste la chat
        return new BaseResponse(null, 'Chat inesistente!');
      }

      // Crea un nuovo messaggio
      const nuovoMessaggio = await Messages.create({
        description: data.description,
        idSender: senderId,
        chatId: data.chatId,
        time: new Date()
      });

      // Aggiungi il messaggio alla chat
      existingChat.messages.unshift(nuovoMessaggio);

      // Salva le modifiche della chat nel database
      await existingChat.save();

      const date = new Date(nuovoMessaggio.time)

      // Restituisci il messaggio appena creato come risposta
      return new BaseResponse({
        message: nuovoMessaggio.description,
        chatId: nuovoMessaggio.chatId,
        time: date.toLocaleTimeString().slice(0, 5),
        date: date.toLocaleDateString()
      }, null);
    } catch (error) {
      return new BaseResponse(null, "Si è verificato un errore nell'invio del messaggio.");
    }
  }

}