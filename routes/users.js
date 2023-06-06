const express = require('express');
const router = express.Router();
const userController = require('../controllers/users');


router.get('/', userController.getAllUsers);
//router.get('/:phoneNumber', userController.getUserByPhoneNumber);
router.get('/:username', userController.getUserByUsername);
router.post('/', userController.createUser);

module.exports = router;