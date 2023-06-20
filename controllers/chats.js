const Chat = require("../models/chats");
const User = require("../models/users");


module.exports = {
  getChatsByEmail: async (req, res) => {
    // cerca l'utente tramite email, e popola con le chat che hanno lo status su true
    const user = await User.findOne({ email: req.params.email }).populate('chats', status: true);
    return res.status(200).json(user.chats);
  },

  createChat: async (req, res) => {
    try {
       

      // Verifica se i partecipanti esistono come utenti nel database
      const existingUser1 = await User.findById(req.body.user1Id);
      const existingUser2 = await User.findById(req.body.user2Id);
      if (!existingUser1 || !existingUser2) {
        // Uno o entrambi i partecipanti non esistono come utenti nel database
        return res
          .status(404)
          .json({ error: "Alcuni partecipanti non esistono." });
      }

      // Crea una nuova chat nel database
      const chat = await Chat.create({
        user1Id: req.body.user1Id,
        user2Id: req.body.user2Id,
        messages: []
      });

      // Aggiungi l'ID della chat al vettore 'chats' di entrambi gli utenti
      existingUser1.chats.push(chat._id);
      existingUser2.chats.push(chat._id);

      // Salva le modifiche degli utenti nel database
      await existingUser1.save();
      await existingUser2.save();

      // Restituisci la chat appena creata come risposta
      return res.status(201).json(chat);
    } catch (error) {
      // Gestisci gli errori
      return res
        .status(500)
        .json({
          error: "Si è verificato un errore durante la creazione della chat.",
        });
    }
  },

  getUserChats: async (req, res) => {
    const userId = jwtTokenUtil.extractUserIdFromJWTToken(req);
    User.findById(userId).populate('chats', status: true).populate('chats.user1Id').populate('chats.user2Id')
      .then(user => user.chats.map((chat, index, chats) => {
        return userId === chat.user1Id._id ? {
          userId: chat.user2Id._id,
          firstName: chat.user2Id.firstName,
          lastName: chat.user2Id.lastName,
          image: chat.user2Id.image,
          lastMessage: chat.messages[chat.messages.length - 1]
        } : {
          //da finire
        }
      }))

  },

  deleteChat: async (req, res) => {
    try {
      const { chatId } = req.params; // ID della chat da cancellare
  
      // Trova la chat nel database
      const chat = await Chat.findById(chatId);
      if (!chat) {
        return res.status(404).json({ error: 'Chat non trovata.' });
      }
      chat.status = false;
    await chat.save();
    return res.status(200).json({ message: 'La chat con questo contatto è stata rimossa.' });
  } catch (error) {
    
    return res.status(500).json({ error: 'Si è verificato un errore durante la rimozione della chat.' });
  }
  }
};
