
const Property = require("../models/Property");
const House_Inquiry = require("../models/Inquiry");
const House_Report = require("../models/Report");
const cloudinary = require("../services/cloudinaryService");

const deleteCloudinaryImages = async (images = []) => {
  const publicIds = images
    .map((image) => image?.publicId)
    .filter((id) => typeof id === "string" && id.trim().length > 0);

  if (publicIds.length === 0) {
    return;
  }

  await Promise.allSettled(
    publicIds.map((publicId) => cloudinary.uploader.destroy(publicId))
  );
};

const normalizeBoolean = (value, fallback = false) => {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    if (["true", "1", "yes"].includes(normalized)) return true;
    if (["false", "0", "no"].includes(normalized)) return false;
  }
  return fallback;
};

const uploadPropertyImage = (file) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "houserent/properties",
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }

        resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );

    stream.end(file.buffer);
  });

const validateCoordinates = (source = {}) => {
  const latitudeValue =
    source.latitude !== undefined
      ? source.latitude
      : source.location?.latitude;
  const longitudeValue =
    source.longitude !== undefined
      ? source.longitude
      : source.location?.longitude;

  const latitude =
    latitudeValue !== undefined && latitudeValue !== ""
      ? Number(latitudeValue)
      : null;
  const longitude =
    longitudeValue !== undefined && longitudeValue !== ""
      ? Number(longitudeValue)
      : null;

  if (latitude !== null && !Number.isFinite(latitude)) {
    return { error: "Invalid latitude" };
  }

  if (longitude !== null && !Number.isFinite(longitude)) {
    return { error: "Invalid longitude" };
  }

  if ((latitude === null) !== (longitude === null)) {
    return {
      error: "Both latitude and longitude are required together",
    };
  }

  if (
    latitude !== null &&
    (latitude < -90 || latitude > 90)
  ) {
    return { error: "Latitude must be between -90 and 90" };
  }

  if (
    longitude !== null &&
    (longitude < -180 || longitude > 180)
  ) {
    return { error: "Longitude must be between -180 and 180" };
  }

  return { latitude, longitude };
};

const normalizeFurnishing = (furnishing) =>
  furnishing === "Fully-Furnished" ? "Furnished" : furnishing;

const normalizeElectricity = (value) => {
  if (value === undefined || value === null || value === "") {
    return undefined;
  }

  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();

    if (["available", "true", "1", "yes"].includes(normalized)) {
      return true;
    }

    if (
      ["not available", "false", "0", "no"].includes(normalized)
    ) {
      return false;
    }
  }

  return null;
};

