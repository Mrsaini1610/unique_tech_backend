const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/online_service.controller");


router.post("/", ctrl.createOnlineService);
router.get("/", ctrl.getAllOnlineServices);
router.get("/:id", ctrl.getOnlineServiceById);
router.put("/:id", ctrl.updateOnlineService);
router.delete("/:id", ctrl.deleteOnlineService);

module.exports = router;
