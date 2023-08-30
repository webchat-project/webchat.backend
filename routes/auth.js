const express = require('express');
const router = express.Router();
const authController = require("../controllers/auth")
const multer = require('multer');

const multerStorage = multer.memoryStorage();
const upload = multer({ storage: multerStorage, limits: { fileSize: 15 * 1024 * 1024, files: 1, fieldSize: 15 * 1024 * 1024 } });


// Creazione dell'utente
router.post('/signup', upload.single('image'), authController.createUser);

// Verifica codice registrazione
router.post('/signup/verify', authController.verifyCode)

// Login
router.post('/login', authController.login);

// Google login
router.post('/login/google', authController.googleLogin)


module.exports = router;