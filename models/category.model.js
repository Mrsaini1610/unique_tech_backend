const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const Category = sequelize.define(
  'Category',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.STRING },
    status: { type: DataTypes.BOOLEAN, defaultValue: true },
    is_deleted: { type: DataTypes.BOOLEAN, defaultValue: false },
  },
  { tableName: 'category', timestamps: true }
);

Category.associate = (models) => {
  Category.hasMany(models.SubCategory, {
    foreignKey: 'categoryId',
    as: 'subCategories'
  });
};

module.exports = Category;