const createProperty = async (req, res) => {
  try {
    let address = req.body.address;
    let location = req.body.location;

    try {
      if (typeof address === "string") {
        address = JSON.parse(address);
      }

      if (typeof location === "string") {
        location = JSON.parse(location);
      }
    } catch {
      return res.status(400).json({
        message: "Invalid address or location data",
      });
    }

    let {
      title,
      description,
      propertyType,
      bedrooms,
      bathrooms,
      halls,
      kitchens,
      balconies,
      furnishing,
      floorNumber,
      totalFloors,
      parking,
      waterSupply,
      electricity,
      monthlyRent,
      securityDeposit,
      maintenanceCharge,
      isNegotiable,
      tenantPreference,
      availableFrom,
      availabilityStatus,
      ownerAlternatePhone,
    } = req.body;

    furnishing = normalizeFurnishing(furnishing);
    electricity = normalizeElectricity(electricity);
    isNegotiable = normalizeBoolean(isNegotiable, false);

    if (electricity === null) {
      return res.status(400).json({
        message: "Invalid electricity availability",
      });
    }

    const contactPhone = String(
      req.user.phone || req.body.ownerPhone || ""
    ).trim();

    if (!contactPhone) {
      return res.status(400).json({
        message:
          "Please add a contact phone number in your profile before listing a property",
      });
    }

    // Check required fields
    if (
      !title ||
      !description ||
      !propertyType ||
      bedrooms === undefined ||
      bathrooms === undefined ||
      monthlyRent === undefined ||
      !availableFrom ||
      !address?.city ||
      !address?.state ||
      !address?.pinCode
    ) {
      return res.status(400).json({
        message: "Please provide all required property details",
      });
    }

    // Convert FormData strings and validate the coordinate pair.
    const coordinates = validateCoordinates({
      latitude: req.body.latitude,
      longitude: req.body.longitude,
      location,
    });

    if (coordinates.error) {
      return res.status(400).json({
        message: coordinates.error,
      });
    }

    if (
      coordinates.latitude === null ||
      coordinates.longitude === null
    ) {
      return res.status(400).json({
        message:
          "Both latitude and longitude are required together",
      });
    }

    const { latitude, longitude } = coordinates;

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        message: "Please upload at least one property image",
      });
    }

    const uploadedImages = await Promise.all(
      req.files.map((file) => uploadPropertyImage(file))
    );

    const coverImageIndex = Number(req.body.coverImageIndex);
    const safeCoverImageIndex =
      Number.isInteger(coverImageIndex) &&
      coverImageIndex >= 0 &&
      coverImageIndex < uploadedImages.length
        ? coverImageIndex
        : 0;

    const images = uploadedImages.map((image, index) => ({
      ...image,
      isCover: index === safeCoverImageIndex,
    }));

    // Create property
    const property = await Property.create({
      owner: req.user._id,

      // Owner information comes from the logged-in account
      ownerName: req.user.fullName,
      ownerPhone: contactPhone,
      ownerEmail: req.user.email,
      ownerAlternatePhone,

      title,
      description,
      propertyType,
      bedrooms,
      bathrooms,
      halls,
      kitchens,
      balconies,
      furnishing,
      floorNumber,
      totalFloors,
      parking,
      waterSupply,
      electricity,
      monthlyRent,
      securityDeposit,
      maintenanceCharge,
      isNegotiable,
      tenantPreference,
      availableFrom,
      availabilityStatus,

      address: {
        houseNumber: address.houseNumber,
        street: address.street,
        area: address.area,
        landmark: address.landmark,
        villageOrTown: address.villageOrTown,
        city: address.city,
        district: address.district,
        state: address.state,
        pinCode: address.pinCode,
        country: address.country || "India",
      },

      location: {
        latitude,
        longitude,
      },

      images,

      // Every new listing must be reviewed by admin
      approvalStatus: "Pending",
    });

    return res.status(201).json({
      message: "Property submitted successfully. Waiting for admin approval.",
      property,
    });

  } catch (error) {
    console.error("Create Property Error:", error.message);

    if (
      error.name === "ValidationError" ||
      error.name === "CastError"
    ) {
      return res.status(400).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Server error while creating property",
    });
  }
};


