const express = require("express");
const {
  addFavoriteProperty,
  getFavoriteProperties,
  removeFavoriteProperty,
} = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/favorites", protect, getFavoriteProperties);
router.post("/favorites/:propertyId", protect, addFavoriteProperty);
router.delete("/favorites/:propertyId", protect, removeFavoriteProperty);

module.exports = router;
