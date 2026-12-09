
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  MapPin,
  BedDouble,
  Bath,
  ArrowRight,
  Scale,
  ImageOff,
} from "lucide-react";
import FavoriteButton from "./FavouriteButton";
import { getCompareIds, toggleCompareId } from "../../utils/compare";

function PropertyCard({ property }) {
  const {
    _id,
    title,
    propertyType,
    bedrooms,
    bathrooms,
    furnishing,
    monthlyRent,
    address,
    images,
    availabilityStatus,
  } = property;

  const coverImage =
    images?.find((image) => image.isCover)?.url || images?.[0]?.url || "";
  const [compared, setCompared] = useState(() =>
    getCompareIds().includes(_id)
  );
  const [compareMessage, setCompareMessage] = useState("");

  const handleCompare = () => {
    try {
      const next = toggleCompareId(_id);
      setCompared(next.includes(_id));
      setCompareMessage("");
      window.dispatchEvent(new Event("rentnest:compare-updated"));
    } catch (error) {
      setCompareMessage(error.message);
    }
  };

  return (
    <article className="property-card">
      <div className="property-card-image">
        {coverImage ? (
          <img src={coverImage} alt={title} />
        ) : (
          <div className="property-card-placeholder">
            <ImageOff size={28} />
            <span>No photo yet</span>
          </div>
        )}

        <span className="property-status">
          {availabilityStatus || "Available"}
        </span>

        <FavoriteButton property={property} />
      </div>

      <div className="property-card-content">

        <div className="property-card-type">
          {propertyType}
        </div>

        <h3>{title}</h3>

        <p className="property-location">
          <MapPin size={16} />
          {address?.city}, {address?.state}
        </p>

        <div className="property-features">
          <span>
            <BedDouble size={17} />
            {bedrooms} Beds
          </span>

          <span>
            <Bath size={17} />
            {bathrooms} Baths
          </span>

          <span>{furnishing}</span>
        </div>

        <div className="property-card-bottom">
          <div>
            <strong>
              ₹{Number(monthlyRent).toLocaleString("en-IN")}
            </strong>
            <small>/ month</small>
          </div>

          <div className="property-card-links">
            <button
              type="button"
              className={`compare-chip ${compared ? "active" : ""}`}
              onClick={handleCompare}
            >
              <Scale size={14} />
              {compared ? "Added" : "Compare"}
            </button>
            <Link
              to={`/properties/${_id}`}
              className="property-details-link"
            >
              View Details
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
        {compareMessage && (
          <p className="compare-note">{compareMessage}</p>
        )}

      </div>
    </article>
  );
}

export default PropertyCard;