const escapeRegex = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getAllProperties = async (req, res) => {
  try {
    const {
      city,
      area,
      state,
      pinCode,
      location,
      q,
      minRent,
      maxRent,
      bedrooms,
      bathrooms,
      propertyType,
      furnishing,
      parking,
      tenantPreference,
      availability,
      north,
      south,
      east,
      west,
      page,
      limit,
      sort,
    } = req.query;

    if (
      minRent !== undefined &&
      minRent !== "" &&
      maxRent !== undefined &&
      maxRent !== "" &&
      Number.isFinite(Number(minRent)) &&
      Number.isFinite(Number(maxRent)) &&
      Number(minRent) > Number(maxRent)
    ) {
      return res.status(400).json({
        message: "Minimum rent cannot be greater than maximum rent",
      });
    }

    const filter = {
      approvalStatus: "Approved",
    };

    if (availability && availability !== "Any") {
      filter.availabilityStatus = availability;
    } else if (!availability) {
      filter.availabilityStatus = "Available";
    }

    if (propertyType) filter.propertyType = propertyType;
    if (furnishing) filter.furnishing = furnishing;
    if (parking) filter.parking = parking;
    if (tenantPreference && tenantPreference !== "Any") {
      filter.tenantPreference = tenantPreference;
    }
    if (pinCode) filter["address.pinCode"] = String(pinCode).trim();

    if (state) {
      filter["address.state"] = new RegExp(
        escapeRegex(state.trim()),
        "i"
      );
    }

    if (area) {
      filter["address.area"] = new RegExp(escapeRegex(area.trim()), "i");
    }

    const and = [];
    const locationText = String(city || location || "").trim();
    const keyword = String(q || "").trim();

    if (locationText) {
      const locationPattern = new RegExp(escapeRegex(locationText), "i");
      and.push({
        $or: [
          { "address.city": locationPattern },
          { "address.area": locationPattern },
          { "address.villageOrTown": locationPattern },
          { "address.district": locationPattern },
          { "address.state": locationPattern },
          { "address.pinCode": locationPattern },
          { title: locationPattern },
        ],
      });
    }

    if (keyword) {
      const keywordPattern = new RegExp(escapeRegex(keyword), "i");
      and.push({
        $or: [
          { title: keywordPattern },
          { description: keywordPattern },
          { "address.city": keywordPattern },
          { "address.area": keywordPattern },
        ],
      });
    }

    if (and.length) {
      filter.$and = and;
    }

    if (bedrooms && Number.isFinite(Number(bedrooms))) {
      filter.bedrooms = { $gte: Number(bedrooms) };
    }

    if (bathrooms && Number.isFinite(Number(bathrooms))) {
      filter.bathrooms = { $gte: Number(bathrooms) };
    }

    if (minRent || maxRent) {
      filter.monthlyRent = {};

      if (minRent && Number.isFinite(Number(minRent))) {
        filter.monthlyRent.$gte = Number(minRent);
      }

      if (maxRent && Number.isFinite(Number(maxRent))) {
        filter.monthlyRent.$lte = Number(maxRent);
      }
    }

    if (
      north !== undefined &&
      south !== undefined &&
      east !== undefined &&
      west !== undefined &&
      [north, south, east, west].every(
        (v) => v !== "" && Number.isFinite(Number(v))
      )
    ) {
      filter["location.latitude"] = {
        $gte: Number(south),
        $lte: Number(north),
      };
      filter["location.longitude"] = {
        $gte: Number(west),
        $lte: Number(east),
      };
    }

    const sortOptions = {
      lowest: { monthlyRent: 1 },
      highest: { monthlyRent: -1 },
      views: { views: -1 },
      latest: { createdAt: -1 },
    };

    const sortQuery = sortOptions[sort] || sortOptions.latest;
    const usePagination = page !== undefined || limit !== undefined;
    const parsedPage = Math.max(1, Number(page) || 1);
    const parsedLimit = Math.min(50, Math.max(1, Number(limit) || 12));

    let properties;
    let totalProperties;

    if (usePagination) {
      totalProperties = await Property.countDocuments(filter);
      properties = await Property.find(filter)
        .populate("owner", "fullName email phone profilePhoto")
        .sort(sortQuery)
        .skip((parsedPage - 1) * parsedLimit)
        .limit(parsedLimit);
    } else {
      properties = await Property.find(filter)
        .populate("owner", "fullName email phone profilePhoto")
        .sort(sortQuery);
      totalProperties = properties.length;
    }

    res.status(200).json({
      message: "Properties retrieved successfully",
      totalProperties,
      page: usePagination ? parsedPage : 1,
      totalPages: usePagination
        ? Math.max(1, Math.ceil(totalProperties / parsedLimit))
        : 1,
      properties,
    });
  } catch (error) {
    console.error("Get Properties Error:", error.message);

    res.status(500).json({
      message: "Server error while retrieving properties",
    });
  }
};


const getPropertyById = async (req, res) => {
  try {
    const { id } = req.params;

    // Find property using MongoDB ID
    const property = await Property.findById(id)
      .populate("owner", "fullName email phone profilePhoto");

    if (!property) {
      return res.status(404).json({
        message: "Property not found",
      });
    }

    // Public users can only view approved properties
    if (property.approvalStatus !== "Approved") {
      return res.status(404).json({
        message: "Property not found",
      });
    }

    // Increase property views
    property.views += 1;
    await property.save();

    res.status(200).json({
      message: "Property details retrieved successfully",
      property,
    });

  } catch (error) {
    console.error("Get Property Error:", error.message);

    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid property ID",
      });
    }

    res.status(500).json({
      message: "Server error while retrieving property",
    });
  }
};

const getOwnerPropertyById = async (req, res) => {
  try {
    const property = await Property.findOne({
      _id: req.params.id,
      owner: req.user._id,
    }).populate("owner", "fullName email phone profilePhoto");

    if (!property) {
      return res.status(404).json({
        message: "Property not found",
      });
    }

    return res.status(200).json({ property });
  } catch (error) {
    console.error("Get Owner Property Error:", error.message);

    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid property ID",
      });
    }

    return res.status(500).json({
      message: "Server error while retrieving property",
    });
  }
};

const deleteProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({
        message: "Property not found",
      });
    }

    if (property.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "You are not authorized to delete this property",
      });
    }

    await deleteCloudinaryImages(property.images);
    await Promise.all([
      House_Inquiry.deleteMany({ property: property._id }),
      House_Report.deleteMany({ property: property._id }),
      property.deleteOne(),
    ]);

    return res.status(200).json({
      message: "Property deleted successfully",
    });
  } catch (error) {
    console.error("Delete Property Error:", error.message);

    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid property ID",
      });
    }

    return res.status(500).json({
      message: "Server error while deleting property",
    });
  }
};


const updateProperty = async (req, res) => {
  try {
    const { id } = req.params;

    const property = await Property.findById(id);

    if (!property) {
      return res.status(404).json({
        message: "Property not found",
      });
    }

    // Check whether the logged-in user owns this property
    if (property.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "You are not authorized to update this property",
      });
    }

    let {
      title,
      description,
      propertyType,
      bedrooms,
      bathrooms,
      halls,
      kitchens,
      balconies,
      furnishing,
      floorNumber,
      totalFloors,
      parking,
      waterSupply,
      electricity,
      monthlyRent,
      securityDeposit,
      maintenanceCharge,
      isNegotiable,
      tenantPreference,
      availableFrom,
      availabilityStatus,
      address,
      location,
      ownerAlternatePhone,
    } = req.body;

    furnishing = normalizeFurnishing(furnishing);

    if (isNegotiable !== undefined) {
      isNegotiable = normalizeBoolean(isNegotiable, property.isNegotiable);
    }

    if (electricity !== undefined) {
      electricity = normalizeElectricity(electricity);

      if (electricity === null) {
        return res.status(400).json({
          message: "Invalid electricity availability",
        });
      }
    }

    try {
      if (typeof address === "string") {
        address = JSON.parse(address);
      }

      if (typeof location === "string") {
        location = JSON.parse(location);
      }
    } catch {
      return res.status(400).json({
        message: "Invalid address or location data",
      });
    }

    // Update only the fields provided by the owner
    const allowedFields = {
      title,
      description,
      propertyType,
      bedrooms,
      bathrooms,
      halls,
      kitchens,
      balconies,
      furnishing,
      floorNumber,
      totalFloors,
      parking,
      waterSupply,
      electricity,
      monthlyRent,
      securityDeposit,
      maintenanceCharge,
      isNegotiable,
      tenantPreference,
      availableFrom,
      availabilityStatus,
      ownerAlternatePhone,
    };

    Object.entries(allowedFields).forEach(([key, value]) => {
      if (value !== undefined) {
        property[key] = value;
      }
    });

    // Update address fields individually
    if (address) {
      const addressFields = [
        "houseNumber",
        "street",
        "area",
        "landmark",
        "villageOrTown",
        "city",
        "district",
        "state",
        "pinCode",
        "country",
      ];

      addressFields.forEach((field) => {
        if (address[field] !== undefined) {
          property.address[field] = address[field];
        }
      });
    }

    // Update location from JSON or direct FormData fields.
    if (
      location ||
      req.body.latitude !== undefined ||
      req.body.longitude !== undefined
    ) {
      const coordinates = validateCoordinates({
        latitude: req.body.latitude,
        longitude: req.body.longitude,
        location,
      });

      if (coordinates.error) {
        return res.status(400).json({
          message: coordinates.error,
        });
      }

      if (
        coordinates.latitude === null ||
        coordinates.longitude === null
      ) {
        return res.status(400).json({
          message:
            "Both latitude and longitude are required together",
        });
      }

      property.location.latitude = coordinates.latitude;
      property.location.longitude = coordinates.longitude;
    }

    let existingImageUrls = req.body.existingImageUrls;
    if (typeof existingImageUrls === "string") {
      try {
        existingImageUrls = JSON.parse(existingImageUrls);
      } catch {
        return res.status(400).json({
          message: "Invalid existing images data",
        });
      }
    }

    let removedImages = [];

    if (
      existingImageUrls !== undefined ||
      (req.files && req.files.length > 0)
    ) {
      if (
        existingImageUrls !== undefined &&
        (!Array.isArray(existingImageUrls) ||
          existingImageUrls.some((url) => typeof url !== "string"))
      ) {
        return res.status(400).json({
          message: "Invalid existing images data",
        });
      }

      const retainedImages = existingImageUrls
        ? property.images.filter((image) =>
            existingImageUrls.includes(image.url)
          )
        : property.images;
      removedImages = existingImageUrls
        ? property.images.filter(
            (image) => !existingImageUrls.includes(image.url)
          )
        : [];
      const newImages = await Promise.all(
        (req.files || []).map((file) => uploadPropertyImage(file))
      );
      const combinedImages = [...retainedImages, ...newImages];

      if (combinedImages.length === 0) {
        return res.status(400).json({
          message: "A property must have at least one image",
        });
      }

      if (combinedImages.length > 10) {
        return res.status(400).json({
          message: "A property can have a maximum of 10 images",
        });
      }

      const requestedCoverIndex = Number(req.body.coverImageIndex);
      const coverIndex =
        Number.isInteger(requestedCoverIndex) &&
        requestedCoverIndex >= 0 &&
        requestedCoverIndex < combinedImages.length
          ? requestedCoverIndex
          : 0;

      property.images = combinedImages.map((image, index) => {
        const imageData =
          typeof image.toObject === "function"
            ? image.toObject()
            : image;

        return {
          ...imageData,
          isCover: index === coverIndex,
        };
      });
    }

    // Require admin approval again after editing
    property.approvalStatus = "Pending";
    property.rejectionReason = "";

    const updatedProperty = await property.save();
    await deleteCloudinaryImages(removedImages);

    res.status(200).json({
      message: "Property updated successfully. Waiting for admin approval.",
      property: updatedProperty,
    });

  } catch (error) {
    console.error("Update Property Error:", error.message);

    if (
      error.name === "ValidationError" ||
      error.name === "CastError"
    ) {
      return res.status(400).json({
        message: error.message,
      });
    }

    res.status(500).json({
      message: "Server error while updating property",
    });
  }
};


