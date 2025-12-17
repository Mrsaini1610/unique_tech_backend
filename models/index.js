const Agent = require('./agent.model');
const Customer = require('./Customer.model');
const Category = require('./category.model');
const SubCategory = require('./subcategory.model');
const ServiceRequest = require('./service_request.model');

const models = {
  Agent,
  Customer,
  Category,
  SubCategory,
  ServiceRequest
};

// Run associations
Object.values(models).forEach((model) => {
  if (typeof model.associate === 'function') {
    model.associate(models);
  }
});

module.exports = models;
