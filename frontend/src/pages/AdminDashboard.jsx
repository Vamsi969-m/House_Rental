
import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle,
  XCircle,
  Trash2,
  RefreshCw,
  Building2,
  Clock,
  Eye,
} from "lucide-react";

import api from "../../services/api";

function AdminDashboard() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [processingId, setProcessingId] = useState(null);

  // Fetch all properties
  const fetchProperties = async () => {
    try {
      setLoading(true);
      setError("");

      // Change this URL if your backend uses a different route.
      const response = await api.get("/properties/admin/all");

      const data = response.data;

      setProperties(
        Array.isArray(data)
          ? data
          : data.properties || []
      );

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load properties."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  // Calculate dashboard statistics
  const stats = useMemo(() => ({
    total: properties.length,

    pending: properties.filter(
      (property) => property.approvalStatus === "pending"
    ).length,

    approved: properties.filter(
      (property) => property.approvalStatus === "approved"
    ).length,

    rejected: properties.filter(
      (property) => property.approvalStatus === "rejected"
    ).length,
  }), [properties]);

  // Filter properties
  const filteredProperties = properties.filter((property) => {
    if (filter === "all") return true;

    return property.approvalStatus === filter;
  });

  // Approve property
  const handleApprove = async (id) => {
    try {
      setProcessingId(id);

      await api.patch(`/properties/${id}/approve`);

      await fetchProperties();

      alert("Property approved successfully!");

    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to approve property."
      );
    } finally {
      setProcessingId(null);
    }
  };

  // Reject property
  const handleReject = async (id) => {
    const reason = window.prompt(
      "Enter the reason for rejecting this property:"
    );

    if (reason === null) return;

    if (!reason.trim()) {
      alert("Please provide a rejection reason.");
      return;
    }

    try {
      setProcessingId(id);

      await api.patch(`/properties/${id}/reject`, {
        rejectionReason: reason.trim(),
      });

      await fetchProperties();

      alert("Property rejected successfully!");

    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to reject property."
      );
    } finally {
      setProcessingId(null);
    }
  };

  // Delete property
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this property?"
    );

    if (!confirmed) return;

    try {
      setProcessingId(id);

      await api.delete(`/properties/${id}/admin`);

      await fetchProperties();

      alert("Property deleted successfully!");

    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to delete property."
      );
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <div className="container admin-loading">
        Loading admin dashboard...
      </div>
    );
  }

  return (
    <div className="admin-dashboard container">

      {/* Header */}

      <div className="admin-dashboard-header">

        <div>
          <h1>Admin Dashboard</h1>
          <p>
            Review and manage property listings on RentNest.
          </p>
        </div>

        <button
          className="btn btn-outline"
          onClick={fetchProperties}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>

      </div>

      {error && (
        <div className="admin-error">
          {error}
        </div>
      )}

      {/* Statistics */}

      <div className="admin-stats-grid">

        <div className="admin-stat-card">
          <Building2 size={25} />
          <div>
            <span>Total Properties</span>
            <h2>{stats.total}</h2>
          </div>
        </div>

        <div className="admin-stat-card pending-stat">
          <Clock size={25} />
          <div>
            <span>Pending</span>
            <h2>{stats.pending}</h2>
          </div>
        </div>

        <div className="admin-stat-card approved-stat">
          <CheckCircle size={25} />
          <div>
            <span>Approved</span>
            <h2>{stats.approved}</h2>
          </div>
        </div>

        <div className="admin-stat-card rejected-stat">
          <XCircle size={25} />
          <div>
            <span>Rejected</span>
            <h2>{stats.rejected}</h2>
          </div>
        </div>

      </div>

      {/* Filter Buttons */}

      <div className="admin-property-section">

        <div className="admin-section-heading">
          <h2>Property Management</h2>
        </div>

        <div className="admin-filter-buttons">

          {[
            "all",
            "pending",
            "approved",
            "rejected",
          ].map((status) => (

            <button
              key={status}
              className={
                filter === status
                  ? "admin-filter active"
                  : "admin-filter"
              }
              onClick={() => setFilter(status)}
            >
              {status.charAt(0).toUpperCase() +
                status.slice(1)}
            </button>

          ))}

        </div>

        {/* Property Cards */}

        {filteredProperties.length === 0 ? (

          <div className="admin-empty">
            <Building2 size={40} />
            <h3>No properties found</h3>
            <p>There are no listings in this category.</p>
          </div>

        ) : (

          <div className="admin-property-list">

            {filteredProperties.map((property) => {

              const image =
                property.images?.find((item) => item.isCover)?.url ||
                property.images?.[0]?.url ||
                property.images?.[0] ||
                "";

              const propertyId =
                property._id || property.id;

              const ownerName =
                property.ownerName ||
                property.owner?.fullName ||
                "Unknown Owner";

              const city =
                property.address?.city || "Unknown City";

              return (

                <div
                  className="admin-property-card"
                  key={propertyId}
                >

                  <div className="admin-property-image">
                    {image ? (
                      <img
                        src={image}
                        alt={property.title}
                      />
                    ) : (
                      <Building2 size={35} />
                    )}
                  </div>

                  <div className="admin-property-info">

                    <div className="admin-property-title-row">
                      <h3>{property.title}</h3>

                      <span
                        className={`status-badge ${
                          property.approvalStatus
                        }`}
                      >
                        {property.approvalStatus || "pending"}
                      </span>
                    </div>

                    <p>
                      {property.propertyType} · {city}
                    </p>

                    <strong>
                      ₹{Number(property.monthlyRent || 0).toLocaleString("en-IN")}
                      /month
                    </strong>

                    <span className="admin-owner-name">
                      Owner: {ownerName}
                    </span>

                    <div className="admin-property-actions">

                      <button
                        className="admin-action-button view-action"
                        onClick={() =>
                          window.open(
                            `/properties/${propertyId}`,
                            "_blank"
                          )
                        }
                      >
                        <Eye size={16} />
                        View
                      </button>

                      {property.approvalStatus !== "approved" && (
                        <button
                          className="admin-action-button approve-action"
                          disabled={processingId === propertyId}
                          onClick={() => handleApprove(propertyId)}
                        >
                          <CheckCircle size={16} />
                          Approve
                        </button>
                      )}

                      {property.approvalStatus !== "rejected" && (
                        <button
                          className="admin-action-button reject-action"
                          disabled={processingId === propertyId}
                          onClick={() => handleReject(propertyId)}
                        >
                          <XCircle size={16} />
                          Reject
                        </button>
                      )}

                      <button
                        className="admin-action-button delete-action"
                        disabled={processingId === propertyId}
                        onClick={() => handleDelete(propertyId)}
                      >
                        <Trash2 size={16} />
                        Delete
                      </button>

                    </div>

                  </div>

                </div>
              );
            })}

          </div>
        )}

      </div>

    </div>
  );
}

export default AdminDashboard;
