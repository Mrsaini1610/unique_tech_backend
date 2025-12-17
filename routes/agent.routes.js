const express = require('express');
const router = express.Router();
const agentCtrl = require('../controllers/agent.controller');
const auth = require('../middlewares/auth.middleware');
const { route } = require('./auth.routes');

router.post('/registration', auth(['superadmin', 'supportadmin']), agentCtrl.registrationAgent);
router.put('/update-profile', auth(['agent']), agentCtrl.updateAgentProfile);
router.post('/change-password', auth(['agent']), agentCtrl.changePassword);
router.get("/profile", auth(['agent']), agentCtrl.getAgentProfile);
router.post("/list", agentCtrl.getAgentList);

module.exports = router;
