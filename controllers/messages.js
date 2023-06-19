const messages = require('../models/messages');
const Message = require('../models/messages')

module.exports = {
    createMessage: async (req, res) => {
        try {
          
            // Verifica se la chat esiste nel database
          const existingChat = await Chat.findById(req.body.idChat);
          if (!existingChat) {
            // se non esiste la chat
            return res.status(404).json({ error: 'Chat inesistente!' });
          }
      
          // Crea un nuovo messaggio
          const nuovoMessaggio = await Message.create({
            description: req.body.description,
            idSender: req.body.idSender,
            idChat: req.body.idChat
          });
      
          // Aggiungi il messaggio alla chat
          existingChat.messages.push(nuovoMessaggio);
      
          // Salva le modifiche della chat nel database
          await existingChat.save();
      
          // Restituisci il messaggio appena creato come risposta
          return res.status(201).json(nuovoMessaggio);
        } catch (error) {
         
          return res.status(500).json({ error: 'Si è verificato un errore durante la creazione del messaggio.' });
        }
      }
      
}