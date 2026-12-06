
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Save, ArrowLeft } from "lucide-react";

import api from "../../services/api";

function EditProperty() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    propertyType: "Apartment",
    bedrooms: 1,
    bathrooms: 1,
    furnishing: "Unfurnished",
    monthlyRent: "",
    securityDeposit: "",
    maintenanceCharge: "",
    city: "",
    state: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [images, setImages] = useState([]);
  const [coverImageIndex, setCoverImageIndex] = useState(0);


const handleImageChange = (e) => {
  const selectedFiles = Array.from(e.target.files || []);

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
  ];

  const validFiles = selectedFiles.filter(
    (file) =>
      allowedTypes.includes(file.type) &&
      file.size <= 5 * 1024 * 1024
  );

  if (validFiles.length !== selectedFiles.length) {
    setError(
      "Only JPG, PNG or WebP images up to 5 MB are allowed."
    );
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

    const updatedImages = previous.filter(
      (_, i) => i !== index
    );

    setCoverImageIndex((current) => {
      if (updatedImages.length === 0) return 0;
      if (index === current) return 0;
      if (index < current) return current - 1;
      return current;
    });

    return updatedImages;
  });
};


  // Load existing property details
  useEffect(() => {
    const fetchProperty = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/properties/owner/${id}`);

        const property =
          response.data.property || response.data;

        setFormData({
          title: property.title || "",
          description: property.description || "",
          propertyType: property.propertyType || "Apartment",
          bedrooms: property.bedrooms ?? 1,
          bathrooms: property.bathrooms ?? 1,
          furnishing: property.furnishing || "Unfurnished",
          monthlyRent: property.monthlyRent ?? "",
          securityDeposit: property.securityDeposit ?? "",
          maintenanceCharge: property.maintenanceCharge ?? "",
          city: property.address?.city || "",
          state: property.address?.state || "",
        });

        const existingImages = (property.images || []).map(
          (image) => ({
            url: typeof image === "string" ? image : image.url,
            file: null,
            isNew: false,
          })
        );
        setImages(existingImages);

        const selectedCoverIndex = (property.images || []).findIndex(
          (image) => typeof image !== "string" && image.isCover
        );
        setCoverImageIndex(
          selectedCoverIndex >= 0 ? selectedCoverIndex : 0
        );

      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load property details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProperty();
  }, [id]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Submit updated property
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const propertyData = new FormData();

      Object.entries(formData).forEach(([key, value]) => {
        if (key !== "city" && key !== "state") {
          propertyData.append(key, String(value));
        }
      });

      propertyData.append(
        "address",
        JSON.stringify({
          city: formData.city,
          state: formData.state,
        })
      );

      propertyData.append(
        "existingImageUrls",
        JSON.stringify(
          images
            .filter((image) => !image.isNew)
            .map((image) => image.url)
        )
      );

      images
        .filter((image) => image.isNew)
        .forEach((image) => {
          propertyData.append("images", image.file);
        });

      propertyData.append(
        "coverImageIndex",
        String(coverImageIndex)
      );

      await api.put(`/properties/${id}`, propertyData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      alert("Property updated successfully!");
      navigate("/owner/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update property."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="container">Loading property details...</div>;
  }

  if (error && !formData.title) {
    return (
      <div className="container">
        <p className="form-error">{error}</p>
        <button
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
        <p>Update your property information.</p>
      </div>

      {error && (
        <p className="form-error">{error}</p>
      )}

      <form
        className="edit-property-form"
        onSubmit={handleSubmit}
      >

{/* PROPERTY IMAGE MANAGEMENT */}

<section className="edit-image-section">

  <h2>Manage Property Images</h2>

  <p>
    Upload new images, remove unwanted photos, or select
    a different main cover image.
  </p>

  <label className="image-upload-box">

    <strong>Click to upload additional images</strong>

    <span>
      JPG, PNG and WebP · Maximum 5 MB each
    </span>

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
          coverImageIndex === index
            ? "cover-selected"
            : ""
        }`}
        key={`${image.url}-${index}`}
      >

        <img
          src={image.url}
          alt={`Property image ${index + 1}`}
        />

        {coverImageIndex === index && (
          <span className="cover-image-badge">
            Main Cover
          </span>
        )}

        <div className="image-preview-actions">

          <button
            type="button"
            className="select-cover-button"
            onClick={() => setCoverImageIndex(index)}
          >
            {coverImageIndex === index
              ? "Selected"
              : "Set as Cover"}
          </button>

          <button
            type="button"
            className="remove-image-button"
            onClick={() => removeImage(index)}
            aria-label="Remove image"
          >
            Remove
          </button>

        </div>

      </div>

    ))}

  </div>

  {images.length === 0 && (
    <p>No property images selected.</p>
  )}

</section>


        <div className="form-group">
          <label>Property Title</label>
          <input
            className="form-control"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea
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
            <label>Property Type</label>
            <select
              className="form-control"
              name="propertyType"
              value={formData.propertyType}
              onChange={handleChange}
            >
              <option value="Apartment">Apartment</option>
              <option value="Independent House">Independent House</option>
              <option value="Villa">Villa</option>
              <option value="PG">PG</option>
              <option value="Commercial">Commercial</option>
            </select>
          </div>

          <div className="form-group">
            <label>Furnishing</label>
            <select
              className="form-control"
              name="furnishing"
              value={formData.furnishing}
              onChange={handleChange}
            >
              <option value="Unfurnished">Unfurnished</option>
              <option value="Semi-Furnished">Semi-Furnished</option>
              <option value="Furnished">Fully-Furnished</option>
            </select>
          </div>

          <div className="form-group">
            <label>Bedrooms</label>
            <input
              type="number"
              min="0"
              className="form-control"
              name="bedrooms"
              value={formData.bedrooms}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Bathrooms</label>
            <input
              type="number"
              min="0"
              className="form-control"
              name="bathrooms"
              value={formData.bathrooms}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Monthly Rent (₹)</label>
            <input
              type="number"
              min="0"
              className="form-control"
              name="monthlyRent"
              value={formData.monthlyRent}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Security Deposit (₹)</label>
            <input
              type="number"
              min="0"
              className="form-control"
              name="securityDeposit"
              value={formData.securityDeposit}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Maintenance Charge (₹)</label>
            <input
              type="number"
              min="0"
              className="form-control"
              name="maintenanceCharge"
              value={formData.maintenanceCharge}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>City</label>
            <input
              className="form-control"
              name="city"
              value={formData.city}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>State</label>
            <input
              className="form-control"
              name="state"
              value={formData.state}
              onChange={handleChange}
              required
            />
          </div>

        </div>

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
