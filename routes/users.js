const express = require('express');
const router = express.Router();
const userController = require('../controllers/users');
//const {getAllUsers, getUserByUsername,createUser} = require('../controllers/users');



//creazione del utente
router.post('/signup', userController.createUser);


router.get('/', userController.getAllUsers);
//router.get('/:phoneNumber', userController.getUserByPhoneNumber);
router.get('/:username', userController.getUserByUsername);



module.exports = router;