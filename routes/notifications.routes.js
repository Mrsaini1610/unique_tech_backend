// // routes/category.routes.js
// const express = require('express');
// const router = express.Router();
// const catCtrl = require('../controllers/category.controller');
// const auth = require('../middlewares/auth.middleware');

// // const subCtrl = require('../controllers/subcategory.controller');


// router.post('/', auth(['superadmin','supportadmin']), catCtrl.createCategory);
// router.get('/', catCtrl.listCategories);
// router.put('/:id', auth(['superadmin','supportadmin']), catCtrl.updateCategory);
// router.delete('/:id', auth(['superadmin','supportadmin']), catCtrl.deleteCategory);



// // router.post('/', auth(['superadmin','supportadmin']), subCtrl.createSubCategory);
// // router.get('/', subCtrl.listSubCategories);
// // router.put('/:id', auth(['superadmin','supportadmin']), subCtrl.updateSubCategory);
// // router.delete('/:id', auth(['superadmin','supportadmin']), subCtrl.deleteSubCategory);
// module.exports = router;
