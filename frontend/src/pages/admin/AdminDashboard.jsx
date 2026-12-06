
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Building2,
  CheckCircle,
  Clock,
  XCircle,
  Eye,
  RefreshCw,
} from "lucide-react";

import api from "../../services/api";

function AdminDashboard() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState(null);
  const [filter, setFilter] = useState("all");

  const fetchProperties = async () => {
    try {
      setLoading(true);
      setError("");

      // Expected admin API endpoint
      const response = await api.get(
        "/properties/admin/all"
      );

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

  const handleApproval = async (propertyId, action) => {
    const rejectionReason =
      action === "reject"
        ? window.prompt("Enter a reason for rejecting this property:")
        : undefined;

    if (action === "reject" && !rejectionReason?.trim()) {
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this property?`
    );

    if (!confirmed) return;

    try {
      setProcessingId(propertyId);

      await api.patch(
        `/properties/admin/${propertyId}/${action}`,
        action === "reject"
          ? { rejectionReason: rejectionReason.trim() }
          : undefined
      );

      await fetchProperties();

      alert(`Property ${action}d successfully!`);

    } catch (err) {
      alert(
        err.response?.data?.message ||
        `Unable to ${action} property.`
      );
    } finally {
      setProcessingId(null);
    }
  };

  const getStatus = (property) => {
    return (
      property.approvalStatus ||
      property.status ||
      "pending"
    ).toLowerCase();
  };

  const pendingCount = properties.filter(
    (property) => getStatus(property) === "pending"
  ).length;

  const approvedCount = properties.filter(
    (property) => getStatus(property) === "approved"
  ).length;

  const rejectedCount = properties.filter(
    (property) => getStatus(property) === "rejected"
  ).length;

  const filteredProperties =
    filter === "all"
      ? properties
      : properties.filter(
          (property) => getStatus(property) === filter
        );

  if (loading) {
    return (
      <div className="container admin-loading">
        Loading admin dashboard...
      </div>
    );
  }

  return (
    <div className="admin-dashboard container">

      <div className="admin-dashboard-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Manage and review rental property listings.</p>
        </div>

        <div className="admin-dashboard-actions">
          <Link to="/admin/users" className="btn btn-primary">
            Manage Users
          </Link>

          <button
            className="btn btn-outline"
            onClick={fetchProperties}
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>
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
            <h3>{properties.length}</h3>
            <p>Total Properties</p>
          </div>
        </div>

        <div className="admin-stat-card">
          <Clock size={25} />
          <div>
            <h3>{pendingCount}</h3>
            <p>Pending Approval</p>
          </div>
        </div>

        <div className="admin-stat-card">
          <CheckCircle size={25} />
          <div>
            <h3>{approvedCount}</h3>
            <p>Approved</p>
          </div>
        </div>

        <div className="admin-stat-card">
          <XCircle size={25} />
          <div>
            <h3>{rejectedCount}</h3>
            <p>Rejected</p>
          </div>
        </div>

      </div>

      {/* Filters */}

      <div className="admin-property-section">

        <div className="admin-section-header">
          <h2>Property Management</h2>

          <select
            className="form-control admin-filter"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">All Properties</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {filteredProperties.length === 0 ? (
          <div className="admin-empty">
            No properties found.
          </div>
        ) : (

          <div className="admin-table-wrapper">
            <table className="admin-property-table">

              <thead>
                <tr>
                  <th>Property</th>
                  <th>Owner</th>
                  <th>Monthly Rent</th>
                  <th>Approval</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {filteredProperties.map((property) => {
                  const status = getStatus(property);
                  const propertyId = property._id || property.id;

                  return (
                    <tr key={propertyId}>

                      <td>
                        <div className="admin-property-info">

                          <img
                            src={
                              property.images?.find(
                                (image) => image.isCover
                              )?.url ||
                              property.images?.[0]?.url ||
                              "https://placehold.co/100x80?text=Property"
                            }
                            alt={property.title}
                          />

                          <div>
                            <strong>{property.title}</strong>
                            <span>
                              {property.address?.city || "Unknown location"}
                            </span>
                          </div>

                        </div>
                      </td>

                      <td>
                        {property.owner?.fullName ||
                          property.ownerName ||
                          "Owner"}
                      </td>

                      <td>
                        ₹{Number(
                          property.monthlyRent || 0
                        ).toLocaleString("en-IN")}
                      </td>

                      <td>
                        <span
                          className={`admin-status ${status}`}
                        >
                          {status}
                        </span>
                      </td>

                      <td>
                        <div className="admin-actions">

                          <Link
                            to={`/admin/properties/${propertyId}/review`}
                            className="admin-view-button"
                          >
                            <Eye size={16} />
                            View
                          </Link>

                          {status === "pending" && (
                            <>
                              <button
                                className="admin-approve-button"
                                disabled={processingId === propertyId}
                                onClick={() =>
                                  handleApproval(propertyId, "approve")
                                }
                              >
                                Approve
                              </button>

                              <button
                                className="admin-reject-button"
                                disabled={processingId === propertyId}
                                onClick={() =>
                                  handleApproval(propertyId, "reject")
                                }
                              >
                                Reject
                              </button>
                            </>
                          )}

                        </div>
                      </td>

                    </tr>
                  );
                })}

              </tbody>
            </table>
          </div>

        )}

      </div>

    </div>
  );
}

export default AdminDashboard;
