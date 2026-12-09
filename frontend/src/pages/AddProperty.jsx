import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import LocationPicker from "../components/map/LocationPicker";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

import {
  Building2,
  Home,
  IndianRupee,
  MapPin,
  ImagePlus,
  Trash2,
  Send,
  Star,
} from "lucide-react";

function AddProperty() {
  const navigate = useNavigate();
  const { token, user } = useAuth();
  const toast = useToast();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [images, setImages] = useState([]);
  const [coverImageIndex, setCoverImageIndex] = useState(0);
  const imagesRef = useRef([]);

  useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  useEffect(() => {
    return () => {
      imagesRef.current.forEach((img) => {
        if (img.preview) URL.revokeObjectURL(img.preview);
      });
    };
  }, []);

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
    floorNumber: "0",
    totalFloors: "1",

    parking: "No",
    waterSupply: "Available",
    electricity: "Available",

    monthlyRent: "",
    securityDeposit: "0",
    maintenanceCharge: "0",
    isNegotiable: false,
    tenantPreference: "Any",

    availableFrom: new Date().toISOString().split("T")[0],
    availabilityStatus: "Available",

    ownerPhone: user?.phone || "",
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
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    const remainingSlots = 10 - images.length;

    const validFiles = selectedFiles.filter(
      (file) => allowedTypes.includes(file.type) && file.size <= 5 * 1024 * 1024
    );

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

      const next = previous.filter((_, i) => i !== index);
      setCoverImageIndex((current) => {
        if (next.length === 0) return 0;
        if (index === current) return 0;
        if (index < current) return current - 1;
        return current;
      });
      return next;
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

    if (
      formData.securityDeposit === "" ||
      Number(formData.securityDeposit) < 0
    ) {
      setError("Enter a valid security deposit.");
      return;
    }

    if (!formData.city.trim() || !formData.state.trim() || !formData.pinCode.trim()) {
      setError("City, state and PIN code are required.");
      return;
    }

    if (!/^\d{6}$/.test(formData.pinCode.trim())) {
      setError("Enter a valid 6-digit Indian PIN code.");
      return;
    }

    if (formData.latitude === "" || formData.longitude === "") {
      setError("Select the property location on the map.");
      return;
    }

    if (!formData.availableFrom) {
      setError("Enter when the property will be available.");
      return;
    }

    if (!user?.phone && !/^\d{10}$/.test(formData.ownerPhone.trim())) {
      setError("Enter a valid 10-digit primary contact phone number.");
      return;
    }

    if (images.length === 0) {
      setError("Please upload at least one property image.");
      return;
    }

    try {
      setLoading(true);

      const address = {
        houseNumber: formData.houseNumber.trim(),
        street: formData.street.trim(),
        area: formData.area.trim(),
        landmark: formData.landmark.trim(),
        villageOrTown: formData.villageTown.trim(),
        city: formData.city.trim(),
        district: formData.district.trim(),
        state: formData.state.trim(),
        pinCode: formData.pinCode.trim(),
        country: formData.country.trim() || "India",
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
      propertyData.append("floorNumber", formData.floorNumber || "0");
      propertyData.append("totalFloors", formData.totalFloors || "1");
      propertyData.append("parking", formData.parking);
      propertyData.append("waterSupply", formData.waterSupply);
      propertyData.append("electricity", formData.electricity);
      propertyData.append("monthlyRent", formData.monthlyRent);
      propertyData.append("securityDeposit", formData.securityDeposit);
      propertyData.append("maintenanceCharge", formData.maintenanceCharge || "0");
      propertyData.append("isNegotiable", String(formData.isNegotiable));
      propertyData.append("tenantPreference", formData.tenantPreference);
      propertyData.append("availableFrom", formData.availableFrom);
      propertyData.append("availabilityStatus", formData.availabilityStatus);
      propertyData.append("address", JSON.stringify(address));
      propertyData.append("latitude", String(formData.latitude));
      propertyData.append("longitude", String(formData.longitude));
      if (!user?.phone && formData.ownerPhone.trim()) {
        propertyData.append("ownerPhone", formData.ownerPhone.trim());
      }
      propertyData.append(
        "ownerAlternatePhone",
        formData.ownerAlternatePhone.trim()
      );
      propertyData.append("coverImageIndex", String(coverImageIndex));

      images.forEach((image) => {
        propertyData.append("images", image.file);
      });

      await api.post("/properties", propertyData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      toast.success("Property submitted successfully for admin approval!");
      navigate("/owner/dashboard");
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err.message ||
        "Unable to submit property.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="add-property-page">
      <div className="container">
        <div className="add-property-header">
          <h1>Add New Property</h1>
          <p>Enter your property information to list it on RentNest.</p>
        </div>

        <form className="property-form" onSubmit={handleSubmit}>
          {error && <div className="auth-error">{error}</div>}

          {/* SECTION 1: BASIC INFO */}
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
                <label htmlFor="prop-title">Property Title *</label>
                <input
                  id="prop-title"
                  className="form-control"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Example: Spacious 2BHK Apartment near Metro"
                  required
                />
              </div>

              <div className="form-group full-width">
                <label htmlFor="prop-desc">Property Description *</label>
                <textarea
                  id="prop-desc"
                  className="form-control"
                  name="description"
                  rows="5"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe the rooms, natural light, neighborhood, and highlights..."
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="prop-type">Property Type *</label>
                <select
                  id="prop-type"
                  className="form-control"
                  name="propertyType"
                  value={formData.propertyType}
                  onChange={handleChange}
                >
                  <option value="Apartment">Apartment</option>
                  <option value="Independent House">Independent House</option>
                  <option value="Villa">Villa</option>
                  <option value="Studio">Studio</option>
                  <option value="Studio Apartment">Studio Apartment</option>
                  <option value="PG">PG</option>
                  <option value="Commercial">Commercial</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
          </section>

          {/* SECTION 2: MAP LOCATION */}
          <section className="property-form-section">
            <div className="property-form-heading">
              <MapPin size={22} />
              <div>
                <h2>Map Location Selection *</h2>
                <p>
                  Search or drag the pin on the map to set exact coordinates and
                  auto-fill the address.
                </p>
              </div>
            </div>

            <LocationPicker
              latitude={formData.latitude}
              longitude={formData.longitude}
              onLocationChange={handleLocationChange}
            />
          </section>

          {/* SECTION 3: CONFIGURATION */}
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
                  <label htmlFor={`prop-${name}`}>{label}</label>
                  <input
                    id={`prop-${name}`}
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
                <label htmlFor="prop-furnishing">Furnishing</label>
                <select
                  id="prop-furnishing"
                  className="form-control"
                  name="furnishing"
                  value={formData.furnishing}
                  onChange={handleChange}
                >
                  <option value="Unfurnished">Unfurnished</option>
                  <option value="Semi-Furnished">Semi-Furnished</option>
                  <option value="Furnished">Furnished</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="prop-floor">Floor Number</label>
                <input
                  id="prop-floor"
                  className="form-control"
                  type="number"
                  name="floorNumber"
                  min="0"
                  value={formData.floorNumber}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="prop-total-floors">Total Floors</label>
                <input
                  id="prop-total-floors"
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

          {/* SECTION 4: RENTAL INFO */}
          <section className="property-form-section">
            <div className="property-form-heading">
              <IndianRupee size={22} />
              <div>
                <h2>Rental Information</h2>
                <p>Enter rent, deposit, and availability information.</p>
              </div>
            </div>

            <div className="property-form-grid">
              <div className="form-group">
                <label htmlFor="prop-rent">Monthly Rent (₹) *</label>
                <input
                  id="prop-rent"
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
                <label htmlFor="prop-deposit">Security Deposit (₹) *</label>
                <input
                  id="prop-deposit"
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
                <label htmlFor="prop-maintenance">Maintenance Charge (₹)</label>
                <input
                  id="prop-maintenance"
                  className="form-control"
                  type="number"
                  name="maintenanceCharge"
                  min="0"
                  value={formData.maintenanceCharge}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="prop-available-from">Available From *</label>
                <input
                  id="prop-available-from"
                  className="form-control"
                  type="date"
                  name="availableFrom"
                  value={formData.availableFrom}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="prop-tenant-pref">Tenant Preference</label>
                <select
                  id="prop-tenant-pref"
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
                <label htmlFor="prop-status">Availability Status</label>
                <select
                  id="prop-status"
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

          {/* SECTION 5: AMENITIES */}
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
                <label htmlFor="prop-parking">Parking</label>
                <select
                  id="prop-parking"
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
                <label htmlFor="prop-water">Water Supply</label>
                <select
                  id="prop-water"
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
                <label htmlFor="prop-electricity">Electricity</label>
                <select
                  id="prop-electricity"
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

          {/* SECTION 6: ADDRESS */}
          <section className="property-form-section">
            <div className="property-form-heading">
              <MapPin size={22} />
              <div>
                <h2>Property Address</h2>
                <p>Verify or complete the property address details.</p>
              </div>
            </div>

            <div className="property-form-grid">
              {[
                ["houseNumber", "House / Flat Number"],
                ["street", "Street"],
                ["area", "Area / Locality"],
                ["landmark", "Nearby Landmark"],
                ["villageTown", "Village / Town"],
                ["city", "City *"],
                ["district", "District"],
                ["state", "State *"],
                ["pinCode", "PIN Code *"],
                ["country", "Country *"],
              ].map(([name, label]) => (
                <div className="form-group" key={name}>
                  <label htmlFor={`prop-${name}`}>{label}</label>
                  <input
                    id={`prop-${name}`}
                    className="form-control"
                    name={name}
                    value={formData[name]}
                    onChange={handleChange}
                    required={["city", "state", "pinCode", "country"].includes(
                      name
                    )}
                    maxLength={name === "pinCode" ? 6 : undefined}
                  />
                </div>
              ))}

              {!user?.phone && (
                <div className="form-group">
                  <label htmlFor="prop-owner-phone">
                    Primary Contact Number *
                  </label>
                  <input
                    id="prop-owner-phone"
                    className="form-control"
                    type="tel"
                    name="ownerPhone"
                    maxLength="10"
                    value={formData.ownerPhone}
                    onChange={handleChange}
                    placeholder="10-digit mobile number"
                    required
                  />
                </div>
              )}

              <div className="form-group">
                <label htmlFor="prop-alt-phone">Alternate Contact Number</label>
                <input
                  id="prop-alt-phone"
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
              Your registered owner contact details will be used as the primary
              contact.
            </p>
          </section>

          {/* SECTION 7: IMAGES */}
          <section className="property-form-section">
            <div className="property-form-heading">
              <ImagePlus size={22} />
              <div>
                <h2>Property Images *</h2>
                <p>
                  Upload up to 10 JPG, PNG or WebP images (max 5 MB each) and
                  choose your cover photo.
                </p>
              </div>
            </div>

            <label className="image-upload-box">
              <ImagePlus size={35} />
              <strong>Click to upload property images</strong>
              <span>
                JPG, PNG and WebP · Maximum 5 MB each ({images.length}/10 added)
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleImageChange}
                disabled={images.length >= 10}
                hidden
              />
            </label>

            {images.length > 0 && (
              <div className="property-image-preview-grid">
                {images.map((image, index) => (
                  <div
                    className={`property-image-preview ${
                      coverImageIndex === index ? "cover-selected" : ""
                    }`}
                    key={`${image.file.name}-${index}`}
                  >
                    <img
                      src={image.preview}
                      alt={`Property preview ${index + 1}`}
                    />
                    {coverImageIndex === index && (
                      <span className="cover-image-badge">
                        <Star size={12} /> Main Cover
                      </span>
                    )}
                    <div className="image-preview-actions">
                      <button
                        type="button"
                        className="select-cover-button"
                        onClick={() => setCoverImageIndex(index)}
                      >
                        {coverImageIndex === index ? "Cover" : "Set Cover"}
                      </button>
                      <button
                        type="button"
                        className="remove-image-button"
                        onClick={() => removeImage(index)}
                        aria-label={`Remove ${image.file.name}`}
                      >
                        <Trash2 size={14} /> Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* SUBMIT */}
          <div className="property-form-submit">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              <Send size={18} />
              {loading ? "Submitting Property..." : "Submit for Approval"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

export default AddProperty;
