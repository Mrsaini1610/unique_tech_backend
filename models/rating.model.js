const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');
const Rating = sequelize.define('ratings', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  requestId: { type: DataTypes.INTEGER },
  customerId: { type: DataTypes.INTEGER },
  agentId: { type: DataTypes.INTEGER },
  rating: { type: DataTypes.FLOAT },
  comment: { type: DataTypes.TEXT },
  is_deleted: { type: DataTypes.BOOLEAN, defaultValue: false },
}, { timestamps: true, tableName: 'ratings' });
module.exports = Rating;