const getMyProperties = async (req, res) => {
  try {
    // Find all properties belonging to the logged-in owner
    const properties = await Property.find({
      owner: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Your properties retrieved successfully",
      totalProperties: properties.length,
      properties,
    });

  } catch (error) {
    console.error("Get My Properties Error:", error.message);

    return res.status(500).json({
      message: "Server error while retrieving your properties",
    });
  }
};


const updatePropertyStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { availabilityStatus } = req.body;

    // Validate the requested status
    const allowedStatuses = ["Available", "Rented", "Reserved"];

    if (!allowedStatuses.includes(availabilityStatus)) {
      return res.status(400).json({
        message: "Invalid status. Use Available, Rented, or Reserved",
      });
    }

    // Find the property
    const property = await Property.findById(id);

    if (!property) {
      return res.status(404).json({
        message: "Property not found",
      });
    }

    // Check ownership
    if (property.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "You are not authorized to update this property",
      });
    }

    // Update only availability status
    property.availabilityStatus = availabilityStatus;

    const updatedProperty = await property.save();

    return res.status(200).json({
      message: "Property availability status updated successfully",
      property: updatedProperty,
    });

  } catch (error) {
    console.error("Update Property Status Error:", error.message);

    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid property ID",
      });
    }

    return res.status(500).json({
      message: "Server error while updating property status",
    });
  }
};


const adminGetAllProperties = async (req, res) => {
  try {
    // Retrieve every property from the database
    const properties = await Property.find()
      .populate("owner", "fullName email phone")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "All properties retrieved successfully",
      totalProperties: properties.length,
      properties,
    });

  } catch (error) {
    console.error("Admin Get Properties Error:", error.message);

    return res.status(500).json({
      message: "Server error while retrieving properties",
    });
  }
};

const adminGetPropertyById = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id)
      .populate("owner", "fullName email phone");

    if (!property) {
      return res.status(404).json({
        message: "Property not found",
      });
    }

    return res.status(200).json({ property });
  } catch (error) {
    console.error("Admin Get Property Error:", error.message);

    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid property ID",
      });
    }

    return res.status(500).json({
      message: "Server error while retrieving property",
    });
  }
};

