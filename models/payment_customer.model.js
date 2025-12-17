const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');
const Customer = require('./customer.model');
const ServiceRequest = require('./service_request.model');

const PaymentCustomer = sequelize.define('payment_customer', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },


  customerId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: Customer, key: 'id' },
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


PaymentCustomer.belongsTo(Customer, { foreignKey: 'customerId', as: 'customer' });
PaymentCustomer.belongsTo(ServiceRequest, { foreignKey: 'requestId', as: 'request' });

module.exports = PaymentCustomer;
