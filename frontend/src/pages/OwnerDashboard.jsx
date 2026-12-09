import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Building2,
  CheckCircle,
  Clock,
  Home,
  Plus,
  Pencil,
  Trash2,
  MapPin,
  IndianRupee,
  RefreshCw,
  MessageSquare,
  Eye,
  Phone,
  Mail,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import ConfirmModal from "../components/common/ConfirmModal";

function OwnerDashboard() {
  const { token } = useAuth();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState("properties");
  const [properties, setProperties] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [propRes, inqRes] = await Promise.all([
        api.get("/properties/my-properties"),
        api.get("/inquiries/received").catch(() => ({ data: { inquiries: [] } })),
      ]);

      const propData = propRes.data;
      setProperties(
        Array.isArray(propData) ? propData : propData.properties || []
      );
      setInquiries(inqRes.data?.inquiries || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      loadDashboard();
    }
  }, [token, loadDashboard]);

  const confirmDeleteProperty = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await api.delete(`/properties/${deleteTarget._id}`);
      setProperties((previous) =>
        previous.filter((property) => property._id !== deleteTarget._id)
      );
      toast.success("Property deleted successfully.");
      setDeleteTarget(null);
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          err.message ||
          "Unable to delete property."
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleAvailabilityChange = async (propertyId, availabilityStatus) => {
    try {
      await api.patch(`/properties/${propertyId}/status`, {
        availabilityStatus,
      });
      setProperties((previous) =>
        previous.map((item) =>
          item._id === propertyId ? { ...item, availabilityStatus } : item
        )
      );
      toast.success(`Availability updated to ${availabilityStatus}.`);
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Unable to update availability status."
      );
    }
  };

  const handleInquiryStatusChange = async (inquiryId, status) => {
    try {
      await api.patch(`/inquiries/${inquiryId}`, { status });
      setInquiries((previous) =>
        previous.map((inq) =>
          inq._id === inquiryId ? { ...inq, status } : inq
        )
      );
      toast.success(`Inquiry marked as ${status}.`);
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Unable to update inquiry status."
      );
    }
  };

  const totalProperties = properties.length;
  const approvedProperties = properties.filter(
    (property) => property.approvalStatus === "Approved"
  ).length;
  const pendingProperties = properties.filter(
    (property) => property.approvalStatus === "Pending"
  ).length;
  const rentedProperties = properties.filter(
    (property) => property.availabilityStatus === "Rented"
  ).length;
  const newInquiriesCount = inquiries.filter(
    (inq) => inq.status === "New"
  ).length;

  const stats = [
    {
      title: "Total Properties",
      value: totalProperties,
      icon: Building2,
      color: "blue",
    },
    {
      title: "Approved",
      value: approvedProperties,
      icon: CheckCircle,
      color: "green",
    },
    {
      title: "Pending Review",
      value: pendingProperties,
      icon: Clock,
      color: "orange",
    },
    {
      title: "Rented Out",
      value: rentedProperties,
      icon: Home,
      color: "purple",
    },
  ];

  return (
    <main className="owner-dashboard">
      <div className="container">
        <div className="dashboard-header">
          <div>
            <h1>Owner Dashboard</h1>
            <p>Manage your properties, availability, and tenant inquiries.</p>
          </div>

          <div className="dashboard-actions">
            <button
              type="button"
              className="btn btn-outline"
              onClick={loadDashboard}
              disabled={loading}
            >
              <RefreshCw size={17} />
              Refresh
            </button>

            <Link to="/owner/add-property" className="btn btn-primary">
              <Plus size={18} />
              Add Property
            </Link>
          </div>
        </div>

        {/* Statistics */}
        <div className="dashboard-stats">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div className="dashboard-stat-card" key={stat.title}>
                <div className={`stat-icon ${stat.color}`}>
                  <Icon size={24} />
                </div>
                <div>
                  <p>{stat.title}</p>
                  <h2>{stat.value}</h2>
                </div>
              </div>
            );
          })}
        </div>

        {/* Tabs */}
        <div className="dashboard-tabs">
          <button
            type="button"
            className={`dashboard-tab ${activeTab === "properties" ? "active" : ""}`}
            onClick={() => setActiveTab("properties")}
          >
            <Building2 size={17} />
            My Properties ({totalProperties})
          </button>
          <button
            type="button"
            className={`dashboard-tab ${activeTab === "inquiries" ? "active" : ""}`}
            onClick={() => setActiveTab("inquiries")}
          >
            <MessageSquare size={17} />
            Tenant Inquiries ({inquiries.length})
            {newInquiriesCount > 0 && (
              <span className="tab-pill-badge">{newInquiriesCount} New</span>
            )}
          </button>
        </div>

        {activeTab === "properties" ? (
          <section className="dashboard-section">
            <div className="dashboard-section-header">
              <div>
                <h2>My Properties</h2>
                <p>View, edit, or update availability of your listings.</p>
              </div>
              <span className="property-count">
                {totalProperties} Properties
              </span>
            </div>

            {loading ? (
              <div className="dashboard-message">Loading your properties...</div>
            ) : error ? (
              <div className="dashboard-error">{error}</div>
            ) : properties.length === 0 ? (
              <div className="dashboard-empty">
                <Building2 size={45} />
                <h3>No Properties Found</h3>
                <p>You haven&apos;t added any rental properties yet.</p>
                <Link to="/owner/add-property" className="btn btn-primary">
                  <Plus size={18} />
                  Add Your First Property
                </Link>
              </div>
            ) : (
              <div className="property-table-wrapper">
                <table className="property-table">
                  <thead>
                    <tr>
                      <th>Property</th>
                      <th>Location</th>
                      <th>Monthly Rent</th>
                      <th>Approval</th>
                      <th>Availability</th>
                      <th>Views</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {properties.map((property) => {
                      const coverImage =
                        property.images?.find((image) => image.isCover)?.url ||
                        property.images?.[0]?.url ||
                        "https://placehold.co/100x80?text=Property";

                      return (
                        <tr key={property._id}>
                          <td>
                            <div className="dashboard-property">
                              <img src={coverImage} alt={property.title} />
                              <div>
                                <strong>{property.title}</strong>
                                <span>{property.propertyType}</span>
                                {property.approvalStatus === "Rejected" &&
                                  property.rejectionReason && (
                                    <small className="rejection-note">
                                      Reason: {property.rejectionReason}
                                    </small>
                                  )}
                              </div>
                            </div>
                          </td>

                          <td>
                            <span className="table-location">
                              <MapPin size={14} />
                              {property.address?.city || "Unknown"}
                            </span>
                          </td>

                          <td>
                            <strong>
                              <IndianRupee size={14} />
                              {Number(property.monthlyRent || 0).toLocaleString(
                                "en-IN"
                              )}
                            </strong>
                          </td>

                          <td>
                            <span
                              className={`status-badge ${property.approvalStatus?.toLowerCase()}`}
                            >
                              {property.approvalStatus}
                            </span>
                          </td>

                          <td>
                            <select
                              className="availability-select"
                              aria-label={`Availability for ${property.title}`}
                              value={property.availabilityStatus}
                              onChange={(event) =>
                                handleAvailabilityChange(
                                  property._id,
                                  event.target.value
                                )
                              }
                            >
                              <option value="Available">Available</option>
                              <option value="Reserved">Reserved</option>
                              <option value="Rented">Rented</option>
                            </select>
                          </td>

                          <td>
                            <span className="table-views">
                              <Eye size={14} /> {property.views ?? 0}
                            </span>
                          </td>

                          <td>
                            <div className="table-actions">
                              {property.approvalStatus === "Approved" && (
                                <Link
                                  to={`/properties/${property._id}`}
                                  className="table-action view"
                                  title="View public listing"
                                >
                                  <Eye size={17} />
                                </Link>
                              )}

                              <Link
                                to={`/owner/edit-property/${property._id}`}
                                className="table-action edit"
                                title="Edit property"
                              >
                                <Pencil size={17} />
                              </Link>

                              <button
                                type="button"
                                className="table-action delete"
                                title="Delete property"
                                onClick={() => setDeleteTarget(property)}
                              >
                                <Trash2 size={17} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ) : (
          <section className="dashboard-section">
            <div className="dashboard-section-header">
              <div>
                <h2>Received Inquiries</h2>
                <p>Messages from prospective tenants interested in your homes.</p>
              </div>
              <span className="property-count">
                {inquiries.length} Inquiries
              </span>
            </div>

            {loading ? (
              <div className="dashboard-message">Loading inquiries...</div>
            ) : inquiries.length === 0 ? (
              <div className="dashboard-empty">
                <MessageSquare size={45} />
                <h3>No Inquiries Yet</h3>
                <p>
                  When tenants message you on an approved listing, their
                  requests will appear here.
                </p>
              </div>
            ) : (
              <div className="inquiry-inbox-list">
                {inquiries.map((inquiry) => (
                  <article key={inquiry._id} className="inquiry-inbox-card">
                    <div className="inquiry-inbox-top">
                      <div>
                        <strong>
                          {inquiry.tenant?.fullName || "Prospective Tenant"}
                        </strong>
                        <span className="inquiry-property-ref">
                          {" "}
                          on{" "}
                          {inquiry.property?._id ? (
                            <Link to={`/properties/${inquiry.property._id}`}>
                              {inquiry.property.title}
                            </Link>
                          ) : (
                            "Property"
                          )}
                        </span>
                      </div>

                      <select
                        className={`inquiry-status-select ${inquiry.status?.toLowerCase()}`}
                        value={inquiry.status}
                        onChange={(event) =>
                          handleInquiryStatusChange(
                            inquiry._id,
                            event.target.value
                          )
                        }
                      >
                        <option value="New">New</option>
                        <option value="Read">Read</option>
                        <option value="Closed">Closed</option>
                      </select>
                    </div>

                    <p className="inquiry-inbox-message">{inquiry.message}</p>

                    <div className="inquiry-inbox-meta">
                      {(inquiry.phone || inquiry.tenant?.phone) && (
                        <a
                          href={`tel:${inquiry.phone || inquiry.tenant?.phone}`}
                        >
                          <Phone size={14} />{" "}
                          {inquiry.phone || inquiry.tenant?.phone}
                        </a>
                      )}
                      {inquiry.tenant?.email && (
                        <a href={`mailto:${inquiry.tenant.email}`}>
                          <Mail size={14} /> {inquiry.tenant.email}
                        </a>
                      )}
                      <span>
                        {new Date(inquiry.createdAt).toLocaleString("en-IN")}
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Property"
        message={`Are you sure you want to permanently delete "${deleteTarget?.title}"? This will also remove its uploaded images and inquiries.`}
        confirmLabel="Delete Property"
        variant="danger"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDeleteProperty}
      />
    </main>
  );
}

export default OwnerDashboard;