const approveProperty = async (req, res) => {
  try {
    const { id } = req.params;

    // Find the property
    const property = await Property.findById(id);

    if (!property) {
      return res.status(404).json({
        message: "Property not found",
      });
    }

    // Approve the property
    property.approvalStatus = "Approved";

    // Clear previous rejection reason
    property.rejectionReason = "";

    await property.save();

    return res.status(200).json({
      message: "Property approved successfully",
      property,
    });

  } catch (error) {
    console.error("Approve Property Error:", error.message);

    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid property ID",
      });
    }

    return res.status(500).json({
      message: "Server error while approving property",
    });
  }
};


const rejectProperty = async (req, res) => {
  try {
    const { id } = req.params;
    const { rejectionReason } = req.body;

    // Validate rejection reason
    if (
      typeof rejectionReason !== "string" ||
      !rejectionReason.trim()
    ) {
      return res.status(400).json({
        message: "Please provide a rejection reason",
      });
    }

    // Find property
    const property = await Property.findById(id);

    if (!property) {
      return res.status(404).json({
        message: "Property not found",
      });
    }

    // Reject property
    property.approvalStatus = "Rejected";
    property.rejectionReason = rejectionReason.trim();

    await property.save();

    return res.status(200).json({
      message: "Property rejected successfully",
      property,
    });

  } catch (error) {
    console.error("Reject Property Error:", error.message);

    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid property ID",
      });
    }

    return res.status(500).json({
      message: "Server error while rejecting property",
    });
  }
};


const adminDeleteProperty = async (req, res) => {
  try {
    const { id } = req.params;

    // Find the property
    const property = await Property.findById(id);

    if (!property) {
      return res.status(404).json({
        message: "Property not found",
      });
    }

    // Admin can delete any property
    await deleteCloudinaryImages(property.images);
    await Promise.all([
      House_Inquiry.deleteMany({ property: property._id }),
      House_Report.deleteMany({ property: property._id }),
      Property.findByIdAndDelete(id),
    ]);

    return res.status(200).json({
      message: "Property deleted successfully by admin",
    });

  } catch (error) {
    console.error("Admin Delete Property Error:", error.message);

    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid property ID",
      });
    }

    return res.status(500).json({
      message: "Server error while deleting property",
    });
  }
};


const adminGetPropertiesByStatus = async (req, res) => {
  try {
    const { status } = req.params;

    // Allowed approval statuses
    const allowedStatuses = [
      "Pending",
      "Approved",
      "Rejected",
    ];

    // Validate status
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid approval status. Use Pending, Approved, or Rejected.",
      });
    }

    // Find properties by approval status
    const properties = await Property.find({
      approvalStatus: status,
    })
      .populate("owner", "fullName email phone")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: `${status} properties retrieved successfully`,
      approvalStatus: status,
      totalProperties: properties.length,
      properties,
    });

  } catch (error) {
    console.error("Admin Filter Properties Error:", error.message);

    return res.status(500).json({
      message: "Server error while filtering properties",
    });
  }
};


const searchProperties = async (req, res) => {
  try {
    const { city, state, area, pinCode } = req.query;

    // At least one search field is required
    if (!city && !state && !area && !pinCode) {
      return res.status(400).json({
        message: "Please provide a city, state, area, or PIN code",
      });
    }

    // Escape special regular-expression characters
    const escapeRegex = (value) =>
      value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    // Build search conditions
    const searchConditions = {};

    if (city) {
      searchConditions["address.city"] = {
        $regex: escapeRegex(city.trim()),
        $options: "i",
      };
    }

    if (state) {
      searchConditions["address.state"] = {
        $regex: escapeRegex(state.trim()),
        $options: "i",
      };
    }

    if (area) {
      searchConditions["address.area"] = {
        $regex: escapeRegex(area.trim()),
        $options: "i",
      };
    }

    if (pinCode) {
      searchConditions["address.pinCode"] = pinCode.trim();
    }

    // Only show approved and available properties
    const properties = await Property.find({
      ...searchConditions,
      approvalStatus: "Approved",
      availabilityStatus: "Available",
    })
      .populate("owner", "fullName email phone")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Property search completed successfully",
      totalProperties: properties.length,
      properties,
    });

  } catch (error) {
    console.error("Search Properties Error:", error.message);

    return res.status(500).json({
      message: "Server error while searching properties",
    });
  }
};


