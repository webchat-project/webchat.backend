const jwtTokenUtil = require("../auth/jwtTokenUtil");
const Chat = require("../models/chats");
const User = require("../models/users");
const Messages = require("../models/messages");
const BaseResponse = require("../utils/BaseResponse");
const CryptoJS = require('crypto-js');



module.exports = {

  // get di una singola chat, con nome, cognome e immagine dell'altro utente e lista dei messaggi
  getUserChat: async (req, res) => {

    // Trovo la chat con id specificato nell'url
    Chat.findById(req.params.chatId)
      .then(
        async chat => {
          chat.populate(
            [
              {
                path: 'user1Id',
                populate: { path: 'thumbnail' }
              },
              {
                path: 'user2Id',
                populate: { path: 'thumbnail' }
              },
              {
                path: 'messages',
                model: 'Messages'
              }]
          )
            .then(async c => {
              // user1 dal token
              const user1 = await User.findById(jwtTokenUtil.extractUserIdFromRequest(req));
              if (chat.user1Id.equals(user1) || chat.user2Id.equals(user1)) {
                const otherUser = (c.user1Id.equals(user1) ? c.user2Id : c.user1Id);

                return res.json(new BaseResponse(
                  {
                    chatId: c._id,
                    firstName: otherUser.firstName,
                    lastName: otherUser.lastName,
                    image: otherUser.thumbnail,
                    messages: c.messages.map(mess => {
                      const date = new Date(mess.time);

                      const decryptedBytes = CryptoJS.AES.decrypt(mess.description, process.env.SECRET_KEY);
                      const decryptedText =  decryptedBytes.toString(CryptoJS.enc.Utf8);


                      return {
                        description: decryptedText,
                        idSender: mess.idSender,
                        chatId: mess.chatId,
                        time: date.toLocaleTimeString().slice(0, 5),
                        date: date.toLocaleDateString()
                      }
                    })
                  },
                  null)
                )
              } else {
                return res.status(422).send(new BaseResponse(null, "Non puoi leggere chat altrui!"))
              }
            })
            .catch(err => res.status(400).send(new BaseResponse(null, err.message)))
        }
      )
      .catch(err => res.status(400).send(new BaseResponse(null, err.message)))

  },

  // get della lista delle chat con chatId, nome, cognome e immagine dell'altro utente e ultimo messaggio
  getUserChats: async (req, res) => {
    const userId = jwtTokenUtil.extractUserIdFromRequest(req);
    User.findById(userId)
      .populate({
        path: 'chats',
        populate: [
          {
            path: 'user1Id',
            populate: { path: 'thumbnail' }
          },
          {
            path: 'user2Id',
            populate: { path: 'thumbnail' }
          }
        ]
      })
      .then(async user => res.json(new BaseResponse(
        await Promise.all(user.chats
          .filter(chat => chat.messages.length !== 0)
          .map(async chat => {
            const otherUser = chat.user1Id.equals(user) ? chat.user2Id : chat.user1Id;
            const lastMessage = await Messages.findById(chat.messages[0])

            const decryptedBytes = CryptoJS.AES.decrypt(lastMessage.description, process.env.SECRET_KEY);
            const decryptedText =  decryptedBytes.toString(CryptoJS.enc.Utf8);

            return {
              chatId: chat._id,
              userId: otherUser._id,
              firstName: otherUser.firstName,
              lastName: otherUser.lastName,
              image: otherUser.thumbnail,
              lastMessage: decryptedText,
              lastMessageTime: lastMessage.time,
              online: otherUser.online
            }
          })
        ).then(c =>
          c.sort((a, b) => b.lastMessageTime - a.lastMessageTime)
        )
        , null)))
      .catch(err => res.status(400).json(new BaseResponse(null, err.message)))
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
      return res.status(200).json(new BaseResponse('La chat è stata rimossa con successo.', null));
    } catch (error) {

      return res.status(400).json(new BaseResponse(null, error.message));
    }
  }
};
