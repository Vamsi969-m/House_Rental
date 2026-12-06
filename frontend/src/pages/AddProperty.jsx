import LocationPicker from "../components/map/LocationPicker";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

import {
  Building2,
  Home,
  IndianRupee,
  MapPin,
  ImagePlus,
  Trash2,
  Send,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

function AddProperty() {
  const navigate = useNavigate();
  const { token } = useAuth();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [images, setImages] = useState([]);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    propertyType: "Apartment",

    bedrooms: "1",
    bathrooms: "1",
    halls: "1",
    kitchens: "1",
    balconies: "0",

    furnishing: "Unfurnished",
    floorNumber: "",
    totalFloors: "",

    parking: "No",
    waterSupply: "Available",
    electricity: "Available",

    monthlyRent: "",
    securityDeposit: "",
    maintenanceCharge: "0",
    isNegotiable: false,
    tenantPreference: "Any",

    availableFrom: "",
    availabilityStatus: "Available",

    ownerAlternatePhone: "",

    houseNumber: "",
    street: "",
    area: "",
    landmark: "",
    villageTown: "",
    city: "",
    district: "",
    state: "",
    pinCode: "",
    country: "India",

    latitude: "",
    longitude: "",
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

    const handleLocationChange = (lat, lng, address) => {
    setFormData((previous) => ({
      ...previous,
      latitude: lat,
      longitude: lng,
      ...(address
        ? {
            houseNumber: address.houseNumber || previous.houseNumber,
            street: address.street || previous.street,
            area: address.area || previous.area,
            villageTown: address.villageTown || previous.villageTown,
            city: address.city || previous.city,
            district: address.district || previous.district,
            state: address.state || previous.state,
            pinCode: address.pinCode || previous.pinCode,
            country: address.country || previous.country,
          }
        : {}),
    }));
  };

  
const handleImageChange = (e) => {
  const selectedFiles = Array.from(e.target.files || []);

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
  ];

  const remainingSlots = 10 - images.length;

  const validFiles = selectedFiles.filter((file) => {
    return (
      allowedTypes.includes(file.type) &&
      file.size <= 5 * 1024 * 1024
    );
  });

  if (validFiles.length !== selectedFiles.length) {
    setError(
      "Some images were rejected. Use JPG, PNG or WebP images up to 5 MB."
    );
  } else {
    setError("");
  }

  const filesToAdd = validFiles.slice(0, remainingSlots);

  if (validFiles.length > remainingSlots) {
    setError("You can upload a maximum of 10 images.");
  }

  setImages((previous) => [
    ...previous,
    ...filesToAdd.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    })),
  ]);

  e.target.value = "";
};


  
const removeImage = (index) => {
  setImages((previous) => {
    const imageToRemove = previous[index];

    if (imageToRemove?.preview) {
      URL.revokeObjectURL(imageToRemove.preview);
    }

  return previous.filter(
      (_, i) => i !== index
    );
  });
};


  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!token) {
      setError("Please log in again before adding a property.");
      return;
    }

    if (!formData.title.trim()) {
      setError("Enter the property title.");
      return;
    }

    if (!formData.description.trim()) {
      setError("Enter the property description.");
      return;
    }

    if (!formData.monthlyRent || Number(formData.monthlyRent) <= 0) {
      setError("Enter a valid monthly rent.");
      return;
    }

    if (!formData.securityDeposit ||
        Number(formData.securityDeposit) < 0) {
      setError("Enter a valid security deposit.");
      return;
    }

    if (!formData.city || !formData.state || !formData.pinCode) {
      setError("City, state and PIN code are required.");
      return;
    }

    if (!/^\d{6}$/.test(formData.pinCode)) {
      setError("Enter a valid 6-digit Indian PIN code.");
      return;
    }

    if (
      formData.latitude === "" ||
      formData.longitude === ""
    ) {
      setError("Select the property location on the map.");
      return;
    }

    if (!formData.availableFrom) {
      setError("Enter when the property will be available.");
      return;
    }

    if (images.length === 0) {
      setError("Please upload at least one property image.");
      return;
    }

    try {
      setLoading(true);

      const address = {
        houseNumber: formData.houseNumber,
        street: formData.street,
        area: formData.area,
        landmark: formData.landmark,
        villageOrTown: formData.villageTown,
        city: formData.city,
        district: formData.district,
        state: formData.state,
        pinCode: formData.pinCode,
        country: formData.country,
      };

      const propertyData = new FormData();

      propertyData.append("title", formData.title.trim());
      propertyData.append("description", formData.description.trim());
      propertyData.append("propertyType", formData.propertyType);
      propertyData.append("bedrooms", formData.bedrooms);
      propertyData.append("bathrooms", formData.bathrooms);
      propertyData.append("halls", formData.halls);
      propertyData.append("kitchens", formData.kitchens);
      propertyData.append("balconies", formData.balconies);
      propertyData.append("furnishing", formData.furnishing);
      propertyData.append("floorNumber", formData.floorNumber);
      propertyData.append("totalFloors", formData.totalFloors);
      propertyData.append("parking", formData.parking);
      propertyData.append("waterSupply", formData.waterSupply);
      propertyData.append("electricity", formData.electricity);
      propertyData.append("monthlyRent", formData.monthlyRent);
      propertyData.append("securityDeposit", formData.securityDeposit);
      propertyData.append("maintenanceCharge", formData.maintenanceCharge);
      propertyData.append("isNegotiable", String(formData.isNegotiable));
      propertyData.append("tenantPreference", formData.tenantPreference);
      propertyData.append("availableFrom", formData.availableFrom);
      propertyData.append("availabilityStatus", formData.availabilityStatus);
      propertyData.append("address", JSON.stringify(address));
      propertyData.append("latitude", formData.latitude);
      propertyData.append("longitude", formData.longitude);
      propertyData.append(
        "ownerAlternatePhone",
        formData.ownerAlternatePhone.trim()
      );
      propertyData.append("coverImageIndex", "0");

      images.forEach((image) => {
        propertyData.append("images", image.file);
      });

      await api.post("/properties", propertyData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      alert("Property submitted successfully for approval!");

      navigate("/owner/dashboard");

    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err.message ||
          "Unable to submit property."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="add-property-page">

      <div className="container">

        <div className="add-property-header">
          <h1>Add New Property</h1>

          <p>
            Enter your property information to list it on RentNest.
          </p>
        </div>

        <form
          className="property-form"
          onSubmit={handleSubmit}
        >

          {error && (
            <div className="auth-error">
              {error}
            </div>
          )}

          {/* SECTION 1 */}

          <section className="property-form-section">

            <div className="property-form-heading">
              <Building2 size={22} />

              <div>
                <h2>Basic Property Information</h2>
                <p>Provide the basic details of your property.</p>
              </div>

            </div>

            <div className="property-form-grid">

              <div className="form-group full-width">
                <label>Property Title *</label>

                <input
                  className="form-control"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Example: Spacious 2BHK Apartment"
                  required
                />
              </div>

              <div className="form-group full-width">
                <label>Property Description *</label>

                <textarea
                  className="form-control"
                  name="description"
                  rows="5"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe your property..."
                  required
                />
              </div>

              <div className="form-group">
                <label>Property Type *</label>

                <select
                  className="form-control"
                  name="propertyType"
                  value={formData.propertyType}
                  onChange={handleChange}
                >
                  <option>Apartment</option>
                  <option>Independent House</option>
                  <option>Villa</option>
                  <option>PG</option>
                  <option>Studio Apartment</option>
                  <option>Commercial</option>
                </select>
              </div>
              <div className="property-form-heading">
    <MapPin size={22} />

    <div>
      <h2>Property Location</h2>
      <p>
        Pinpoint your property's exact location on the map.
      </p>
    </div>
  </div>

  <LocationPicker
    latitude={formData.latitude}
    longitude={formData.longitude}
    onLocationChange={handleLocationChange}
  />

            </div>

          </section>

          {/* SECTION 2 */}

          <section className="property-form-section">

            <div className="property-form-heading">
              <Home size={22} />

              <div>
                <h2>Property Configuration</h2>
                <p>Specify rooms and property features.</p>
              </div>
            </div>

            <div className="property-form-grid">

              {[
                ["bedrooms", "Bedrooms"],
                ["bathrooms", "Bathrooms"],
                ["halls", "Halls"],
                ["kitchens", "Kitchens"],
                ["balconies", "Balconies"],
              ].map(([name, label]) => (
                <div className="form-group" key={name}>
                  <label>{label}</label>

                  <input
                    className="form-control"
                    type="number"
                    name={name}
                    min="0"
                    value={formData[name]}
                    onChange={handleChange}
                  />
                </div>
              ))}

              <div className="form-group">
                <label>Furnishing</label>

                <select
                  className="form-control"
                  name="furnishing"
                  value={formData.furnishing}
                  onChange={handleChange}
                >
                  <option>Unfurnished</option>
                  <option>Semi-Furnished</option>
                  <option value="Furnished">Fully-Furnished</option>
                </select>
              </div>

              <div className="form-group">
                <label>Floor Number</label>

                <input
                  className="form-control"
                  type="number"
                  name="floorNumber"
                  min="0"
                  value={formData.floorNumber}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Total Floors</label>

                <input
                  className="form-control"
                  type="number"
                  name="totalFloors"
                  min="1"
                  value={formData.totalFloors}
                  onChange={handleChange}
                />
              </div>

            </div>

          </section>

          {/* SECTION 3 */}

          <section className="property-form-section">

            <div className="property-form-heading">
              <IndianRupee size={22} />

              <div>
                <h2>Rental Information</h2>
                <p>Enter rent and availability information.</p>
              </div>
            </div>

            <div className="property-form-grid">

              <div className="form-group">
                <label>Monthly Rent (₹) *</label>

                <input
                  className="form-control"
                  type="number"
                  name="monthlyRent"
                  min="1"
                  value={formData.monthlyRent}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Security Deposit (₹) *</label>

                <input
                  className="form-control"
                  type="number"
                  name="securityDeposit"
                  min="0"
                  value={formData.securityDeposit}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Maintenance Charge (₹)</label>

                <input
                  className="form-control"
                  type="number"
                  name="maintenanceCharge"
                  min="0"
                  value={formData.maintenanceCharge}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Available From</label>

                <input
                  className="form-control"
                  type="date"
                  name="availableFrom"
                  value={formData.availableFrom}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Tenant Preference</label>

                <select
                  className="form-control"
                  name="tenantPreference"
                  value={formData.tenantPreference}
                  onChange={handleChange}
                >
                  <option>Any</option>
                  <option>Family</option>
                  <option>Bachelors</option>
                  <option>Working Professionals</option>
                  <option>Students</option>
                </select>
              </div>

              <div className="form-group">
                <label>Availability Status</label>

                <select
                  className="form-control"
                  name="availabilityStatus"
                  value={formData.availabilityStatus}
                  onChange={handleChange}
                >
                  <option>Available</option>
                  <option>Reserved</option>
                </select>
              </div>

              <div className="form-group full-width checkbox-group">
                <label>
                  <input
                    type="checkbox"
                    name="isNegotiable"
                    checked={formData.isNegotiable}
                    onChange={handleChange}
                  />

                  Rent is negotiable
                </label>
              </div>

            </div>

          </section>

          {/* SECTION 4 */}

          <section className="property-form-section">

            <div className="property-form-heading">
              <Home size={22} />

              <div>
                <h2>Facilities and Amenities</h2>
                <p>Provide information about available facilities.</p>
              </div>
            </div>

            <div className="property-form-grid">

              <div className="form-group">
                <label>Parking</label>

                <select
                  className="form-control"
                  name="parking"
                  value={formData.parking}
                  onChange={handleChange}
                >
                  <option>No</option>
                  <option>Bike</option>
                  <option>Car</option>
                  <option>Both</option>
                </select>
              </div>

              <div className="form-group">
                <label>Water Supply</label>

                <select
                  className="form-control"
                  name="waterSupply"
                  value={formData.waterSupply}
                  onChange={handleChange}
                >
                  <option>Available</option>
                  <option>24 Hours</option>
                  <option>Limited</option>
                  <option>Not Available</option>
                </select>
              </div>

              <div className="form-group">
                <label>Electricity</label>

                <select
                  className="form-control"
                  name="electricity"
                  value={formData.electricity}
                  onChange={handleChange}
                >
                  <option>Available</option>
                  <option>Not Available</option>
                </select>
              </div>

            </div>

          </section>

          {/* SECTION 5 */}

          <section className="property-form-section">

            <div className="property-form-heading">
              <MapPin size={22} />

              <div>
                <h2>Property Address</h2>
                <p>Enter the complete property location.</p>
              </div>
            </div>

            <div className="property-form-grid">

              {[
                ["houseNumber", "House / Flat Number"],
                ["street", "Street"],
                ["area", "Area / Locality"],
                ["landmark", "Nearby Landmark"],
                ["villageTown", "Village / Town"],
                ["city", "City"],
                ["district", "District"],
                ["state", "State"],
                ["pinCode", "PIN Code"],
                ["country", "Country"],
              ].map(([name, label]) => (
                <div className="form-group" key={name}>
                  <label>{label}</label>

                  <input
                    className="form-control"
                    name={name}
                    value={formData[name]}
                    onChange={handleChange}
                    required={[
                      "city",
                      "state",
                      "pinCode",
                      "country",
                    ].includes(name)}
                    maxLength={name === "pinCode" ? 6 : undefined}
                  />
                </div>
              ))}

              <div className="form-group">
                <label>Alternate Contact Number</label>

                <input
                  className="form-control"
                  type="tel"
                  name="ownerAlternatePhone"
                  maxLength="10"
                  value={formData.ownerAlternatePhone}
                  onChange={handleChange}
                  placeholder="Optional 10-digit number"
                />
              </div>

            </div>

            <p className="form-note">
              Your registered owner contact details will be used
              as the primary contact.
            </p>

          </section>

          {/* SECTION 6 */}

          <section className="property-form-section">

            <div className="property-form-heading">
              <ImagePlus size={22} />

              <div>
                <h2>Property Images</h2>
                <p>
                  Upload up to 10 JPG, PNG or WebP images.
                  Maximum 5 MB per image.
                </p>
              </div>
            </div>

            <label className="image-upload-box">

              <ImagePlus size={35} />

              <strong>Click to upload property images</strong>

              <span>JPG, PNG and WebP · Maximum 5 MB each</span>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleImageChange}
                hidden
              />

            </label>

            {images.length > 0 && (
              <div className="selected-image-list">

                {images.map((image, index) => (
                  <div
                    className="selected-image-item"
                    key={`${image.file.name}-${index}`}
                  >
                    <span>{image.file.name}</span>

                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      aria-label={`Remove ${image.file.name}`}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                ))}

              </div>
            )}

            <p className="form-note">
              The first uploaded image will be used as the
              initial cover image. You can manage the cover
              image in a later step.
            </p>

          </section>

          {/* SUBMIT */}

          <div className="property-form-submit">

            <button
              type="button"
              className="btn btn-outline"
              onClick={() => navigate("/owner/dashboard")}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              <Send size={18} />

              {loading
                ? "Submitting..."
                : "Submit Property"}
            </button>

          </div>

        </form>

      </div>

    </main>
  );
}

export default AddProperty;
