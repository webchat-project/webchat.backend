const User = require("../models/users");
const bcrypt = require("bcrypt");
const Chat = require("../models/chats")
const { generateJWTToken } = require("../auth/jwtTokenUtil");
const jwtTokenUtil = require("../auth/jwtTokenUtil");
const imagesUtils = require('../utils/imagesUtils');
const BaseResponse = require("../utils/BaseResponse");

module.exports = {

    //middleware che crea un nuovo utente se non esiste già
    createUser: async (req, res) => {
        const { firstName, lastName, email, password } = req.body;

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.findOne({ email }); //controlla se può trovare uno user con quell'email

        if (user) {
            return res.status(400).json({ msg: "Email già esistente!", status: false });
        } else {

            [image, thumbnail] = await imagesUtils.generateImages(req.file)

            User.create({
                firstName: firstName,
                lastName: lastName,
                email: email,
                password: hashedPassword,
                image: image,
                thumbnail: thumbnail
            })
                .then(() =>
                    res.status(201).send({ msg: `Utente con email ${email} creato.`, status: true })
                );
        }
    },

    login: async (req, res) => {
        const { email, password } = req.body;
        const user = await User.findOne({ email }); //controlla se puo trovare un user con quel email

        if (!user) return res.json({ msg: "Email non corretto!", status: false });

        const ispassValid = await bcrypt.compare(password, user.password);

        if (!ispassValid) {
            return res.status(401).json({ msg: "Password non corretto!", status: false });
        } else {
            const jwtToken = generateJWTToken(user);

            return res.status(200).json({ msg: `Utente con email ${email} trovato.`, status: true, jwtToken: jwtToken, });
        }
    },

    getAllUsers: (req, res) => {
        User.find().populate('thumbnail')
            .then(user => res.json(
                user.map(u => {
                    return {
                        userId: u._id,
                        firstName: u.firstName,
                        lastName: u.lastName,
                        image: u.thumbnail
                    }
                })
            ))
            .catch(err => res.status(400).send({ msg: err.message, status: false }));
    },

    getProfile: (req, res) => {
        const userId = jwtTokenUtil.extractUserIdFromJWTToken(req);
        User.findOne({ _id: userId }).populate('image')
            .then((user) => res.json({
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                image: user.image
            }
            ));
    },

    getContactsList: (req, res) => {
        const userId = jwtTokenUtil.extractUserIdFromJWTToken(req);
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
            .then(user => res.json(
                {
                    data: user.chats
                        .map(chat => (userId == chat.user1Id._id ?
                            {
                                chatId: chat._id,
                                userId: chat.user2Id._id,
                                firstName: chat.user2Id.firstName,
                                lastName: chat.user2Id.lastName,
                                image: chat.user2Id.thumbnail,
                            } : {
                                chatId: chat._id,
                                userId: chat.user1Id._id,
                                firstName: chat.user1Id.firstName,
                                lastName: chat.user1Id.lastName,
                                image: chat.user1Id.thumbnail,
                            }))
                }
            ))
            .catch(err => res.status(400).json({ error: err.message }))
    },

    removeContact: async (req, res) => {
        // cerco l'utente che vuole eliminare un contatto
        const primaryUser = await User.findOne(req.body.userId);
        // eseguo un filter sulla lista di contatti dell'utente
        primaryUser.contacts = primaryUser.contacts.filter((contact) => contact.toString() !== req.body.contactId);

        // salvo la nuova lista
        await primaryUser.save();

        // ora elimino il primo utente dalla lista di contatti del secondo utente
        const secondaryUser = await User.findOne(req.body.contactId);
        secondaryUser.contacts = secondaryUser.contacts.filter((contact) => contact.toString() !== req.body.userId);
        await secondaryUser.save();
        //ora cancello la chat tra i due utenti dal database
        const chat = await Chat.findOne(
            user1Id = req.body.userId,
            user2Id = req.body.contactId
        )
        await Chat.findByIdAndDelete(chat);
        return res.status(200).json({ message: `il contatto ${req.body.contactId} è stato rimosso dalla lista amici.` });
    },

    getRequests: (req, res) => {const userId = jwtTokenUtil.extractUserIdFromJWTToken(req);
        User.findOne({ _id: userId })
            .then(async user => {
                user.requests.sent = await Promise.all(
                    user.requests.sent.map(
                        userId => User.findById(userId).populate('thumbnail')
                            .then(u => {
                                return {
                                    userId: u._id,
                                    firstName: u.firstName,
                                    lastName: u.lastName,
                                    image: u.thumbnail,
                                }
                            })
                    ))
                user.requests.received = await Promise.all(
                    user.requests.received.map(
                        userId => User.findById(userId).populate('thumbnail')
                            .then(u => {
                                return {
                                    userId: u._id,
                                    firstName: u.firstName,
                                    lastName: u.lastName,
                                    image: u.thumbnail,
                                }
                            })
                    ))
                return res.json(new BaseResponse({ requests: user.requests }, null))
            })
            .catch(err => res.status(400).json(new BaseResponse(null, err.message)));
    },

    postRequest: async (req, res) => {
        // Primo utente: quello loggato
        const user1Id = jwtTokenUtil.extractUserIdFromJWTToken(req);
        // Secondo utente: quello specificato nella richiesta
        const user2Id = req.body.request.userId;

        const user1 = await User.findOne({ _id: user1Id })
        const user2 = await User.findOne({ _id: user2Id })

        // L'attributo type della richiesta può essere send o accept
        switch (req.body.request.type) {
            case 'send':
                // L'utente loggato (user1) invia una richiesta all'utente specificato nella richiesta (user2)
                user1.requests.sent.push(user2Id);      //aggiungo l'utente 2 nelle richieste inviata dell'utente 1
                await User.findByIdAndUpdate(user1Id, { requests: user1.requests })
                user2.requests.received.push(user1Id);  //aggiungo l'utente 1 nelle richieste ricevute dall'utente 2
                await User.findByIdAndUpdate(user2Id, { requests: user2.requests })
                res.send('Request send!')
                break;
            case 'accept':
                // L'utente loggato (user1) accetta la richiesta dell'utente specificato nella richiesta (user2)
                user1.requests.received = user1.requests.received.filter(el => el !== user2Id)
                user1.contacts.push(user2Id)
                await User.findByIdAndUpdate(user1Id, { requests: user1.requests, contacts: user1.contacts })
                user2.requests.sent = user2.requests.sent.filter(el => el !== user1Id)
                user2.contacts.push(user1Id)
                await User.findByIdAndUpdate(user2Id, { requests: user2.requests, contacts: user2.contacts })
                // Viene creata la chat fra i 2 contatti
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

                res.send(`Request accepted! Now you and ${user2.firstName} ${user2.lastName} are friends!`)
                break;
            default:
                res.send(422, 'Malformed request')
                break;
        }
    }
};
