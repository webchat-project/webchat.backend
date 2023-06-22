const jwtTokenUtil = require("../auth/jwtTokenUtil");
const Chat = require("../models/chats");
const User = require("../models/users");
const Messages = require("../models/messages")


module.exports = {

  // get di una singola chat, con nome, cognome e immagine dell'altro utente e lista dei messaggi
  getUserChat: async (req, res) => {

    // Trovo la chat con id specificato nell'url
    Chat.findById(req.params.chatId)
      .then(
        async chat => {
          chat.populate([{ path: 'user1Id' }, { path: 'user2Id' }, { path: 'messages', model: 'Messages' }])
            .then(async c => {
              // user1 dal token
              const user1 = await User.findById(jwtTokenUtil.extractUserIdFromJWTToken(req));
              if (chat.user1Id.equals(user1) || chat.user2Id.equals(user1)) {
                const otherUser = (c.user1Id.equals(user1) ? c.user2Id : c.user1Id);
                return res.json(
                  {
                    chatId: c._id,
                    firstName: otherUser.firstName,
                    lastName: otherUser.lastName,
                    image: otherUser.image,
                    messages: c.messages
                  }
                )
              } else {
                return res.status(422).send({ msg: "Non puoi leggere chat altrui!" })
              }
            })
            .catch(err => res.status(400).send({ msg: err.message }))
        }
      )
      .catch(err => res.status(400).send({ msg: err.message }))

  },

  // get della lista delle chat con chatId, nome, cognome e immagine dell'altro utente e ultimo messaggio
  getUserChats: (req, res) => {
    const userId = jwtTokenUtil.extractUserIdFromJWTToken(req);
    User.findById(userId)
      .populate({
        path: 'chats',
        populate: [{ path: 'user1Id' }, { path: 'user2Id' }]
      })
      .then(user => res.json(
        {
          data: user.chats
            .filter(chat => chat.messages.length !== 0)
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
            .map(r => {
              Messages.findById(r.lastMessage)
                .then(m => {
                  r.lastMessage = m.description;
                  return r;
                })
            })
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
