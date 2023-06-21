const express = require('express');
const router = express.Router();
const userController = require('../controllers/users');
//const {getAllUsers, getUserByUsername,createUser} = require('../controllers/users');



//creazione del utente
router.post('/signup', userController.createUser);
router.post('/login', userController.login);

///http://localhost:5000/user
router.get('/list', userController.getAllUsers);
//router.get('/:phoneNumber', userController.getUserByPhoneNumber);

// /user/profile get del profilo con nome cognome email immagine
router.get('/profile', userController.getProfile);

// /user/contacts/list get lista contatti (id, immagine, nome, cognome)
router.get('/contacts/list', userController.getContactsList)

// /user/requests get richieste dell'utente e tipo (ricevuta/inviata) 
router.get('/requests/list', userController.getRequests)

// invia richiesta e accetta richiesta
router.post('/requests', userController.postRequest)

// cancella un utente dalla lista dei propri contatti, e la relativa chat
router.delete('/contacts/list/removeContact', userController.removeContact)
///http://localhost:5000/user/:username
//router.get('/:username', userController.getUserByUsername);




module.exports = router;