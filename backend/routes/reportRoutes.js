const express = require("express");
const {
  createReport,
  getReports,
  updateReportStatus,
} = require("../controllers/reportController");
const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", protect, authorizeRoles("admin"), getReports);
router.patch(
  "/:id",
  protect,
  authorizeRoles("admin"),
  updateReportStatus
);
router.post("/", protect, createReport);

module.exports = router;
