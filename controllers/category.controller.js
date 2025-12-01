const Category = require("../models/category.model");
const SubCategory = require("../models/subcategory.model");

// -------- CATEGORY LIST ---------- //
exports.getCategories = async (req, res) => {
  try {
    const categories = await Category.findAll({
      where: { is_deleted: false },
      order: [["id", "DESC"]],
    });

    res.json({ status: true, data: categories });
  } catch (e) {
    res.status(500).json({ status: false, message: e.message });
  }
};

// -------- ADD CATEGORY ---------- //
exports.addCategory = async (req, res) => {
  try {
    const { name, description } = req.body;

    const exists = await Category.findOne({ where: { name, is_deleted: false } });

    if (exists)
      return res.json({ status: false, message: "Category already exists" });

    const cat = await Category.create({ name, description });
    res.json({ status: true, data: cat });
  } catch (e) {
    res.status(500).json({ status: false, message: e.message });
  }
};

// ---------- SUBCATEGORY LIST ---------- //
exports.getSubCategories = async (req, res) => {
  try {
    const { categoryId } = req.params;

    const data = await SubCategory.findAll({
      where: { categoryId, is_deleted: false },
      order: [["id", "DESC"]],
    });

    res.json({ status: true, data });
  } catch (e) {
    res.status(500).json({ status: false, message: e.message });
  }
};

// ---------- ADD SUBCATEGORY ---------- //
exports.addSubCategory = async (req, res) => {
  try {
    const { categoryId, name, price, description } = req.body;

    const exists = await SubCategory.findOne({
      where: { categoryId, name, is_deleted: false },
    });

    if (exists)
      return res.json({ status: false, message: "SubCategory already exists" });

    const sub = await SubCategory.create({
      categoryId,
      name,
      price,
      description,
    });

    res.json({ status: true, data: sub });
  } catch (e) {
    res.status(500).json({ status: false, message: e.message });
  }
};

// ---------- EDIT SUBCATEGORY ---------- //
exports.updateSubCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, price, description } = req.body;

    await SubCategory.update(
      { name, price, description },
      { where: { id } }
    );

    res.json({ status: true, message: "Updated" });
  } catch (e) {
    res.status(500).json({ status: false, message: e.message });
  }
};

// ---------- DELETE SUBCATEGORY ---------- //
exports.deleteSubCategory = async (req, res) => {
  try {
    await SubCategory.update(
      { is_deleted: true },
      { where: { id: req.params.id } }
    );

    res.json({ status: true, message: "Deleted" });
  } catch (e) {
    res.status(500).json({ status: false, message: e.message });
  }
};
