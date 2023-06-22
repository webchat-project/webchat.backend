const jwtTokenUtil = require("../auth/jwtTokenUtil");
const Chat = require("../models/chats");
const User = require("../models/users");
const Messages = require("../models/messages")


module.exports = {
  getChatsByEmail: async (req, res) => {
    // cerca l'utente tramite email, e popola con le chat che hanno lo status su true
    const user = await User.findOne({ email: req.params.email }).populate('chats');
    return res.status(200).json(user.chats);
  },

  createChat: async (req, res) => {
    try {
      // Verifica se i partecipanti esistono come utenti nel database
      const user1 = await User.findById(jwtTokenUtil.extractUserIdFromJWTToken(req));
      const user2 = await User.findById(req.body.user2Id);
      if (!user2) {
        // Uno o entrambi i partecipanti non esistono come utenti nel database
        return res
          .status(404)
          .json({ error: "Alcuni partecipanti non esistono." });
      }

      // Crea una nuova chat nel database
      const chat = await Chat.create({
        user1Id: user1._id,
        user2Id: user2._id,
        messages: []
      });

      // Aggiungi l'ID della chat al vettore 'chats' di entrambi gli utenti
      user1.chats.push(chat._id);
      user2.chats.push(chat._id);

      // Salva le modifiche degli utenti nel database
      await user1.save();
      await user2.save();

      // Restituisci la chat appena creata come risposta
      return res.status(201).json(chat);
    } catch (error) {
      // Gestisci gli errori
      return res
        .status(400)
        .json({
          error: "Si è verificato un errore durante la creazione della chat." + error.message,
        });
    }
  },

  getUserChat: (req, res) => {
    const userId = jwtTokenUtil.extractUserIdFromJWTToken(req);
    Chat.findById(req.params.chatId)
      .then(
        chat => {
          if (!((chat.user1Id || chat.user2Id) == userId)) {
            return res.status(422).send('Non puoi accedere alla chat di qualcun altro!');
          } else {
            chat.populate([{ path: 'user1Id' }, { path: 'user2Id' }, { path: 'messages', model: 'Messages' }])
              .then(c => {
                const otherUser = (userId == c.user1Id ? c.user2Id : c.user1Id);
                return res.json(
                  {
                    firstName: otherUser.firstName,
                    lastName: otherUser.lastName,
                    image: otherUser.image,
                    messages: c.messages
                  }
                )
              })
              .catch(err => res.status(400).send({ msg: err.message }))
          }
        }
      )
      .catch(err => res.status(400).send({ msg: err.message }))
  },

  getUserChats: (req, res) => {
    const userId = jwtTokenUtil.extractUserIdFromJWTToken(req);
    User.findById(userId)
      .populate({
        path: 'chats',
        populate: [{ path: 'user1Id' }, { path: 'user2Id' }]
      })
      .then(r => res.json(
        {
          data: r.chats
            .filter(chat => chat.messages.length === 0)
            .map(chat => (userId == chat.user1Id._id ? {
              chatId: chat._id,
              userId: chat.user2Id._id,
              firstName: chat.user2Id.firstName,
              lastName: chat.user2Id.lastName,
              image: chat.user2Id.image,
              lastMessage: chat.messages[chat.messages.length - 1]
            } : {
              chatId: chat._id,
              userId: chat.user1Id._id,
              firstName: chat.user1Id.firstName,
              lastName: chat.user1Id.lastName,
              image: chat.user1Id.image,
              lastMessage: chat.messages[chat.messages.length - 1]
            }))
        }
      ))
  },

  deleteChat: async (req, res) => {
    try {
      const { chatId } = req.params; // ID della chat da cancellare

      // Trova la chat nel database
      const chat = await Chat.findById(chatId);
      if (!chat) {
        return res.status(404).json({ error: 'Chat non trovata.' });
      }
      await Chat.findByIdAndRemove(chat)
      return res.status(200).json({ message: 'La chat è stata rimossa con successo.' });
    } catch (error) {

      return res.status(500).json({ error: 'Si è verificato un errore durante la rimozione della chat.' });
    }
  }
};
