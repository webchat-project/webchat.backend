const User = require("../models/users");
const bcrypt = require("bcrypt");
const https = require('https');
const { generateJWTToken } = require("../utils/jwtTokenUtil");
const jwtTokenUtil = require("../utils/jwtTokenUtil");
const imagesUtils = require('../utils/imagesUtils');
const BaseResponse = require("../utils/BaseResponse");
const { OAuth2Client } = require("google-auth-library");
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const nodeMailer = require("nodemailer");
const { randomInt } = require("crypto");


module.exports = {

    createUser: async (req, res) => {

        let { firstName, lastName, password } = req.body;
       
       let email = req.body.email.trim().toLowerCase()

        // Validazioni email e password
        const u = new User({
            firstName: firstName,
            lastName: lastName,
            email: email,
            password: password,
        });
        const error = u.validateSync();
        if (error) {
            return res.status(422).json(new BaseResponse(null, error.errors[Object.keys(error.errors)[0]].message));
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.findOne({ email });


        if (user) {
            return res.status(422).json(new BaseResponse(null, 'Email già esistente'));
        } else {

            if (req.body.image === '/profile.png') {
                req.body.image = process.env.PROFILE_PNG
            }

            const base64String = req.body.image.substring(req.body.image.indexOf(',') + 1)

            const imageBuffer = { buffer: Buffer.from(base64String, 'base64'), mimetype: 'image/jpeg' }

            const [image, thumbnail] = await imagesUtils.generateImages(imageBuffer)

            const code = randomInt(100000, 999999);

            await User.create({
                firstName: firstName,
                lastName: lastName,
                email: email,
                password: hashedPassword,
                image: image,
                thumbnail: thumbnail,
                code: code,
                verified: false
            });

            const transporter = nodeMailer.createTransport({
                service: 'gmail',
                host: 'smtp.gmail.com',
                port: 465,
                secure: true,
                auth: {
                    user: 'webchat.verify@gmail.com',
                    pass: 'GMAIL_PASSWORD'
                }
            });

            const mailOptions = {
                from: 'webchat.verify@gmail.com',
                to: email,
                subject: 'WebChat verification code',
                text: `Usa questo codice per verificare l'account appena creato: ${code}`
            }

            transporter.sendMail(mailOptions, (error, info) => {
                if (error) {
                    console.log(error)
                    return res.status(400).json(new BaseResponse(null, "C'è stato un errore nell'invio dell'email"))
                } else {
                    console.log(`Email inviata all'indirizzo ${email}`)
                    return res.status(201).json(new BaseResponse(null, null));
                }
            })
        }
    },

    verifyCode: async (req, res) => {

        const receivedCode = req.body.code;
        const email = req.body.email;

        const user = await User.findOne({ email: email });

        if (!user) {
            return res.status(422).json(new BaseResponse(null, 'Non puoi verificare un account che non esiste!'))
        }

        if (receivedCode === user.code.toString()) {
            await User.findByIdAndUpdate(user._id, { verified: true })
            return res.json(new BaseResponse(null, null))
        } else {
            if (req.body.delete) {
                await User.findByIdAndDelete(user._id)
                return res.status(422).json(new BaseResponse(null, 'Codice errato! Registrati nuovamente'))
            } else {
                return res.status(422).json(new BaseResponse(null, 'Codice errato'))
            }
        }

    },

    login: async (req, res) => {
        const { password } = req.body;

        let email = req.body.email.trim().toLowerCase()


        const user = await User.findOne({ email });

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
                // Utente già esistente, login
                const jwtToken = jwtTokenUtil.generateJWTToken(user);
                return res.json(new BaseResponse({ jwtToken }, null))
            } else {
                // Utente non esistente, signup
                const firstName = payload.given_name;
                const lastName = payload.family_name;
                const imageUrl = new URL(payload.picture);
                https.get(imageUrl, r => {

                    let data = []

                    // Riceve i chunk e li inserisce nell'array
                    r.on('data', (chunk) => {
                        data.push(chunk);
                    })

                    // Termine della trasmissione
                    r.on('end', () => {
                        // Concatena i chunk in un unico buffer
                        const imgFile = { buffer: Buffer.concat(data), mimetype: 'image/png' };
                    
                        // Genera le immagini
                        imagesUtils.generateImages(imgFile)
                            .then(([image, thumbnail]) => {
                                // L'utente registrato con Google ha la password vuota
                                User.schema.path('password').required(false);
                    
                                return User.create({
                                    firstName: firstName,
                                    lastName: lastName,
                                    email: email,
                                    image: image,
                                    thumbnail: thumbnail,
                                });
                            })
                            .then((newUser) => {
                                // Ripristino il required
                                User.schema.path('password').required(true);
                    
                                // Login
                                const jwtToken = jwtTokenUtil.generateJWTToken(newUser);
                                res.json(new BaseResponse({ jwtToken }, null));
                            })
                            .catch((error) => {
                                console.error(error);
                                res.json(new BaseResponse(null, error));
                            });
                    });                    

                }).on('error', error => {
                    return res.json(new BaseResponse(null, error))
                })
            }


        } catch (error) {
            console.error(error)
            return res.json(new BaseResponse(null, error))
        }

    }
}