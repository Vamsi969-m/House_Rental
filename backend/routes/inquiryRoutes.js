const express = require("express");
const {
  createInquiry,
  getReceivedInquiries,
  getSentInquiries,
  updateInquiryStatus,
} = require("../controllers/inquiryController");
const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", protect, createInquiry);
router.get("/received", protect, authorizeRoles("owner"), getReceivedInquiries);
router.get("/sent", protect, getSentInquiries);
router.patch(
  "/:id",
  protect,
  authorizeRoles("owner"),
  updateInquiryStatus
);

module.exports = router;
