const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const SubCategory = sequelize.define('subCategory', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  categoryId: { type: DataTypes.INTEGER, allowNull: false },
  name: { type: DataTypes.STRING, allowNull: false },
  price: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0 },
  description: { type: DataTypes.STRING },
  is_deleted: { type: DataTypes.BOOLEAN, defaultValue: false },
}, { 
  timestamps: true, 
  tableName: 'subCategories' 
});

SubCategory.associate = (models) => {
  SubCategory.belongsTo(models.Category, {
    foreignKey: 'categoryId',
    as: 'category'
  });
};

module.exports = SubCategory;