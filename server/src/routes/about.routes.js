const express = require("express");
const router = express.Router();

const aboutController = require("../controllers/about.controller");
const { protect, restrictTo } = require("../middleware/auth.middleware");

router.get("/", aboutController.getAbout);
router.put("/", protect, restrictTo("admin"), aboutController.updateAbout);

module.exports = router;
