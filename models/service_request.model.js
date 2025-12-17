const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');
const Customer = require('./Customer.model');
const Agent = require('./agent.model');
const Category = require('./category.model');
const SubCategory = require('./subcategory.model');

const ServiceRequest = sequelize.define('service_request', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },


  customerId: { 
    type: DataTypes.INTEGER, 
    allowNull: false,
    references: { model: Customer, key: 'id' },
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  },
  agentId: { 
    type: DataTypes.INTEGER, 
    allowNull: true,
    references: { model: Agent, key: 'id' },
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE'
  },
  categoryId: { 
    type: DataTypes.INTEGER, 
    allowNull: false,
    references: { model: Category, key: 'id' },
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  },
  subCategoryId: { 
    type: DataTypes.INTEGER, 
    allowNull: false,
    references: { model: SubCategory, key: 'id' },
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  },


  deviceName: { type: DataTypes.STRING },
  deviceModel: { type: DataTypes.STRING },
  issueDescription: { type: DataTypes.TEXT },


  serviceType: { type: DataTypes.ENUM('online', 'offline'), defaultValue: 'offline' },


  otp: { type: DataTypes.STRING },
  otpExpiresAt: { type: DataTypes.DATE },
  otpAttempts: { type: DataTypes.INTEGER, defaultValue: 0 },


  startTime: { type: DataTypes.DATE },
  endTime: { type: DataTypes.DATE },
  duration: { type: DataTypes.INTEGER },


  status: {
    type: DataTypes.ENUM(
      'pending', 'confirmed', 'assigned', 'in_progress', 'completed', 'cancelled'
    ),
    defaultValue: 'pending'
  },

  is_deleted: { type: DataTypes.BOOLEAN, defaultValue: false },
}, {
  timestamps: true,
  tableName: 'service_request'
});

ServiceRequest.belongsTo(Customer, { foreignKey: 'customerId', as: 'customer' });
ServiceRequest.belongsTo(Agent, { foreignKey: 'agentId', as: 'agent' });
ServiceRequest.belongsTo(Category, { foreignKey: 'categoryId', as: 'category' });
ServiceRequest.belongsTo(SubCategory, { foreignKey: 'subCategoryId', as: 'subCategory' });

module.exports = ServiceRequest;
