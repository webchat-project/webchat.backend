const User = require('../models/users');
const brcypt = require("bcrypt");



//oggetto composto da 3 proprietà
module.exports = {

    createUser: async (req, res) => {

        const { firstName, lastName, email, password } = req.body;

        const hashedPassword = await brcypt.hash(password, 10);
        const user = await User.findOne({ email }); //controlla se puo trovare un user con quel nome

        if (user) {
            return res.json({ msg: "Email già usato!", status: false });
        } else {
            User.create({
                firstName: firstName,
                lastName: lastName,
                email: email,
                password: hashedPassword

            })
                .then(() => res.send({ msg: `Utente ${email} creato.`, status: true }));
        }

    },

    getUserByEmail: async (req, res) => {

        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user)
            return res.json({ msg: "Email o Password non corretto!", status: false });

        const ispassValid = await brcypt.compare(password, user.password);
        if (!ispassValid) {
            return res.json({ msg: "Email o Password non corretto!", status: false });
        }
        else {
            //delete user.password;
            //Qui si deve metere il metodo per calcolare tocken
            return res.json({ msg: `Utente ${email} trovato.`, status: true, jwtToken: "JWT_TOKEN" });
        }

    },


    getAllUsers: (req, res) => {
        User.find()
            .then(r => res.json(r));
    },


    getUserByUsername: (req, res) => {
        User.findOne({ username: req.params.username })
            .then(r => res.json(r));
    },


};