const Property = require("../models/Property");
const Report = require("../models/Report");

const createReport = async (req, res) => {
  try {
    const { propertyId, reason, description = "" } = req.body || {};

    if (!propertyId || !reason) {
      return res.status(400).json({
        message: "Property and report reason are required",
      });
    }

    if (typeof description !== "string" || description.length > 1000) {
      return res.status(400).json({
        message: "Report details must be 1000 characters or fewer",
      });
    }

    const property = await Property.findById(propertyId);

    if (!property) {
      return res.status(404).json({ message: "Property not found" });
    }

    const report = await Report.create({
      property: property._id,
      reporter: req.user._id,
      reason,
      description,
    });

    property.isReported = true;
    await property.save();

    return res.status(201).json({
      message: "Report submitted successfully",
      reportId: report._id,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: "Invalid report details",
      });
    }

    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid property ID",
      });
    }

    console.error("Create Report Error:", error.message);
    return res.status(500).json({
      message: "Unable to submit report",
    });
  }
};

const getReports = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {};

    if (status && status !== "all") {
      filter.status = status;
    }

    const reports = await Report.find(filter)
      .populate("property", "title address monthlyRent approvalStatus")
      .populate("reporter", "fullName email phone")
      .sort({ createdAt: -1 });

    return res.status(200).json({ reports });
  } catch (error) {
    console.error("Get Reports Error:", error.message);
    return res.status(500).json({
      message: "Unable to load reports",
    });
  }
};

const updateReportStatus = async (req, res) => {
  try {
    const { status } = req.body || {};
    const allowed = ["Pending", "Reviewed", "Resolved"];

    if (!allowed.includes(status)) {
      return res.status(400).json({ message: "Invalid report status" });
    }

    const report = await Report.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!report) {
      return res.status(404).json({ message: "Report not found" });
    }

    return res.status(200).json({
      message: "Report updated",
      report,
    });
  } catch (error) {
    console.error("Update Report Error:", error.message);
    return res.status(500).json({
      message: "Unable to update report",
    });
  }
};

module.exports = { createReport, getReports, updateReportStatus };
