const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const Admin = sequelize.define('admin', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  password: { type: DataTypes.STRING, allowNull: false },
  phone: { type: DataTypes.STRING },

  role: { type: DataTypes.ENUM('superadmin', 'supportadmin'), defaultValue: 'supportadmin' },

  // SupportAdmin specific fields
  gender: { type: DataTypes.STRING, allowNull: true },
  address: { type: DataTypes.STRING, allowNull: true },
  city: { type: DataTypes.STRING, allowNull: true },
  pincode: { type: DataTypes.STRING, allowNull: true },
  aadhaarNumber: { type: DataTypes.STRING, allowNull: true },
  aadhaarFront: { type: DataTypes.STRING, allowNull: true },
  aadhaarBack: { type: DataTypes.STRING, allowNull: true },

  temporaryPassword: { type: DataTypes.BOOLEAN, defaultValue: false },
  lastPasswordChange: { type: DataTypes.DATE, allowNull: true },
  lastLogin: { type: DataTypes.DATE },
  status: { type: DataTypes.BOOLEAN, defaultValue: true },
  is_deleted: { type: DataTypes.BOOLEAN, defaultValue: false },
  otp: { type: DataTypes.STRING, allowNull: true },
  otpExpires: { type: DataTypes.DATE, allowNull: true }
}, {
  timestamps: true,
  tableName: 'admin'
});

module.exports = Admin;
