const express = require("express");

const {
    registerUser,
    loginUser,
    googleAuth,
    getUserProfile,
    updateUserProfile,
} = require("../controllers/authController");

const {
    protect,
    authorizeRoles
}= require("../middleware/authMiddleware");
const router = express.Router();

router.post("/register", registerUser);

router.post("/login", loginUser);

router.post("/google", googleAuth);

router.get("/profile", protect, getUserProfile);

router.put("/profile", protect, updateUserProfile);

// Owner-only route
router.get(
    "/owner-dashboard",
    protect,
    authorizeRoles("owner"),
    (req, res) => {
        res.json({
            message: "Welcome to Owner Dashboard",
            user: req.user.fullName,
        });
    }
);

// Admin-only route
router.get(
    "/admin-dashboard",
    protect,
    authorizeRoles("admin"),
    (req, res) => {
        res.json({
        message: "Welcome to Admin Dashboard",
        user: req.user.fullName,
        });
    }
);

// Owner and Admin route
router.post(
    "/add-property-access",
    protect,
    authorizeRoles("owner", "admin"),
    (req, res) => {
        res.json({
        message: "You have permission to add a property",
        });
    }
);

module.exports = router;
