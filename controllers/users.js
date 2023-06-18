const User = require("../models/users");
const brcypt = require("bcrypt");
const { generateJWTToken } = require("../routes/jwtTokenUtil");

//oggetto composto da 3 proprietà
module.exports = {

    //middleware che crea un nuovo utente se non esiste gia
    createUser: async (req, res) => {
        const { firstName, lastName, email, password } = req.body;

        const hashedPassword = await brcypt.hash(password, 10);
        const user = await User.findOne({ email }); //controlla se puo trovare un user con quel email

        if (user) {
            return res.status(400).json({ msg: "Email già usato!", status: false });
        } else {
            User.create({
                firstName: firstName,
                lastName: lastName,
                email: email,
                password: hashedPassword,
            }).then(() =>
                res.status(201).send({ msg: `Utente con email ${email} creato.`, status: true })
            );
        }
    },

    login: async (req, res) => {
        const { email, password } = req.body;
        const user = await User.findOne({ email }); //controlla se puo trovare un user con quel email

        if (!user) return res.json({ msg: "Email non corretto!", status: false });

        const ispassValid = await brcypt.compare(password, user.password);

        if (!ispassValid) {
            return res.status(401).json({ msg: "Password non corretto!", status: false });
        } else {
            const jwtToken = generateJWTToken(user);

            return res.status(200).json({ msg: `Utente con email ${email} trovato.`, status: true, jwtToken: jwtToken, });
        }
    },


    
    getAllUsers: (req, res) => {
        User.find().then((r) => res.json(r));
    },

    getUserByUsername: (req, res) => {
        User.findOne({ username: req.params.username }).then((r) => res.json(r));
    },
};
