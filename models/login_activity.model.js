const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const LoginActivity = sequelize.define('login_activity', {
  id: {
    type: DataTypes.INTEGER, autoIncrement: true,
    primaryKey: true
  },
  userType: {
    type: DataTypes.ENUM('user', 'superadmin',"supportadmin", 'agent'),
    allowNull: false
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  ipAddress: {
    type: DataTypes.STRING
  },
  device: {
    type: DataTypes.STRING
  },
  loginTime: {
    type: DataTypes.DATE, defaultValue:
      DataTypes.NOW
  },
  logoutTime: {
    type: DataTypes.DATE
  },
}, {
  timestamps: false,
  tableName: 'login_activity'
});

module.exports = LoginActivity;

