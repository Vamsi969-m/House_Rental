const mongoose = require("mongoose");
const House_Inquiry = require("../models/Inquiry");
const Property = require("../models/Property");

const createInquiry = async (req, res) => {
  try {
    const { propertyId, message, phone = "" } = req.body || {};

    if (!propertyId || !message || !String(message).trim()) {
      return res.status(400).json({
        message: "Property and message are required",
      });
    }

    if (!mongoose.isValidObjectId(propertyId)) {
      return res.status(400).json({
        message: "Invalid property ID",
      });
    }

    if (String(message).trim().length > 1000) {
      return res.status(400).json({
        message: "Message must be 1000 characters or fewer",
      });
    }

    const property = await Property.findById(propertyId);

    if (!property || property.approvalStatus !== "Approved") {
      return res.status(404).json({ message: "Property not found" });
    }

    if (property.owner.toString() === req.user._id.toString()) {
      return res.status(400).json({
        message: "You cannot inquire about your own property",
      });
    }

    const inquiry = await House_Inquiry.create({
      property: property._id,
      tenant: req.user._id,
      owner: property.owner,
      message: String(message).trim(),
      phone: String(phone || req.user.phone || "").trim(),
    });

    return res.status(201).json({
      message: "Inquiry sent to the owner",
      inquiryId: inquiry._id,
    });
  } catch (error) {
    console.error("Create Inquiry Error:", error.message);
    return res.status(500).json({
      message: "Unable to send inquiry",
    });
  }
};

const getReceivedInquiries = async (req, res) => {
  try {
    const inquiries = await House_Inquiry.find({ owner: req.user._id })
      .populate("property", "title address monthlyRent images availabilityStatus")
      .populate("tenant", "fullName email phone")
      .sort({ createdAt: -1 });

    return res.status(200).json({ inquiries });
  } catch (error) {
    console.error("Received Inquiries Error:", error.message);
    return res.status(500).json({
      message: "Unable to load inquiries",
    });
  }
};

const getSentInquiries = async (req, res) => {
  try {
    const inquiries = await House_Inquiry.find({ tenant: req.user._id })
      .populate("property", "title address monthlyRent images availabilityStatus")
      .populate("owner", "fullName email phone")
      .sort({ createdAt: -1 });

    return res.status(200).json({ inquiries });
  } catch (error) {
    console.error("Sent Inquiries Error:", error.message);
    return res.status(500).json({
      message: "Unable to load inquiries",
    });
  }
};

const updateInquiryStatus = async (req, res) => {
  try {
    const { status } = req.body || {};
    const allowed = ["New", "Read", "Closed"];

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid inquiry ID" });
    }

    if (!allowed.includes(status)) {
      return res.status(400).json({ message: "Invalid inquiry status" });
    }

    const inquiry = await House_Inquiry.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!inquiry) {
      return res.status(404).json({ message: "Inquiry not found" });
    }

    inquiry.status = status;
    await inquiry.save();

    return res.status(200).json({
      message: "Inquiry updated",
      inquiry,
    });
  } catch (error) {
    console.error("Update Inquiry Error:", error.message);
    return res.status(500).json({
      message: "Unable to update inquiry",
    });
  }
};

module.exports = {
  createInquiry,
  getReceivedInquiries,
  getSentInquiries,
  updateInquiryStatus,
};
