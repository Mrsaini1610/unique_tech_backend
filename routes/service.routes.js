const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth.middleware');
const serviceCtrl = require('../controllers/service.controller');

router.post('/create', auth(['user']), serviceCtrl.createService);
router.post('/assign', auth(['superadmin', 'supportadmin']), serviceCtrl.assignAgent);
router.post('/:requestId/start', auth(['agent']), serviceCtrl.startService);
router.post('/:requestId/complete', auth(['agent']), serviceCtrl.completeService);

module.exports = router;
