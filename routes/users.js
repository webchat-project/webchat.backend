const express = require('express');
const router = express.Router();
const userController = require('../controllers/users');
const multer = require('multer');

const multerStorage = multer.memoryStorage();
const upload = multer({ storage: multerStorage, limits: { fileSize: 15 * 1024 * 1024, files: 1, fieldSize: 15 * 1024 * 1024 } });



//creazione dell'utente
router.post('/signup', upload.single('image'), userController.createUser);
router.post('/login', userController.login);

// Google login
router.post('/login/google', userController.googleLogin)

// /users/search
router.get('/search', userController.searchUsers);

// /users/profile get del profilo con nome cognome email immagine
router.get('/profile', userController.getProfile);

// /users/contacts/list get lista contatti (id, immagine, nome, cognome)
router.get('/contacts/list', userController.getContactsList)

// /users/requests get richieste dell'utente e tipo (ricevuta/inviata) 
router.get('/requests/list', userController.getRequests)

// invia richiesta e accetta richiesta
router.post('/requests', userController.postRequest)

router.put('/profile', upload.single('image'), userController.updateProfileImage)

// cancella un utente dalla lista dei propri contatti, e la relativa chat
router.delete('/contacts/:userToDeleteId', userController.removeContact)




module.exports = router;