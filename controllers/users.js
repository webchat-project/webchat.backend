const User = require("../models/users");
const Messages = require("../models/messages")
const bcrypt = require("bcrypt");
const https = require('https');
const Chat = require("../models/chats")
const { generateJWTToken } = require("../auth/jwtTokenUtil");
const jwtTokenUtil = require("../auth/jwtTokenUtil");
const imagesUtils = require('../utils/imagesUtils');
const BaseResponse = require("../utils/BaseResponse");
const { OAuth2Client } = require("google-auth-library")
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID)

module.exports = {

    //middleware che crea un nuovo utente se non esiste già
    createUser: async (req, res) => {
        let { firstName, lastName, email, password } = req.body;

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.findOne({ email }); //controlla se può trovare uno user con quell'email

        if (user) {
            return res.status(400).json({ msg: "Email già esistente!", status: false });
        } else {

            if (req.body.image === '/profile.png') {
                req.body.image = process.env.PROFILE_PNG
            }

            const base64String = req.body.image.substring(req.body.image.indexOf(',') + 1)

            const imageBuffer = { buffer: Buffer.from(base64String, 'base64'), mimetype: 'image/jpeg' }

            const [image, thumbnail] = await imagesUtils.generateImages(imageBuffer)

            await User.create({
                firstName: firstName,
                lastName: lastName,
                email: email,
                password: hashedPassword,
                image: image,
                thumbnail: thumbnail
            });

            return res.status(201).send({ msg: `Utente con email ${email} creato.`, status: true });
        }
    },

    login: async (req, res) => {
        const { email, password } = req.body;
        const user = await User.findOne({ email }); //controlla se puo trovare un user con quel email

        if (!user) return res.status(401).json(new BaseResponse(null, 'Email non corretta!'));

        if (!user.password) {
            return res.status(422).json(new BaseResponse(null, 'Autenticati con Google!'))

        } else {

            const ispassValid = await bcrypt.compare(password, user.password);

            if (!ispassValid) {
                return res.status(401).json(new BaseResponse(null, 'Password errata!'));
            } else {
                const jwtToken = generateJWTToken(user);

                return res.status(200).json(new BaseResponse({ jwtToken }, null));
            }
        }
    },

    googleLogin: async (req, res) => {

        try {

            const ticket = await client.verifyIdToken({
                idToken: req.body.credential,
                audience: process.env.GOOGLE_CLIENT_ID
            });

            const payload = ticket.getPayload()
            const email = payload.email;

            const user = await User.findOne({ email });
            if (user) {
                // utente già esistente, login
                const jwtToken = jwtTokenUtil.generateJWTToken(user);
                return res.json(new BaseResponse({ jwtToken }, null))
            } else {
                // utente non esistente, signup
                const firstName = payload.given_name;
                const lastName = payload.family_name;
                const imageUrl = new URL(payload.picture);
                https.get(imageUrl, r => {

                    let data = []

                    // riceve i chunk e li inserisce nell'array
                    r.on('data', (chunk) => {
                        data.push(chunk);
                    })

                    // termine della trasmissione
                    r.on('end', async () => {

                        // concatena i chunk in un unico buffer
                        const imgFile = { buffer: Buffer.concat(data), mimetype: 'image/png' };

                        // genero le immagini
                        const [image, thumbnail] = await imagesUtils.generateImages(imgFile)

                        // l'utente registrato con google ha la password vuota
                        await User.schema.path('password').required(false)

                        const newUser = await User.create({
                            firstName: firstName,
                            lastName: lastName,
                            email: email,
                            image: image,
                            thumbnail: thumbnail
                        })

                        // ripristino il required
                        await User.schema.path('password').required(true)

                        // login
                        const jwtToken = jwtTokenUtil.generateJWTToken(newUser);
                        return res.json(new BaseResponse({ jwtToken }, null))
                    })

                }).on('error', error => {
                    return res.json(new BaseResponse(null, error))
                })
            }


        } catch (error) {
            console.error(error)
            return res.json(new BaseResponse(null, error))
        }

    },

    searchUsers: (req, res) => {
        const loggedUser = jwtTokenUtil.extractUserIdFromRequest(req)
        const queryString = req.query.queryString;
        const regex = new RegExp(queryString, 'i') // i for case insensitive
        User.find({ email: { $regex: regex } }).populate('thumbnail')
            .then(user => res.json(new BaseResponse(
                user.filter(us => !us.equals(loggedUser)) //per non ritornare anche l'utente loggato
                    .map(u => {
                        if (!u.equals(loggedUser)) {
                            return {
                                userId: u._id,
                                firstName: u.firstName,
                                lastName: u.lastName,
                                email: u.email,
                                image: u.thumbnail
                            }
                        }
                    })
                , null)
            ))
            .catch(err => res.status(400).send(new BaseResponse(null, err.message)));
    },

    getProfile: (req, res) => {
        const userId = jwtTokenUtil.extractUserIdFromRequest(req);
        User.findOne({ _id: userId }).populate('image')
            .then((user) => res.json(new BaseResponse({
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                image: user.image
            }, null)
            ))
            .catch(err => res.status(401).json(new BaseResponse(null, err.message)));
    },

    getContactsList: (req, res) => {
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
            .then(user => res.json(new BaseResponse(
                user.chats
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
                        })),
                null)
            ))
            .catch(err => res.status(400).json(new BaseResponse(null, err.message)))
    },

    getRequests: (req, res) => {
        const userId = jwtTokenUtil.extractUserIdFromRequest(req);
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

        try {
            // Primo utente: quello loggato
            const user1Id = jwtTokenUtil.extractUserIdFromRequest(req);
            // Secondo utente: quello specificato nella richiesta
            const user2Id = req.body.userId;

            const user1 = await User.findOne({ _id: user1Id })
            const user2 = await User.findOne({ _id: user2Id })

            // Verifico che i 2 utenti non siano uguali
            if (user1.equals(user2)) {
                return res.status(422).json(new BaseResponse(null, 'Non puoi inviare una richiesta a te stesso!'))
            }

            // Verifico che non siano già amici
            if (user1.contacts.filter(user => user2.equals(user)).length > 0) {
                return res.status(422).json(new BaseResponse(null, 'Siete già in contatto!'))
            }


            // L'attributo type della richiesta può essere send, accept, reject e cancel
            switch (req.body.type) {

                case 'send':

                    // L'utente loggato (user1) invia una richiesta all'utente specificato nella richiesta (user2)
                    // Verifico che user1 non abbia già inviato una richiesta a user2 o viceversa
                    if (user1.requests.sent.includes(user2Id)) {

                        return res.status(422).json(new BaseResponse(null, 'Hai già inviato una richiesta a questo utente!'))

                    } else if (user1.requests.received.includes(user2Id)) {

                        return res.status(422).json(new BaseResponse(null, 'Hai già ricevuto una richiesta da questo utente!'))

                    } else {

                        user1.requests.sent.push(user2Id);      //aggiungo l'utente 2 nelle richieste inviata dell'utente 1
                        await User.findByIdAndUpdate(user1Id, { requests: user1.requests })
                        user2.requests.received.push(user1Id);  //aggiungo l'utente 1 nelle richieste ricevute dall'utente 2
                        await User.findByIdAndUpdate(user2Id, { requests: user2.requests })
                        res.json(new BaseResponse('Richiesta inviata!', null))

                    }
                    break;

                case 'accept':
                    // L'utente loggato (user1) accetta la richiesta dell'utente specificato nella richiesta (user2)
                    // Verifico di aver ricevuto una richiesta da user2
                    if (user1.requests.received.filter(async user => {
                        const u = await User.findById(user);
                        return u.equals(user2)
                    }).length === 0) {

                        res.status(422).json(new BaseResponse(null, 'Non puoi accettare una richiesta se non ne hai ricevuta una da questo utente!'))

                    } else {

                        // rimuovo user2 dalle richieste ricevute da user1
                        user1.requests.received = user1.requests.received.filter(el => el !== user2Id)
                        user1.contacts.push(user2Id)
                        // rimuovo user1 dalle richieste inviate da user2
                        user2.requests.sent = user2.requests.sent.filter(el => el !== user1Id)
                        user2.contacts.push(user1Id)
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
                        await User.findByIdAndUpdate(user1Id, { chats: user1.chats, requests: user1.requests, contacts: user1.contacts });
                        await User.findByIdAndUpdate(user2Id, { chats: user2.chats, requests: user2.requests, contacts: user2.contacts });

                        res.json(new BaseResponse(`Request accepted! Now you and ${user2.firstName} ${user2.lastName} are friends!`, null))
                    }
                    break;
                case 'reject':
                    // l'utente loggato rifiuta la richiesta inviatagli dall'utente specificato nella richiesta (user2)

                    // Verifico di aver ricevuto una richiesta da user2
                    if (user1.requests.received.filter(async user => {
                        const u = await User.findById(user);
                        return u.equals(user2)
                    }).length === 0) {

                        res.status(422).json(new BaseResponse(null, 'Non puoi rifiutare una richiesta se non ne hai ricevuta una da questo utente!'))

                    } else {

                        // Rimuovo user2 dalle richieste ricevute da user1
                        user1.requests.received = user1.requests.received.filter(el => el !== user2Id)
                        // Rimuovo user1 dalle richieste inviate da user2
                        user2.requests.sent = user2.requests.sent.filter(el => el !== user1Id)

                        // Salva le modifiche degli utenti nel database
                        await User.findByIdAndUpdate(user1Id, { requests: user1.requests });
                        await User.findByIdAndUpdate(user2Id, { requests: user2.requests });

                        res.json(new BaseResponse(`Request rejected!`, null))

                    }
                    break;
                case 'cancel':
                    // l'utente loggato annulla la richiesta inviata all'utente specificato nella richiesta (user2)

                    // Verifico di aver inviato una richiesta a user2
                    if (user1.requests.sent.filter(async user => {
                        const u = await User.findById(user);
                        return u.equals(user2)
                    }).length === 0) {

                        res.status(422).json(new BaseResponse(null, 'Non puoi annullare una richiesta se non ne hai inviata una a questo utente!'))

                    } else {

                        // Rimuovo user2 dalle richieste inviate da user1
                        user1.requests.sent = user1.requests.sent.filter(el => el !== user2Id)
                        // Rimuovo user1 dalle richieste ricevute da user2
                        user2.requests.received = user2.requests.received.filter(el => el !== user1Id)

                        // Salva le modifiche degli utenti nel database
                        await User.findByIdAndUpdate(user1Id, { requests: user1.requests });
                        await User.findByIdAndUpdate(user2Id, { requests: user2.requests });

                        res.json(new BaseResponse(`Request canceled!`, null))
                    }
                    break;
                default:
                    res.status(422).json(new BaseResponse(null, 'Malformed request.'))
                    break;
            }
        } catch (error) {
            return res.status(400).json(new BaseResponse(null, error.message))
        }
    },

    removeContact: async (req, res) => {

        try {

            // cerco l'utente che vuole eliminare un contatto
            const user1Id = jwtTokenUtil.extractUserIdFromRequest(req);
            const user1 = await User.findById(user1Id).populate('chats');
            // cerco l'utente 2
            const user2 = await User.findById(req.params.userToDeleteId).populate('chats');

            // verifico che l'utente 2 esista e che i 2 utenti siano in contatto
            if (!user2 || !user1.contacts.filter(user => user2.equals(user))) {
                return res.status(422).json(new BaseResponse(null, 'Non puoi eliminare qualcuno con cui non sei in contatto!'))
            } else {

                // rimuovo il contatto da eliminare(utente2) dall'utente1
                user1.contacts = user1.contacts.filter(user => !user2.equals(user));
                // elimino utente1 dalla lista di contatti di utente2
                user2.contacts = user2.contacts.filter(u => !user1.equals(u));

                //ora cancello la chat tra i due utenti dal database
                const chatToDelete = user1.chats.filter(chat => user2.equals(chat.user1Id) || user2.equals(chat.user2Id))
                user1.chats = user1.chats.filter(chat => !chat.equals(chatToDelete))
                user2.chats = user2.chats.filter(chat => !chat.equals(chatToDelete))

                // Elimino tutti i messaggi
                await Messages.deleteMany({ chatId: chatToDelete })

                // elimino la chat nel db
                await Chat.findByIdAndDelete(chatToDelete);

                // aggiorno utente1 e utente2
                await User.findByIdAndUpdate(user1Id, { contacts: user1.contacts });
                await User.findByIdAndUpdate(req.params.userToDeleteId, { contacts: user2.contacts })

                return res.json(new BaseResponse(`Il contatto ${req.params.userToDeleteId} è stato rimosso dalla lista amici.`, null));
            }
        } catch (error) {
            return res.status(400).json(new BaseResponse(null, error.message))
        }
    },

    setOnline: async (jwt, status) => {

        // Estrae l'userId dal token 
        const userId = jwtTokenUtil.extractUserIdFromJwtToken(jwt);
        if (!userId) {
            return;
        }

        if (status) {
            // Trova l'utente e aggiorna lo status
            await User.findByIdAndUpdate(userId, { online: status });
        } else {
            // Trova l'utente e aggiorna lo status e l'ultimo accesso
            await User.findByIdAndUpdate(userId, { online: status, lastSeen: new Date().getTime() });
        }

    },

    updateProfileImage: async (req, res) => {

        try {

            const userId = jwtTokenUtil.extractUserIdFromRequest(req);

            if (req.body.image === '/profile.png') {
                req.body.image = process.env.PROFILE_PNG
            }

            const base64String = req.body.image.substring(req.body.image.indexOf(',') + 1)
            const imageBuffer = { buffer: Buffer.from(base64String, 'base64'), mimetype: 'image/jpeg' }
            const [image, thumbnail] = await imagesUtils.generateImages(imageBuffer)

            await User.findByIdAndUpdate(userId, { image: image, thumbnail: thumbnail })

            return res.json(new BaseResponse(null, null))

        } catch (error) {

            return res.status(400).json(new BaseResponse(null, error.message))

        }
    }
};
