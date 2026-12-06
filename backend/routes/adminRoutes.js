const express = require("express");
const {
  getUsers,
  updateUserRole,
} = require("../controllers/userController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/users", protect, authorizeRoles("admin"), getUsers);
router.patch(
  "/users/:id/role",
  protect,
  authorizeRoles("admin"),
  updateUserRole
);

module.exports = router;
