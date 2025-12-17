const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const Agent = sequelize.define('agent', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  phone: { type: DataTypes.STRING, allowNull: false, unique: true },

  gender: { type: DataTypes.STRING, allowNull: true },
  address: { type: DataTypes.STRING, allowNull: true },
  city: { type: DataTypes.STRING, allowNull: true },
  pincode: { type: DataTypes.STRING, allowNull: true },
  aadhaarNumber: { type: DataTypes.STRING, allowNull: true },
  aadhaarFront: { type: DataTypes.STRING, allowNull: true },
  aadhaarBack: { type: DataTypes.STRING, allowNull: true },
  licenseCert: { type: DataTypes.STRING, allowNull: true },

  categoryId: DataTypes.INTEGER,
  rating: { type: DataTypes.FLOAT, defaultValue: 0 },

  isEmailVerified: { type: DataTypes.BOOLEAN, defaultValue: false },
  isPhoneVerified: { type: DataTypes.BOOLEAN, defaultValue: false },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
  is_deleted: { type: DataTypes.BOOLEAN, defaultValue: false },

  otp: DataTypes.STRING,
  otpExpires: DataTypes.DATE,
  lastLogin: DataTypes.DATE
}, {
  timestamps: true,
  tableName: "agents"
});

Agent.associate = (models) => {
  Agent.hasMany(models.ServiceRequest, { foreignKey: 'agentId', as: 'serviceRequests' });
  Agent.belongsTo(models.Category, { foreignKey: 'categoryId', as: 'category' });
  
  // Agent.belongsTo(models.SubCategory, { foreignKey: 'subCategoryId', as: 'subCategory' });
};
module.exports = Agent;
