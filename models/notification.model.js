const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');
const Notification = sequelize.define('notification', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  userId: {
    type: DataTypes.INTEGER
  },
  title: {

    type: DataTypes.STRING,
    allowNull: false
  },

  message: {
    type: DataTypes.TEXT,
    allowNull: false
  },

  isRead: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },

  is_deleted: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },

}, { timestamps: true, tableName: 'notification' });
module.exports = Notification;
