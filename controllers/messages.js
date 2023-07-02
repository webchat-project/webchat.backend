const Chat = require('../models/chats')
const Messages = require('../models/messages')
const User = require('../models/users')
const jwtTokenUtil = require('../auth/jwtTokenUtil');
const BaseResponse = require('../utils/BaseResponse');
const CryptoJS = require('crypto-js');
const imagesUtils = require('../utils/imagesUtils');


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

      let nuovoMessaggio;

      if (data.image) {

        // Processamento immagine
        const base64String = data.image.substring(data.image.indexOf(',') + 1)
        const imageBuffer = { buffer: Buffer.from(base64String, 'base64'), mimetype: 'image/jpeg' }
        const image = await imagesUtils.generateImage(imageBuffer)

        if (data.description) {

          const ciphertext = CryptoJS.AES.encrypt(data.description, process.env.SECRET_KEY).toString();

          // Crea un nuovo messaggio con foto e descrizione
          nuovoMessaggio = await Messages.create({
            description: ciphertext,
            image: image,
            idSender: senderId,
            chatId: data.chatId,
            time: new Date()
          });
        } else {

          // Crea un nuovo messaggio con la sola foto
          nuovoMessaggio = await Messages.create({
            image: image,
            idSender: senderId,
            chatId: existingChat._id,
            time: new Date()
          });
        }

      } else {

        const ciphertext = CryptoJS.AES.encrypt(data.description, process.env.SECRET_KEY).toString();

        // Crea un nuovo messaggio con la sola descrizione
        nuovoMessaggio = await Messages.create({
          description: ciphertext,
          idSender: senderId,
          chatId: data.chatId,
          time: new Date()
        });
      }

      // Aggiungi il messaggio alla chat
      existingChat.messages.unshift(nuovoMessaggio);

      // Salva le modifiche della chat nel database
      await existingChat.save();

      if (nuovoMessaggio.description) {

        const decryptedBytes = CryptoJS.AES.decrypt(nuovoMessaggio.description, process.env.SECRET_KEY);
        const decryptedText = decryptedBytes.toString(CryptoJS.enc.Utf8);

        if (nuovoMessaggio.image) {
          // Restituisci il messaggio appena creato come risposta (descrizione + immagine)
          return new BaseResponse({
            message: decryptedText,
            image: nuovoMessaggio.image,
            chatId: `${existingChat._id}`,
            time: nuovoMessaggio.time
          }, null);
        }

        // Restituisci il messaggio appena creato come risposta (solo descrizione)
        return new BaseResponse({
          message: decryptedText,
          chatId: existingChat._id,
          time: nuovoMessaggio.time
        }, null);
      }
      // Restituisci il messaggio appena creato come risposta (solo immagine)
      return new BaseResponse({
        image: nuovoMessaggio.image,
        chatId: `${existingChat._id}`,
        time: nuovoMessaggio.time
      }, null);

    } catch (error) {
      return new BaseResponse(null, "Si è verificato un errore nell'invio del messaggio.");
    }
  }

}