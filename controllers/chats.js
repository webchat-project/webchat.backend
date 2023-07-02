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
                    lastAccess: otherUser.online ? -1 : otherUser.lastSeen,
                    messages: c.messages.map(mess => {

                      if (mess.description) {
                        const decryptedBytes = CryptoJS.AES.decrypt(mess.description, process.env.SECRET_KEY);
                        const decryptedText = decryptedBytes.toString(CryptoJS.enc.Utf8);
                        if (mess.image) {
                          return {
                            description: decryptedText,
                            image: mess.image,
                            idSender: mess.idSender,
                            chatId: mess.chatId,
                            time: mess.time
                          }
                        } else {
                          return {
                            description: decryptedText,
                            idSender: mess.idSender,
                            chatId: mess.chatId,
                            time: mess.time
                          }
                        }
                      } else {
                        return {
                          image: mess.image,
                          idSender: mess.idSender,
                          chatId: mess.chatId,
                          time: mess.time
                        }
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

            if (lastMessage.description) {
              const decryptedBytes = CryptoJS.AES.decrypt(lastMessage.description, process.env.SECRET_KEY);
              const decryptedText = decryptedBytes.toString(CryptoJS.enc.Utf8);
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
            }

            return {
              chatId: chat._id,
              userId: otherUser._id,
              firstName: otherUser.firstName,
              lastName: otherUser.lastName,
              image: otherUser.thumbnail,
              lastMessage: '📷Foto',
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

      // Id della chat da cancellare
      const { chatId } = req.params;
      const userId = jwtTokenUtil.extractUserIdFromRequest(req);

      // Trova la chat nel database
      const chat = await Chat.findById(chatId);

      // Verifica che l'utente faccia parte di quella chat
      const user = await User.findById(userId);
      if (!user.equals(chat.user1Id) && !user.equals(chat.user2Id)) {
        return res.status(422).json(new BaseResponse(null, 'Non puoi eliminare messaggi una chat di cui non fai parte!'));
      }

      if (!chat) {
        return res.status(422).json(new BaseResponse(null, 'Non puoi eliminare messaggi in una chat che non esiste!'));
      }

      // Elimino tutti i messaggi
      await Messages.deleteMany({ chatId: chatId })

      // Rimuovo i messaggi dalla chat
      await Chat.findByIdAndUpdate(chatId, { messages: [] })

      return res.status(200).json(new BaseResponse('Messaggi rimossi con successo.', null));

    } catch (error) {

      return res.status(400).json(new BaseResponse(null, error.message));
    }
  }
};
