
const Notification = require('../models/notification.model');

exports.listNotifications = async (req, res) => {
  try {
    const { userId } = req.query;
    const where = {};
    if (userId) {
      where.userId = userId;
    }
    const rows = await Notification.findAll({
      where,
      order: [['createdAt', 'DESC']]
    });
    res.json({ data: rows });
  } catch (err) { res.status(500).json({ message: err.message }); }
};
