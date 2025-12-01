const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');
const ServiceRequest = require('./service_request.model');
const Agent = require('./agent.model');

const OnlineService = sequelize.define('online_service', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },

  requestId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: ServiceRequest, key: 'id' },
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

  meetLink: { type: DataTypes.STRING, allowNull: false },
  scheduledDate: { type: DataTypes.DATEONLY },
  scheduledTime: { type: DataTypes.STRING },
  durationMinutes: { type: DataTypes.INTEGER, defaultValue: 30 },
  joinStatus: {
    type: DataTypes.ENUM('not_started', 'in_progress', 'completed'),
    defaultValue: 'not_started'
  },
  remarks: { type: DataTypes.STRING },

  is_deleted: { type: DataTypes.BOOLEAN, defaultValue: false }
}, {
  timestamps: true,
  tableName: 'online_service'
});

OnlineService.belongsTo(ServiceRequest, { foreignKey: 'requestId', as: 'request' });
OnlineService.belongsTo(Agent, { foreignKey: 'agentId', as: 'agent' });

module.exports = OnlineService;
