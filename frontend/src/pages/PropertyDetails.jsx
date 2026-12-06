import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  MapPin,
  BedDouble,
  Bath,
  Home,
  Car,
  Phone,
  Mail,
  MessageCircle,
  ArrowLeft,
  CalendarDays,
  Layers,
} from "lucide-react";

import PropertyMap from "../components/map/PropertyMap";
import { addRecentlyViewed } from "../utils/recentlyViewed";
import ReportProperty from "../components/property/ReportProperty";
import InquiryForm from "../components/property/InquiryForm";
import ShareListing from "../components/property/ShareListing";
import PropertyCard from "../components/property/PropertyCard";
import api from "../services/api";

function PropertyDetails() {
  const { id } = useParams();

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeImage, setActiveImage] = useState(0);
  const [similar, setSimilar] = useState([]);

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/properties/${id}`);
        const currentProperty =
          response.data.property || response.data;

        setProperty(currentProperty);
        setActiveImage(0);
        addRecentlyViewed(currentProperty._id || id);

        if (currentProperty.address?.city) {
          const similarResponse = await api.get("/properties", {
            params: {
              city: currentProperty.address.city,
              propertyType: currentProperty.propertyType,
            },
          });
          const list =
            similarResponse.data.properties || similarResponse.data || [];
          setSimilar(
            list
              .filter((item) => item._id !== currentProperty._id)
              .slice(0, 3)
          );
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
          err.message ||
          "Unable to load property."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProperty();
  }, [id]);

  if (loading) {
    return (
      <div className="details-message">
        Loading property details...
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="details-message details-error">
        <h2>Property Not Found</h2>
        <p>{error || "This property is unavailable."}</p>
        <Link to="/properties" className="btn btn-primary">
          Browse Properties
        </Link>
      </div>
    );
  }

  const {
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
    images = [],
    owner,
    ownerName,
    ownerPhone,
    ownerAlternatePhone,
    ownerEmail,
  } = property;

  const gallery = images.length
    ? images.map((image) =>
        typeof image === "string" ? { url: image } : image
      )
    : [];

  const phone = String(ownerPhone || owner?.phone || "");
  const alternatePhone = String(ownerAlternatePhone || "");
  const email = String(ownerEmail || owner?.email || "");
  const name = String(ownerName || owner?.fullName || "Property Owner");

  const whatsappNumber = phone.replace(/\D/g, "");
  const electricityLabel =
    typeof electricity === "boolean"
      ? electricity
        ? "Available"
        : "Not Available"
      : electricity || "Not specified";

  const formatMoney = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  const formatDate = (date) => {
    if (!date) return "Not specified";

    const parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) {
      return "Not specified";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const fullAddress = [
    address?.houseNumber,
    address?.street,
    address?.area,
    address?.landmark,
    address?.villageOrTown,
    address?.city,
    address?.district,
    address?.state,
    address?.pinCode,
    address?.country,
  ]
    .filter(Boolean)
    .join(", ");

  const features = [
    { label: "Bedrooms", value: bedrooms, icon: BedDouble },
    { label: "Bathrooms", value: bathrooms, icon: Bath },
    { label: "Halls", value: halls, icon: Home },
    { label: "Kitchens", value: kitchens, icon: Home },
    { label: "Balconies", value: balconies, icon: Layers },
    { label: "Parking", value: parking, icon: Car },
  ];

  const mapsUrl =
    location &&
    `https://www.openstreetmap.org/?mlat=${location.latitude}&mlon=${location.longitude}#map=16/${location.latitude}/${location.longitude}`;

  return (
    <main className="property-details-page">
      <div className="container">

        <Link to="/properties" className="back-link">
          <ArrowLeft size={17} />
          Back to Properties
        </Link>

        {/* PROPERTY TITLE */}

        <section className="details-heading">
          <div>
            <span className="details-type">{propertyType}</span>
            <h1>{title}</h1>

            <p>
              <MapPin size={17} />
              {address?.city}, {address?.state}
            </p>
          </div>

          <div className="details-heading-actions">
            <ShareListing title={title} />
            <span className={`details-status ${availabilityStatus?.toLowerCase() || ""}`}>
              {availabilityStatus}
            </span>
          </div>
        </section>

        {/* IMAGE GALLERY */}

        <section
          className={`details-gallery ${
            gallery.length > 1 ? "has-thumbnails" : ""
          }`}
          aria-label="Property photos"
        >
          <div className="gallery-main">
            {gallery[activeImage]?.url ? (
              <img
                src={gallery[activeImage].url}
                alt={title}
                fetchPriority="high"
              />
            ) : (
              <div className="gallery-empty">No photos uploaded for this listing.</div>
            )}
          </div>

          {gallery.length > 1 && (
            <div className="gallery-thumbnails">
              {gallery.map((image, index) => (
                <button
                  key={image.publicId || index}
                  type="button"
                  className={
                    activeImage === index ? "selected" : ""
                  }
                  onClick={() => setActiveImage(index)}
                  aria-label={`View photo ${index + 1}`}
                  aria-pressed={activeImage === index}
                >
                  <img
                    src={image.url}
                    alt={`${title}, photo ${index + 1}`}
                    loading="lazy"
                  />
                </button>
              ))}
            </div>
          )}
        </section>

        <div className="details-layout">

          {/* LEFT CONTENT */}

          <div className="details-main-content">

            <section className="details-section">
              <h2>Rental Information</h2>

              <div className="rent-information">
                <div>
                  <span>Monthly Rent</span>
                  <strong>{formatMoney(monthlyRent)}</strong>
                </div>

                <div>
                  <span>Security Deposit</span>
                  <strong>{formatMoney(securityDeposit)}</strong>
                </div>

                <div>
                  <span>Maintenance</span>
                  <strong>{formatMoney(maintenanceCharge)}</strong>
                </div>
              </div>

              <p className="negotiable-note">
                {isNegotiable
                  ? "Rent is negotiable"
                  : "Rent is not negotiable"}
              </p>
            </section>

            <section className="details-section">
              <h2>Property Features</h2>

              <div className="details-features-grid">
                {features.map((feature) => {
                  const Icon = feature.icon;

                  return (
                    <div key={feature.label} className="detail-feature">
                      <Icon size={21} />
                      <div>
                        <span>{feature.label}</span>
                        <strong>{feature.value ?? "Not specified"}</strong>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="details-section">
              <h2>Additional Information</h2>

              <div className="additional-info">
                <p><strong>Furnishing:</strong> {furnishing || "Not specified"}</p>
                <p><strong>Floor:</strong> {floorNumber ?? "Not specified"}</p>
                <p><strong>Total Floors:</strong> {totalFloors ?? "Not specified"}</p>
                <p><strong>Water Supply:</strong> {waterSupply || "Not specified"}</p>
                <p><strong>Electricity:</strong> {electricityLabel}</p>
                <p><strong>Tenant Preference:</strong> {tenantPreference || "Not specified"}</p>
                <p><strong>Available From:</strong> {formatDate(availableFrom)}</p>
              </div>
            </section>

            <section className="details-section">
              <h2>About This Property</h2>
              <p className="property-description">
                {description || "No description provided."}
              </p>
            </section>

            <section className="details-section">
              <h2>Complete Address</h2>

              <p className="complete-address">
                <MapPin size={20} />
                {fullAddress || "Address unavailable"}
              </p>
            </section>

            <section className="details-section">
              <h2>Property Location</h2>

              {location?.latitude != null &&
              location?.longitude != null ? (
                <>
                  <PropertyMap
                    latitude={location.latitude}
                    longitude={location.longitude}
                    title={title}
                  />

                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="directions-link"
                  >
                    View Location on OpenStreetMap
                  </a>
                </>
              ) : (
                <p>Map location is not available.</p>
              )}
            </section>

            <InquiryForm propertyId={property._id} />
            <ReportProperty propertyId={property._id} />
          </div>

          {/* OWNER CONTACT SIDEBAR */}

          <aside className="owner-contact-card">
            <h2>Contact Property Owner</h2>

            <div className="owner-profile">
              <div className="owner-avatar">
                {name.charAt(0).toUpperCase()}
              </div>

              <div>
                <strong>{name}</strong>
                <p>Property Owner</p>
              </div>
            </div>

            {phone && (
              <a href={`tel:${phone}`} className="contact-action call-action">
                <Phone size={18} />
                Call Owner
              </a>
            )}

            {phone && (
              <a
                href={`https://wa.me/${whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                className="contact-action whatsapp-action"
              >
                <MessageCircle size={18} />
                WhatsApp
              </a>
            )}

            {email && (
              <a href={`mailto:${email}`} className="contact-action email-action">
                <Mail size={18} />
                Email Owner
              </a>
            )}

            {alternatePhone && (
              <div className="owner-phone-info">
                <strong>Alternate Contact</strong>
                <a href={`tel:${alternatePhone}`}>
                  {alternatePhone}
                </a>
              </div>
            )}

            <div className="owner-phone-info">
              <strong>Available From</strong>
              <p>
                <CalendarDays size={16} />
                {formatDate(availableFrom)}
              </p>
            </div>

          </aside>
        </div>

        {similar.length > 0 && (
          <section className="similar-properties">
            <div className="section-heading">
              <span>NEARBY OPTIONS</span>
              <h2>Similar Properties</h2>
            </div>
            <div className="properties-grid">
              {similar.map((item) => (
                <PropertyCard key={item._id} property={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

export default PropertyDetails;
