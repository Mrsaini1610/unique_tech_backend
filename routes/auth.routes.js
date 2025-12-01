const express = require('express');
const router = express.Router();
const authCtrl = require('../controllers/auth.controller');

router.post('/registration', authCtrl.registration);
router.post('/login', authCtrl.login);
router.post('/logout', authCtrl.logout);

module.exports = router;
