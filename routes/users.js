const express = require('express');
const router = express.Router();
const userController = require('../controllers/users');
//const {getAllUsers, getUserByUsername,createUser} = require('../controllers/users');



//creazione del utente
router.post('/signup', userController.createUser);
router.post('/login', userController.getUserByEmail);

///http://localhost:5000/user
router.get('/', userController.getAllUsers);
//router.get('/:phoneNumber', userController.getUserByPhoneNumber);

///http://localhost:5000/user/:username
router.get('/:username', userController.getUserByUsername);




module.exports = router;