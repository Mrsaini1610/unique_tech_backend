const sequelize = require('../config/sequelize');
const Category = require('./category.model');
const SubCategory = require('./subcategory.model');

Category.associate({ SubCategory });
SubCategory.associate({ Category });

module.exports = {
  sequelize,
  Category,
  SubCategory
};
