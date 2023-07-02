const express = require('express');
const router = express.Router();
const userController = require('../controllers/users');
const multer = require('multer');

const multerStorage = multer.memoryStorage();
const upload = multer({ storage: multerStorage, limits: { fileSize: 15 * 1024 * 1024, files: 1, fieldSize: 15 * 1024 * 1024 } });


// Ricerca degli utenti registrati sulla piattaforma
router.get('/search', userController.searchUsers);

// Get del profilo dell'utente loggato
router.get('/profile', userController.getProfile);

// Get lista contatti dell'utente loggato
router.get('/contacts/list', userController.getContactsList)

// Get richieste dell'utente loggato e tipo (ricevuta/inviata) 
router.get('/requests/list', userController.getRequests)

// Invia, accetta, rifiuta o annulla una richiesta da/verso un altro contatto
router.post('/requests', userController.postRequest)

// Modifica immagine profilo
router.put('/profile', upload.single('image'), userController.updateProfileImage)

// Cancella un utente dalla lista dei propri contatti, e la relativa chat
router.delete('/contacts/:userToDeleteId', userController.removeContact)


module.exports = router;