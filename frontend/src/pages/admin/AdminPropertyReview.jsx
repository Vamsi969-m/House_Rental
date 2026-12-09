import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  MapPin,
  BedDouble,
  Bath,
  User,
  Phone,
  Mail,
} from "lucide-react";

import api from "../../services/api";
import PropertyMap from "../../components/map/PropertyMap";
import { useToast } from "../../context/ToastContext";
import ConfirmModal from "../../components/common/ConfirmModal";

function AdminPropertyReview() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);

  useEffect(() => {
    let active = true;

    const fetchProperty = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/properties/admin/${id}`);
        if (active) {
          setProperty(response.data.property || response.data);
        }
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

  const executeApproval = async (reason) => {
    if (!pendingAction) return;
    try {
      setProcessing(true);

      await api.patch(
        `/properties/admin/${id}/${pendingAction}`,
        pendingAction === "reject" ? { rejectionReason: reason } : undefined
      );

      toast.success(
        `Property ${
          pendingAction === "approve" ? "approved" : "rejected"
        } successfully.`
      );
      setPendingAction(null);
      navigate("/admin/dashboard");
    } catch (err) {
      toast.error(
        err.response?.data?.message || `Unable to ${pendingAction} property.`
      );
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="container admin-review-loading">
        Loading property details...
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="container admin-review-loading">
        <p>{error || "Property not found."}</p>
        <button
          type="button"
          className="btn btn-outline"
          onClick={() => navigate("/admin/dashboard")}
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  const address = property.address || {};
  const owner = property.owner || {};
  const location = property.location || {};
  const images = property.images || [];

  const coverImage = images.find((image) => image.isCover) || images[0];
  const approvalStatus = (
    property.approvalStatus ||
    property.status ||
    "pending"
  ).toLowerCase();

  const ownerName = owner.fullName || property.ownerName || "Not available";
  const ownerPhone = owner.phone || property.ownerPhone || "Not available";
  const ownerEmail = owner.email || property.ownerEmail || "Not available";

  return (
    <div className="admin-review-page container">
      <button
        type="button"
        className="btn btn-outline admin-review-back"
        onClick={() => navigate("/admin/dashboard")}
      >
        <ArrowLeft size={18} />
        Back to Dashboard
      </button>

      <div className="admin-review-header">
        <div>
          <h1>Property Review</h1>
          <p>Review the owner&apos;s property submission.</p>
        </div>

        <span className={`admin-status ${approvalStatus}`}>
          {approvalStatus}
        </span>
      </div>

      {/* Property Gallery */}
      <section className="admin-review-card">
        <h2>Property Images</h2>
        {images.length > 0 ? (
          <div className="admin-review-gallery">
            {coverImage && (
              <img
                className="admin-review-cover"
                src={
                  typeof coverImage === "string" ? coverImage : coverImage.url
                }
                alt={property.title}
              />
            )}

            <div className="admin-review-thumbnails">
              {images.map((image, index) => (
                <img
                  key={index}
                  src={typeof image === "string" ? image : image.url}
                  alt={`Property ${index + 1}`}
                />
              ))}
            </div>
          </div>
        ) : (
          <p>No images uploaded.</p>
        )}
      </section>

      {/* Property Information */}
      <section className="admin-review-card">
        <h2>{property.title}</h2>
        <p className="admin-review-description">{property.description}</p>

        <div className="admin-review-features">
          <div>
            <BedDouble size={20} />
            <span>{property.bedrooms ?? 0} Bedrooms</span>
          </div>
          <div>
            <Bath size={20} />
            <span>{property.bathrooms ?? 0} Bathrooms</span>
          </div>
          <div>
            <MapPin size={20} />
            <span>{property.propertyType || "Not specified"}</span>
          </div>
        </div>
      </section>

      {/* Rental Information */}
      <section className="admin-review-card">
        <h2>Rental Information</h2>
        <div className="admin-review-info-grid">
          <div>
            <span>Monthly Rent</span>
            <strong>
              ₹{Number(property.monthlyRent || 0).toLocaleString("en-IN")}
            </strong>
          </div>
          <div>
            <span>Security Deposit</span>
            <strong>
              ₹{Number(property.securityDeposit || 0).toLocaleString("en-IN")}
            </strong>
          </div>
          <div>
            <span>Maintenance</span>
            <strong>
              ₹{Number(property.maintenanceCharge || 0).toLocaleString("en-IN")}
            </strong>
          </div>
          <div>
            <span>Furnishing</span>
            <strong>{property.furnishing || "Not specified"}</strong>
          </div>
          <div>
            <span>Parking</span>
            <strong>{property.parking || "Not specified"}</strong>
          </div>
          <div>
            <span>Availability</span>
            <strong>{property.availabilityStatus || "Not specified"}</strong>
          </div>
        </div>
      </section>

      {/* Address & Map */}
      <section className="admin-review-card">
        <h2>Property Address &amp; Map</h2>
        <div className="admin-review-address">
          {[
            address.houseNumber,
            address.street,
            address.area,
            address.landmark,
            address.villageOrTown,
            address.city,
            address.district,
            address.state,
            address.pinCode,
            address.country,
          ]
            .filter(Boolean)
            .join(", ") || "Address not available"}
        </div>

        <PropertyMap
          latitude={location.latitude ?? property.latitude}
          longitude={location.longitude ?? property.longitude}
          title={property.title}
        />
      </section>

      {/* Owner Information */}
      <section className="admin-review-card">
        <h2>Owner Information</h2>
        <div className="admin-review-owner-info">
          <p>
            <User size={18} />
            <strong>{ownerName}</strong>
          </p>
          <p>
            <Phone size={18} />
            {ownerPhone}
          </p>
          <p>
            <Mail size={18} />
            {ownerEmail}
          </p>
          {property.ownerAlternatePhone && (
            <p>
              <Phone size={18} />
              {property.ownerAlternatePhone}
              <span> (Alternate)</span>
            </p>
          )}
        </div>
      </section>

      {/* Admin Actions */}
      {approvalStatus === "pending" && (
        <section className="admin-review-actions">
          <h2>Review Decision</h2>
          <p>Verify the submitted information before making your decision.</p>

          <div>
            <button
              type="button"
              className="admin-approve-button"
              disabled={processing}
              onClick={() => setPendingAction("approve")}
            >
              <CheckCircle size={18} />
              Approve Property
            </button>

            <button
              type="button"
              className="admin-reject-button"
              disabled={processing}
              onClick={() => setPendingAction("reject")}
            >
              <XCircle size={18} />
              Reject Property
            </button>
          </div>
        </section>
      )}

      <ConfirmModal
        open={Boolean(pendingAction)}
        title={
          pendingAction === "approve" ? "Approve Property" : "Reject Property"
        }
        message={
          pendingAction === "approve"
            ? `Approve "${property.title}" and publish it to RentNest?`
            : `Provide a rejection reason for "${property.title}".`
        }
        confirmLabel={pendingAction === "approve" ? "Approve" : "Reject"}
        variant={pendingAction === "approve" ? "primary" : "danger"}
        requireInput={pendingAction === "reject"}
        inputLabel="Rejection Reason *"
        inputPlaceholder="Explain what the owner needs to fix..."
        loading={processing}
        onCancel={() => setPendingAction(null)}
        onConfirm={executeApproval}
      />
    </div>
  );
}

export default AdminPropertyReview;
