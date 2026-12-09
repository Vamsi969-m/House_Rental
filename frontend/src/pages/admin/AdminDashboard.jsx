import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Building2,
  CheckCircle,
  Clock,
  XCircle,
  Eye,
  RefreshCw,
  Trash2,
  Flag,
  Users,
} from "lucide-react";

import api from "../../services/api";
import { useToast } from "../../context/ToastContext";
import ConfirmModal from "../../components/common/ConfirmModal";

function AdminDashboard() {
  const toast = useToast();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState(null);
  const [filter, setFilter] = useState("all");
  const [modalAction, setModalAction] = useState(null);

  const fetchProperties = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/properties/admin/all");
      const data = response.data;
      setProperties(Array.isArray(data) ? data : data.properties || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load properties."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  const executeModalAction = async (reason) => {
    if (!modalAction) return;
    const { propertyId, action } = modalAction;

    try {
      setProcessingId(propertyId);

      if (action === "delete") {
        await api.delete(`/properties/admin/${propertyId}`);
        toast.success("Property deleted by admin.");
      } else {
        await api.patch(
          `/properties/admin/${propertyId}/${action}`,
          action === "reject" ? { rejectionReason: reason } : undefined
        );
        toast.success(
          `Property ${action === "approve" ? "approved" : "rejected"} successfully.`
        );
      }

      setModalAction(null);
      await fetchProperties();
    } catch (err) {
      toast.error(
        err.response?.data?.message || `Unable to ${action} property.`
      );
    } finally {
      setProcessingId(null);
    }
  };

  const getStatus = (property) =>
    (property.approvalStatus || property.status || "pending").toLowerCase();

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
      : properties.filter((property) => getStatus(property) === filter);

  if (loading) {
    return (
      <div className="container admin-loading">Loading admin dashboard...</div>
    );
  }

  return (
    <div className="admin-dashboard container">
      <div className="admin-dashboard-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Review, moderate, and manage rental property listings.</p>
        </div>

        <div className="admin-dashboard-actions">
          <Link to="/admin/users" className="btn btn-primary">
            <Users size={17} />
            Manage Users
          </Link>

          <Link to="/admin/reports" className="btn btn-outline">
            <Flag size={17} />
            View Reports
          </Link>

          <button
            type="button"
            className="btn btn-outline"
            onClick={fetchProperties}
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>
      </div>

      {error && <div className="admin-error">{error}</div>}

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
          <div className="admin-empty">No properties found.</div>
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
                              property.images?.find((image) => image.isCover)
                                ?.url ||
                              property.images?.[0]?.url ||
                              "https://placehold.co/100x80?text=Property"
                            }
                            alt={property.title}
                          />
                          <div>
                            <strong>{property.title}</strong>
                            <span>
                              {property.address?.city || "Unknown location"}
                              {property.isReported ? " · Reported" : ""}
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
                        ₹{Number(property.monthlyRent || 0).toLocaleString("en-IN")}
                      </td>

                      <td>
                        <span className={`admin-status ${status}`}>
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
                            Review
                          </Link>

                          {status !== "approved" && (
                            <button
                              type="button"
                              className="admin-approve-button"
                              disabled={processingId === propertyId}
                              onClick={() =>
                                setModalAction({
                                  propertyId,
                                  title: property.title,
                                  action: "approve",
                                })
                              }
                            >
                              Approve
                            </button>
                          )}

                          {status !== "rejected" && (
                            <button
                              type="button"
                              className="admin-reject-button"
                              disabled={processingId === propertyId}
                              onClick={() =>
                                setModalAction({
                                  propertyId,
                                  title: property.title,
                                  action: "reject",
                                })
                              }
                            >
                              Reject
                            </button>
                          )}

                          <button
                            type="button"
                            className="admin-delete-button"
                            disabled={processingId === propertyId}
                            onClick={() =>
                              setModalAction({
                                propertyId,
                                title: property.title,
                                action: "delete",
                              })
                            }
                            title="Delete property"
                          >
                            <Trash2 size={15} />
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
      </div>

      <ConfirmModal
        open={Boolean(modalAction)}
        title={
          modalAction?.action === "approve"
            ? "Approve Property"
            : modalAction?.action === "reject"
            ? "Reject Property"
            : "Delete Property"
        }
        message={
          modalAction?.action === "approve"
            ? `Approve "${modalAction?.title}" so it becomes publicly visible on RentNest?`
            : modalAction?.action === "reject"
            ? `Provide a clear reason for rejecting "${modalAction?.title}".`
            : `Permanently delete "${modalAction?.title}" and its associated data?`
        }
        confirmLabel={
          modalAction?.action === "approve"
            ? "Approve"
            : modalAction?.action === "reject"
            ? "Reject Property"
            : "Delete Property"
        }
        variant={modalAction?.action === "approve" ? "primary" : "danger"}
        requireInput={modalAction?.action === "reject"}
        inputLabel="Rejection Reason *"
        inputPlaceholder="e.g. Blurry photos, incomplete address, or incorrect pricing..."
        loading={Boolean(processingId)}
        onCancel={() => setModalAction(null)}
        onConfirm={executeModalAction}
      />
    </div>
  );
}

export default AdminDashboard;
