
const express = require("express");
const multer = require("multer");

const router = express.Router();
const allowedMimeTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 10 },
  fileFilter: (req, file, cb) => {
    if (allowedMimeTypes.has(file.mimetype)) {
      cb(null, true);
      return;
    }

    const error = new Error("Only JPG, PNG, and WebP images are allowed");
    error.statusCode = 400;
    cb(error);
  },
});

const { 
    createProperty,
    getAllProperties,
    getPropertyById,
    getOwnerPropertyById,
    updateProperty,
    deleteProperty,
    getMyProperties,
    updatePropertyStatus,
    adminGetAllProperties,
    adminGetPropertyById,
    approveProperty,
    rejectProperty,
    adminDeleteProperty,
    adminGetPropertiesByStatus,
    searchProperties,
    filterProperties,
    advancedFilterProperties
    } = require("../controllers/propertyController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

// Only logged-in owners can add properties
router.post(
  "/",
  protect,
  authorizeRoles("owner"),
  upload.array("images", 10),
  createProperty
);

router.get("/", getAllProperties);

router.get(
  "/my-properties",
  protect,
  authorizeRoles("owner"),
  getMyProperties
);

router.get(
  "/owner/:id",
  protect,
  authorizeRoles("owner"),
  getOwnerPropertyById
);

router.get(
  "/admin/all",
  protect,
  authorizeRoles("admin"),
  adminGetAllProperties
);

router.get(
  "/admin/:id",
  protect,
  authorizeRoles("admin"),
  adminGetPropertyById
);

router.get("/search", searchProperties);
router.get("/filter", filterProperties);
router.get("/advanced-filter", advancedFilterProperties);

router.get("/:id", getPropertyById);

router.put(
  "/:id",
  protect,
  authorizeRoles("owner"),
  upload.array("images", 10),
  updateProperty
);

router.delete(
  "/:id",
  protect,
  authorizeRoles("owner"),
  deleteProperty
);

router.patch(
  "/:id/status",
  protect,
  authorizeRoles("owner"),
  updatePropertyStatus
);

router.patch(
  "/admin/:id/approve",
  protect,
  authorizeRoles("admin"),
  approveProperty
);

router.patch(
  "/admin/:id/reject",
  protect,
  authorizeRoles("admin"),
  rejectProperty
);

router.delete(
  "/admin/:id",
  protect,
  authorizeRoles("admin"),
  adminDeleteProperty
);

router.get(
  "/admin/status/:status",
  protect,
  authorizeRoles("admin"),
  adminGetPropertiesByStatus
);

module.exports = router;
