const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const Category = sequelize.define('category', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
     primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.STRING
  },
  is_deleted: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
}, {
  timestamps: true,
  tableName: 'category'
});


Category.associate = (models) => {
  Category.hasMany(models.SubCategory, {
    foreignKey: 'categoryId',
    as: 'subcategories',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  });
};

module.exports = Category;
