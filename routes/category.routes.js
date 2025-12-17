const router = require("express").Router();
const ctrl = require("../controllers/category.controller");
const auth = require('../middlewares/auth.middleware'); 

// MAIN CATEGORY
router.get("/categorylist", ctrl.getCategories);
router.post("/add",  auth(['superadmin', 'supportadmin']), ctrl.addCategory);

// SUB CATEGORY
router.get("/sub/:categoryId", ctrl.getSubcategoryById);
router.post("/sub/add", auth(["superadmin", "supportadmin"]), ctrl.addSubCategory);
router.put("/sub/update/:id", auth(["superadmin", "supportadmin"]), ctrl.updateSubCategory);
router.delete("/sub/delete/:id", auth(["superadmin", "supportadmin"]), ctrl.deleteSubCategory);

module.exports = router;
