const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');
const Agent = require('./agent.model');
const Request = require('./service_request.model');
const Admin = require('./admin.model');
const PaymentAgent = sequelize.define('paymentAgent', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  agentId: { type: DataTypes.INTEGER, allowNull: false },
  requestId: { type: DataTypes.INTEGER, allowNull: false },
  amount: { type: DataTypes.FLOAT, allowNull: false },
  paidByAdminId: { type: DataTypes.INTEGER },
  paymentDate: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  status: { type: DataTypes.ENUM('pending', 'paid'), defaultValue: 'pending' },
  is_deleted: { type: DataTypes.BOOLEAN, defaultValue: false },
}, { timestamps: true, tableName: 'paymentAgent' });
module.exports = PaymentAgent;


PaymentAgent.belongsTo(Agent, { foreignKey: 'agentId', as: 'agent' });
PaymentAgent.belongsTo(Request, { foreignKey: 'requestId', as: 'request' });
PaymentAgent.belongsTo(Admin, { foreignKey: 'paidByAdminId', as: 'admin' });