const SubCategory = require('../models/subcategory.model');

exports.calculateAgentShare = async (request) => {
  try {
    const subcat = await SubCategory.findByPk(request.subCategoryId);
    const price = subcat ? subcat.price : 0;
    const agentShare = price * 0.7; // 70% to agent
    return agentShare;
  } catch (err) {
    console.error('Error calculating agent share:', err);
    return 0;
  }
};
