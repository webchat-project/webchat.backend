const User = require('../models/users');
const brcypt = require("bcrypt");



//oggetto composto da 3 proprietà
module.exports = {
    createUser: async (req, res) => {

        try {
            const { firstName, lastName, email, password } = req.body;
            const hashedPassword = await brcypt.hash(password, 10);
            const emailCheck = await User.findOne({ email });

            if (emailCheck) {
                return res.json({ msg: "Email già usato!"});
            } else {
                User.create({
                    firstName: firstName,
                    lastName: lastName,
                    email: email,
                    password: hashedPassword

                })
                    .then(() => res.send(`Utente ${email} creato.`));
            }
        } catch (e) {
            next(e);
          
        }

    },



    getAllUsers: (req, res) => {
        User.find()
            .then(r => res.json(r));
    },

    getUserByUsername: (req, res) => {
        User.findOne({ username: req.params.username })
            .ther(r => res.json(r));
    },


};