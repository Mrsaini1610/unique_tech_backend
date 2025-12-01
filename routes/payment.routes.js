const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth.middleware');
const paymentCtrl = require('../controllers/payment.controller');


router.post('/update', auth(['superadmin', 'supportadmin']), paymentCtrl.updatePaymentStatus);
router.get('/:requestId', auth(['user', 'superadmin', 'supportadmin']), paymentCtrl.getPaymentByRequest);

module.exports = router;
