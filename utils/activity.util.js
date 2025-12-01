const LoginActivity = require('../models/login_activity.model');

exports.recordLogin = async (userType, userId, req) => {
  await LoginActivity.create({
    userType,
    userId,
    ipAddress: req.ip,
    device: req.headers['user-agent']
  });
};

exports.recordLogout = async (userId) => {
  await LoginActivity.update(
    { logoutTime: new Date() },
    { where: { userId } }
  );
};
