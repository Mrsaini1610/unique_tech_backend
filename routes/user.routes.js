// routes/user.routes.js
const express = require('express');
const router = express.Router();
const userCtrl = require('../controllers/customer.controller');
const auth = require('../middlewares/auth.middleware'); // expects auth() returns middleware

router.put('/profile', auth(), userCtrl.updateProfile);
router.post('/check-email', userCtrl.checkUserEmailExists);
router.post('/check-phone', userCtrl.checkUserPhoneExists);
router.post('/verify-otp-resend', userCtrl.verifyOTPResend);
router.get('/', auth(['superadmin','supportadmin']), userCtrl.listUsers);
router.delete('/:id', auth(['user', 'superadmin', 'supportadmin']), userCtrl.DeleteUser);


module.exports = router;
