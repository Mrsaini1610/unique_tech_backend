const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');
const User = require('./user.model');
const ServiceRequest = require('./service_request.model');

const PaymentCustomer = sequelize.define('payment_customer', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },


  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: User, key: 'id' },
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  },
  requestId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: ServiceRequest, key: 'id' },
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  },


  amount: { type: DataTypes.FLOAT, allowNull: false },
  method: { type: DataTypes.ENUM('online', 'cod'), defaultValue: 'online' },
  status: {
    type: DataTypes.ENUM('pending', 'success', 'failed', 'refunded'),
    defaultValue: 'pending'
  },
  transactionId: { type: DataTypes.STRING },
  paymentDate: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  is_deleted: { type: DataTypes.BOOLEAN, defaultValue: false }
}, {
  timestamps: true,
  tableName: 'payment_customer'
});


PaymentCustomer.belongsTo(User, { foreignKey: 'userId', as: 'user' });
PaymentCustomer.belongsTo(ServiceRequest, { foreignKey: 'requestId', as: 'request' });

module.exports = PaymentCustomer;
