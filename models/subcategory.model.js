const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const SubCategory = sequelize.define(
  'SubCategory',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    categoryId: { type: DataTypes.INTEGER, allowNull: false },
    name: { type: DataTypes.STRING, allowNull: false },
    price: { type: DataTypes.FLOAT, defaultValue: 0 },
    description: { type: DataTypes.STRING },
    status: { type: DataTypes.BOOLEAN, defaultValue: true },
    serviceType: { type: DataTypes.BOOLEAN },
    is_deleted: { type: DataTypes.BOOLEAN, defaultValue: false },
  },
  { tableName: 'subCategories', timestamps: true }
);

SubCategory.associate = (models) => {
  SubCategory.belongsTo(models.Category, {
    foreignKey: 'categoryId',
    as: 'category'
  });
};


module.exports = SubCategory;
