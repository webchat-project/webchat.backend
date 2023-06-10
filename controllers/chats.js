const Chat = require("../models/chats");
const User = require("../models/users");


module.exports = {
  getChatsByUsername: async (req, res) => {
    const user = await User.findOne({username: req.body.username}).populate('chats');
    return res.status(200).json(user.chats);

  },

  createChat: async (req, res) => {
    try {
      const { id_user1, id_user2 } = req.body; // ID dei partecipanti alla chat inviati nella richiesta

      // Verifica se i partecipanti esistono come utenti nel database
      const existingUser1 = await User.findById(id_user1);
      const existingUser2 = await User.findById(id_user2);
      if (!existingUser1 || !existingUser2) {
        // Uno o entrambi i partecipanti non esistono come utenti nel database
        return res
          .status(404)
          .json({ error: "Alcuni partecipanti non esistono." });
      }

      // Crea una nuova chat nel database
      const chat = await Chat.create({
        id_user1,
        id_user2,
        messages: [],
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
};
