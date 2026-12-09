const mongoose = require("mongoose");
const Property = require("../models/Property");
const House_Rental_User = require("../models/User");

const getFavoriteProperties = async (req, res) => {
  try {
    const user = await House_Rental_User.findById(req.user._id).populate({
      path: "favorites",
      match: {
        approvalStatus: "Approved",
        availabilityStatus: "Available",
      },
      populate: {
        path: "owner",
        select: "fullName",
      },
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({
      properties: user.favorites.filter(Boolean),
    });
  } catch (error) {
    console.error("Get Favorites Error:", error.message);
    return res.status(500).json({
      message: "Unable to load favorite properties",
    });
  }
};

const addFavoriteProperty = async (req, res) => {
  try {
    const { propertyId } = req.params;

    if (!mongoose.isValidObjectId(propertyId)) {
      return res.status(400).json({ message: "Invalid property ID" });
    }

    const property = await Property.findOne({
      _id: propertyId,
      approvalStatus: "Approved",
      availabilityStatus: "Available",
    });

    if (!property) {
      return res.status(404).json({
        message: "Available property not found",
      });
    }

    await House_Rental_User.findByIdAndUpdate(req.user._id, {
      $addToSet: { favorites: property._id },
    });

    return res.status(200).json({
      message: "Property added to favorites",
    });
  } catch (error) {
    console.error("Add Favorite Error:", error.message);
    return res.status(500).json({
      message: "Unable to update favorites",
    });
  }
};

const removeFavoriteProperty = async (req, res) => {
  try {
    const { propertyId } = req.params;

    if (!mongoose.isValidObjectId(propertyId)) {
      return res.status(400).json({ message: "Invalid property ID" });
    }

    await House_Rental_User.findByIdAndUpdate(req.user._id, {
      $pull: { favorites: propertyId },
    });

    return res.status(200).json({
      message: "Property removed from favorites",
    });
  } catch (error) {
    console.error("Remove Favorite Error:", error.message);
    return res.status(500).json({
      message: "Unable to update favorites",
    });
  }
};

const getUsers = async (req, res) => {
  try {
    const users = await House_Rental_User.find()
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({ users });
  } catch (error) {
    console.error("Get Users Error:", error.message);
    return res.status(500).json({
      message: "Unable to load users",
    });
  }
};

const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body || {};
    const allowedRoles = ["user", "owner", "admin"];

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({
        message: "You cannot change your own role",
      });
    }

    const user = await House_Rental_User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.role = role;
    await user.save();

    return res.status(200).json({
      message: "User role updated",
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("Update User Role Error:", error.message);
    return res.status(500).json({
      message: "Unable to update user role",
    });
  }
};

module.exports = {
  getFavoriteProperties,
  addFavoriteProperty,
  removeFavoriteProperty,
  getUsers,
  updateUserRole,
};