const filterProperties = async (req, res) => {
  try {
    const {
      minRent,
      maxRent,
      bedrooms,
      bathrooms,
    } = req.query;

    // Validate numeric filters
    const filters = { minRent, maxRent, bedrooms, bathrooms };

    for (const [key, value] of Object.entries(filters)) {
      if (
        value !== undefined &&
        (value.trim() === "" || !Number.isFinite(Number(value)) || Number(value) < 0)
      ) {
        return res.status(400).json({
          message: `Invalid ${key} value`,
        });
      }
    }

    if (
      minRent !== undefined &&
      maxRent !== undefined &&
      Number(minRent) > Number(maxRent)
    ) {
      return res.status(400).json({
        message: "Minimum rent cannot be greater than maximum rent",
      });
    }

    // Build MongoDB filter
    const filterConditions = {
      approvalStatus: "Approved",
      availabilityStatus: "Available",
    };

    // Rent range
    if (minRent !== undefined || maxRent !== undefined) {
      filterConditions.monthlyRent = {};

      if (minRent !== undefined) {
        filterConditions.monthlyRent.$gte = Number(minRent);
      }

      if (maxRent !== undefined) {
        filterConditions.monthlyRent.$lte = Number(maxRent);
      }
    }

    // Minimum bedroom count
    if (bedrooms !== undefined) {
      filterConditions.bedrooms = {
        $gte: Number(bedrooms),
      };
    }

    // Minimum bathroom count
    if (bathrooms !== undefined) {
      filterConditions.bathrooms = {
        $gte: Number(bathrooms),
      };
    }

    // Retrieve matching properties
    const properties = await Property.find(filterConditions)
      .populate("owner", "fullName email phone")
      .sort({ monthlyRent: 1 });

    return res.status(200).json({
      message: "Properties filtered successfully",
      totalProperties: properties.length,
      appliedFilters: {
        minRent,
        maxRent,
        bedrooms,
        bathrooms,
      },
      properties,
    });

  } catch (error) {
    console.error("Filter Properties Error:", error.message);

    return res.status(500).json({
      message: "Server error while filtering properties",
    });
  }
};


const advancedFilterProperties = async (req, res) => {
  try {
    const {
      propertyType,
      furnishing,
      parking,
    } = req.query;

    // Validate property type
    const allowedTypes = [
      "Apartment",
      "Independent House",
      "Villa",
      "Studio",
      "Studio Apartment",
      "PG",
      "Commercial",
      "Other",
    ];

    if (
      propertyType &&
      !allowedTypes.includes(propertyType)
    ) {
      return res.status(400).json({
        message: "Invalid property type",
      });
    }

    // Validate furnishing
    const allowedFurnishing = [
      "Furnished",
      "Semi-Furnished",
      "Unfurnished",
    ];

    if (
      furnishing &&
      !allowedFurnishing.includes(furnishing)
    ) {
      return res.status(400).json({
        message: "Invalid furnishing type",
      });
    }

    // Validate parking
    const allowedParking = [
      "No",
      "Bike",
      "Car",
      "Both",
      "Available",
      "Not Available",
    ];

    if (
      parking &&
      !allowedParking.includes(parking)
    ) {
      return res.status(400).json({
        message: "Invalid parking value",
      });
    }

    // Build filter conditions
    const filterConditions = {
      approvalStatus: "Approved",
      availabilityStatus: "Available",
    };

    if (propertyType) {
      filterConditions.propertyType = propertyType;
    }

    if (furnishing) {
      filterConditions.furnishing = furnishing;
    }

    if (parking) {
      filterConditions.parking = parking;
    }

    // Retrieve matching properties
    const properties = await Property.find(filterConditions)
      .populate("owner", "fullName email phone")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Advanced property filtering completed successfully",
      totalProperties: properties.length,
      appliedFilters: {
        propertyType,
        furnishing,
        parking,
      },
      properties,
    });

  } catch (error) {
    console.error("Advanced Filter Error:", error.message);

    return res.status(500).json({
      message: "Server error while filtering properties",
    });
  }
};




module.exports = {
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
};
