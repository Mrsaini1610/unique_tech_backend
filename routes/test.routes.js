const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth.middleware');

router.get('/protected', auth(), (req, res) => {
  res.json({ message: `Hello ${req.user.role}! You accessed a protected route.` });
});
router.get('/admin-only', auth(['superadmin', 'supportadmin']), (req, res) => {
  res.json({ message: `Welcome Admin ${req.user.role}!` });
});
router.get('/agent-only', auth(['agent']), (req, res) => {
  res.json({ message: `Welcome Agent ID ${req.user.id}` });
});

module.exports = router;
