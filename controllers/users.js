const User = require('../models/users')

module.exports = {
    getAllUsers: (req, res) => {
        User.find()
        .then(r => res.json(r))
    },

    getUserByUsername: (req, res) => {
        User.findOne({username: req.params.username})
        .ther(r => res.json(r))
    },

    getUserByPhoneNumber: (req, res) => {
        User.findOne({phoneNumber: req.params.phoneNumber})
        .then(r => res.json(r))
    },

    createUser: (req, res) => {
        User.create({
            firstName: req.body.firstName,
            lastName: req.body.lastName,
            surname: req.body.surname,
            phoneNumber: req.body.phoneNumber
        })
        .then(() => res.send(`Utente ${req.body.surname} creato`))
    }
}