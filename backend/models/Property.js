
const mongoose = require("mongoose");

const propertySchema = new mongoose.Schema(
  {
    // Owner Information
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    ownerName: {
      type: String,
      required: true,
      trim: true,
    },

    ownerPhone: {
      type: String,
      required: true,
    },

    ownerAlternatePhone: {
      type: String,
      default: "",
    },

    ownerEmail: {
      type: String,
      required: true,
      lowercase: true,
    },

    // Property Basic Information
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
    },

    propertyType: {
      type: String,
      enum: [
        "Apartment",
        "Independent House",
        "Villa",
        "Studio",
        "Studio Apartment",
        "PG",
        "Commercial",
        "Other",
      ],
      required: true,
    },

    bedrooms: {
      type: Number,
      required: true,
      min: 0,
    },

    bathrooms: {
      type: Number,
      required: true,
      min: 0,
    },

    halls: {
      type: Number,
      default: 0,
    },

    kitchens: {
      type: Number,
      default: 1,
    },

    balconies: {
      type: Number,
      default: 0,
    },

    // Property Features
    furnishing: {
      type: String,
      enum: ["Furnished", "Semi-Furnished", "Unfurnished"],
      default: "Unfurnished",
    },

    floorNumber: {
      type: Number,
      default: 0,
    },

    totalFloors: {
      type: Number,
      default: 1,
    },

    parking: {
      type: String,
      enum: [
        "No",
        "Bike",
        "Car",
        "Both",
        "Available",
        "Not Available",
      ],
      default: "No",
    },

    waterSupply: {
      type: String,
      default: "",
    },

    electricity: {
      type: Boolean,
      default: true,
    },

    // Rental Information
    monthlyRent: {
      type: Number,
      required: true,
      min: 0,
    },

    securityDeposit: {
      type: Number,
      default: 0,
    },

    maintenanceCharge: {
      type: Number,
      default: 0,
    },

    isNegotiable: {
      type: Boolean,
      default: false,
    },

    tenantPreference: {
      type: String,
      default: "Any",
    },

    availableFrom: {
      type: Date,
      required: true,
    },

    availabilityStatus: {
      type: String,
      enum: ["Available", "Rented", "Reserved"],
      default: "Available",
    },

    // Property Address
    address: {
      houseNumber: String,
      street: String,
      area: String,
      landmark: String,
      villageOrTown: String,
      city: {
        type: String,
        required: true,
      },
      district: String,
      state: {
        type: String,
        required: true,
      },
      pinCode: {
        type: String,
        required: true,
      },
      country: {
        type: String,
        default: "India",
      },
    },

    // OpenStreetMap Location
    location: {
      latitude: {
        type: Number,
        required: true,
      },
      longitude: {
        type: Number,
        required: true,
      },
    },

    // Property Images
    images: [
      {
        url: {
          type: String,
          required: true,
        },
        publicId: {
          type: String,
          default: "",
        },
        isCover: {
          type: Boolean,
          default: false,
        },
      },
    ],

    // Admin Approval
    approvalStatus: {
      type: String,
      enum: ["Pending", "Approved", "Rejected"],
      default: "Pending",
    },

    rejectionReason: {
      type: String,
      default: "",
    },

    // Additional Information
    views: {
      type: Number,
      default: 0,
    },

    isReported: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const Property = mongoose.model("Property", propertySchema);

module.exports = Property;
