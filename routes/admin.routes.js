const express = require('express');
const router = express.Router();
const adminCtrl = require('../controllers/admin.controller');
const auth = require('../middlewares/auth.middleware');


router.post('/registration', adminCtrl.registration);
router.post('/change-password', auth(['superadmin', 'supportadmin']), adminCtrl.changePassword);
router.put('/update-profile', auth(['supportadmin']), adminCtrl.updateProfile);

module.exports = router;
