import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Save, ArrowLeft, Star, Trash2, ImagePlus } from "lucide-react";

import api from "../../services/api";
import LocationPicker from "../../components/map/LocationPicker";
import { useToast } from "../../context/ToastContext";

function EditProperty() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    propertyType: "Apartment",
    bedrooms: 1,
    bathrooms: 1,
    halls: 0,
    kitchens: 1,
    balconies: 0,
    furnishing: "Unfurnished",
    floorNumber: 0,
    totalFloors: 1,
    parking: "No",
    waterSupply: "Available",
    electricity: "Available",
    monthlyRent: "",
    securityDeposit: "",
    maintenanceCharge: "",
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

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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
        if (img.isNew && img.url) URL.revokeObjectURL(img.url);
      });
    };
  }, []);

  const handleImageChange = (e) => {
    const selectedFiles = Array.from(e.target.files || []);
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    const validFiles = selectedFiles.filter(
      (file) => allowedTypes.includes(file.type) && file.size <= 5 * 1024 * 1024
    );

    if (validFiles.length !== selectedFiles.length) {
      setError("Only JPG, PNG or WebP images up to 5 MB are allowed.");
    } else {
      setError("");
    }

    const availableSlots = 10 - images.length;
    const filesToAdd = validFiles.slice(0, availableSlots);

    if (validFiles.length > availableSlots) {
      setError("You can upload a maximum of 10 images.");
    }

    setImages((previous) => [
      ...previous,
      ...filesToAdd.map((file) => ({
        url: URL.createObjectURL(file),
        file,
        isNew: true,
      })),
    ]);

    e.target.value = "";
  };

  const removeImage = (index) => {
    setImages((previous) => {
      const imageToRemove = previous[index];
      if (imageToRemove?.isNew) {
        URL.revokeObjectURL(imageToRemove.url);
      }

      const updatedImages = previous.filter((_, i) => i !== index);
      setCoverImageIndex((current) => {
        if (updatedImages.length === 0) return 0;
        if (index === current) return 0;
        if (index < current) return current - 1;
        return current;
      });
      return updatedImages;
    });
  };

  useEffect(() => {
    let active = true;

    const fetchProperty = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/properties/owner/${id}`);
        const property = response.data.property || response.data;
        if (!active) return;

        const addr = property.address || {};
        const loc = property.location || {};
        const availableDate = property.availableFrom
          ? new Date(property.availableFrom).toISOString().split("T")[0]
          : "";

        setFormData({
          title: property.title || "",
          description: property.description || "",
          propertyType: property.propertyType || "Apartment",
          bedrooms: property.bedrooms ?? 1,
          bathrooms: property.bathrooms ?? 1,
          halls: property.halls ?? 0,
          kitchens: property.kitchens ?? 1,
          balconies: property.balconies ?? 0,
          furnishing: property.furnishing || "Unfurnished",
          floorNumber: property.floorNumber ?? 0,
          totalFloors: property.totalFloors ?? 1,
          parking: property.parking || "No",
          waterSupply: property.waterSupply || "Available",
          electricity:
            typeof property.electricity === "boolean"
              ? property.electricity
                ? "Available"
                : "Not Available"
              : property.electricity || "Available",
          monthlyRent: property.monthlyRent ?? "",
          securityDeposit: property.securityDeposit ?? 0,
          maintenanceCharge: property.maintenanceCharge ?? 0,
          isNegotiable: Boolean(property.isNegotiable),
          tenantPreference: property.tenantPreference || "Any",
          availableFrom: availableDate,
          availabilityStatus: property.availabilityStatus || "Available",
          ownerAlternatePhone: property.ownerAlternatePhone || "",
          houseNumber: addr.houseNumber || "",
          street: addr.street || "",
          area: addr.area || "",
          landmark: addr.landmark || "",
          villageTown: addr.villageOrTown || "",
          city: addr.city || "",
          district: addr.district || "",
          state: addr.state || "",
          pinCode: addr.pinCode || "",
          country: addr.country || "India",
          latitude: loc.latitude ?? "",
          longitude: loc.longitude ?? "",
        });

        const existingImages = (property.images || []).map((image) => ({
          url: typeof image === "string" ? image : image.url,
          file: null,
          isNew: false,
        }));
        setImages(existingImages);

        const selectedCoverIndex = (property.images || []).findIndex(
          (image) => typeof image !== "string" && image.isCover
        );
        setCoverImageIndex(selectedCoverIndex >= 0 ? selectedCoverIndex : 0);
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message || "Unable to load property details."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchProperty();
    return () => {
      active = false;
    };
  }, [id]);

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

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (images.length === 0) {
      setError("A property must have at least one image.");
      return;
    }

    if (!/^\d{6}$/.test(String(formData.pinCode || "").trim())) {
      setError("Enter a valid 6-digit Indian PIN code.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const propertyData = new FormData();
      const scalarFields = [
        "title",
        "description",
        "propertyType",
        "bedrooms",
        "bathrooms",
        "halls",
        "kitchens",
        "balconies",
        "furnishing",
        "floorNumber",
        "totalFloors",
        "parking",
        "waterSupply",
        "electricity",
        "monthlyRent",
        "securityDeposit",
        "maintenanceCharge",
        "isNegotiable",
        "tenantPreference",
        "availableFrom",
        "availabilityStatus",
        "ownerAlternatePhone",
      ];

      scalarFields.forEach((key) => {
        if (formData[key] !== "" && formData[key] !== undefined) {
          propertyData.append(key, String(formData[key]));
        }
      });

      propertyData.append(
        "address",
        JSON.stringify({
          houseNumber: formData.houseNumber,
          street: formData.street,
          area: formData.area,
          landmark: formData.landmark,
          villageOrTown: formData.villageTown,
          city: formData.city,
          district: formData.district,
          state: formData.state,
          pinCode: formData.pinCode,
          country: formData.country || "India",
        })
      );

      if (formData.latitude !== "" && formData.longitude !== "") {
        propertyData.append("latitude", String(formData.latitude));
        propertyData.append("longitude", String(formData.longitude));
      }

      propertyData.append(
        "existingImageUrls",
        JSON.stringify(
          images.filter((image) => !image.isNew).map((image) => image.url)
        )
      );

      images
        .filter((image) => image.isNew)
        .forEach((image) => {
          propertyData.append("images", image.file);
        });

      propertyData.append("coverImageIndex", String(coverImageIndex));

      await api.put(`/properties/${id}`, propertyData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      toast.success("Property updated and submitted for admin review!");
      navigate("/owner/dashboard");
    } catch (err) {
      const msg =
        err.response?.data?.message || "Unable to update property.";
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="container dashboard-message">
        Loading property details...
      </div>
    );
  }

  if (error && !formData.title) {
    return (
      <div className="container dashboard-message">
        <p className="form-error">{error}</p>
        <button
          type="button"
          className="btn btn-outline"
          onClick={() => navigate("/owner/dashboard")}
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="edit-property-page container">
      <button
        type="button"
        className="btn btn-outline edit-back-button"
        onClick={() => navigate("/owner/dashboard")}
      >
        <ArrowLeft size={18} />
        Back to Dashboard
      </button>

      <div className="edit-property-heading">
        <h1>Edit Property</h1>
        <p>
          Update your property details, map pin, or images. Edited listings
          require admin re-approval.
        </p>
      </div>

      {error && <p className="auth-error">{error}</p>}

      <form className="edit-property-form" onSubmit={handleSubmit}>
        {/* PROPERTY IMAGE MANAGEMENT */}
        <section className="edit-image-section">
          <h2>Manage Property Images</h2>
          <p>
            Upload new images, remove unwanted photos, or select a different
            main cover image.
          </p>

          <label className="image-upload-box">
            <ImagePlus size={30} />
            <strong>Click to upload additional images</strong>
            <span>JPG, PNG and WebP · Maximum 5 MB each</span>
            <span>{images.length}/10 images</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              hidden
              disabled={images.length >= 10}
              onChange={handleImageChange}
            />
          </label>

          <div className="property-image-preview-grid">
            {images.map((image, index) => (
              <div
                className={`property-image-preview ${
                  coverImageIndex === index ? "cover-selected" : ""
                }`}
                key={`${image.url}-${index}`}
              >
                <img src={image.url} alt={`Property ${index + 1}`} />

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
                    {coverImageIndex === index ? "Selected" : "Set as Cover"}
                  </button>

                  <button
                    type="button"
                    className="remove-image-button"
                    onClick={() => removeImage(index)}
                    aria-label="Remove image"
                  >
                    <Trash2 size={14} /> Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          {images.length === 0 && <p>No property images selected.</p>}
        </section>

        <div className="form-group">
          <label htmlFor="edit-title">Property Title *</label>
          <input
            id="edit-title"
            className="form-control"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="edit-description">Description *</label>
          <textarea
            id="edit-description"
            className="form-control"
            name="description"
            rows="5"
            value={formData.description}
            onChange={handleChange}
            required
          />
        </div>

        <div className="edit-form-grid">
          <div className="form-group">
            <label htmlFor="edit-type">Property Type</label>
            <select
              id="edit-type"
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

          <div className="form-group">
            <label htmlFor="edit-furnishing">Furnishing</label>
            <select
              id="edit-furnishing"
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
            <label htmlFor="edit-availability">Availability Status</label>
            <select
              id="edit-availability"
              className="form-control"
              name="availabilityStatus"
              value={formData.availabilityStatus}
              onChange={handleChange}
            >
              <option value="Available">Available</option>
              <option value="Reserved">Reserved</option>
              <option value="Rented">Rented</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="edit-bedrooms">Bedrooms</label>
            <input
              id="edit-bedrooms"
              type="number"
              min="0"
              className="form-control"
              name="bedrooms"
              value={formData.bedrooms}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="edit-bathrooms">Bathrooms</label>
            <input
              id="edit-bathrooms"
              type="number"
              min="0"
              className="form-control"
              name="bathrooms"
              value={formData.bathrooms}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="edit-halls">Halls</label>
            <input
              id="edit-halls"
              type="number"
              min="0"
              className="form-control"
              name="halls"
              value={formData.halls}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="edit-kitchens">Kitchens</label>
            <input
              id="edit-kitchens"
              type="number"
              min="0"
              className="form-control"
              name="kitchens"
              value={formData.kitchens}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="edit-balconies">Balconies</label>
            <input
              id="edit-balconies"
              type="number"
              min="0"
              className="form-control"
              name="balconies"
              value={formData.balconies}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="edit-rent">Monthly Rent (₹) *</label>
            <input
              id="edit-rent"
              type="number"
              min="1"
              className="form-control"
              name="monthlyRent"
              value={formData.monthlyRent}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="edit-deposit">Security Deposit (₹)</label>
            <input
              id="edit-deposit"
              type="number"
              min="0"
              className="form-control"
              name="securityDeposit"
              value={formData.securityDeposit}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="edit-maintenance">Maintenance Charge (₹)</label>
            <input
              id="edit-maintenance"
              type="number"
              min="0"
              className="form-control"
              name="maintenanceCharge"
              value={formData.maintenanceCharge}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="edit-available-from">Available From</label>
            <input
              id="edit-available-from"
              type="date"
              className="form-control"
              name="availableFrom"
              value={formData.availableFrom}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="edit-parking">Parking</label>
            <select
              id="edit-parking"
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
            <label htmlFor="edit-water">Water Supply</label>
            <select
              id="edit-water"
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
            <label htmlFor="edit-electricity">Electricity</label>
            <select
              id="edit-electricity"
              className="form-control"
              name="electricity"
              value={formData.electricity}
              onChange={handleChange}
            >
              <option>Available</option>
              <option>Not Available</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="edit-tenant-pref">Tenant Preference</label>
            <select
              id="edit-tenant-pref"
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

        <section className="edit-image-section">
          <h2>Property Location &amp; Address</h2>
          <LocationPicker
            latitude={formData.latitude}
            longitude={formData.longitude}
            onLocationChange={handleLocationChange}
          />

          <div className="edit-form-grid" style={{ marginTop: "20px" }}>
            <div className="form-group">
              <label htmlFor="edit-area">Area / Locality</label>
              <input
                id="edit-area"
                className="form-control"
                name="area"
                value={formData.area}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="edit-city">City *</label>
              <input
                id="edit-city"
                className="form-control"
                name="city"
                value={formData.city}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="edit-state">State *</label>
              <input
                id="edit-state"
                className="form-control"
                name="state"
                value={formData.state}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="edit-pincode">PIN Code *</label>
              <input
                id="edit-pincode"
                className="form-control"
                name="pinCode"
                maxLength={6}
                value={formData.pinCode}
                onChange={handleChange}
                required
              />
            </div>
          </div>
        </section>

        <button
          type="submit"
          className="btn btn-primary edit-save-button"
          disabled={saving}
        >
          <Save size={18} />
          {saving ? "Saving Changes..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}

export default EditProperty;
