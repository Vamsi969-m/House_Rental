import api from "../services/api";
import { useEffect, useState } from "react";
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
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

function OwnerDashboard() {
  const { token } = useAuth();

  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMyProperties = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        "http://localhost:5000/api/properties/my-properties",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to load properties."
        );
      }

      setProperties(
        Array.isArray(data)
          ? data
          : data.properties || []
      );

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchMyProperties();
    }
  }, [token]);

  const deleteProperty = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this property?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/properties/${id}`);

      setProperties((previous) =>
        previous.filter((property) => property._id !== id)
      );

    } catch (err) {
      alert(
        err.response?.data?.message ||
        err.message ||
        "Unable to delete property."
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
      title: "Pending",
      value: pendingProperties,
      icon: Clock,
      color: "orange",
    },
    {
      title: "Rented",
      value: rentedProperties,
      icon: Home,
      color: "purple",
    },
  ];

  return (
    <main className="owner-dashboard">

      <div className="container">

        {/* Header */}

        <div className="dashboard-header">

          <div>
            <h1>Owner Dashboard</h1>

            <p>
              Manage your properties and rental listings.
            </p>
          </div>

          <div className="dashboard-actions">

            <button
              className="btn btn-outline"
              onClick={fetchMyProperties}
            >
              <RefreshCw size={17} />
              Refresh
            </button>

            <Link
              to="/owner/add-property"
              className="btn btn-primary"
            >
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

        {/* Property Management */}

        <section className="dashboard-section">

          <div className="dashboard-section-header">

            <div>
              <h2>My Properties</h2>
              <p>View and manage your submitted listings.</p>
            </div>

            <span className="property-count">
              {totalProperties} Properties
            </span>

          </div>

          {loading ? (
            <div className="dashboard-message">
              Loading your properties...
            </div>
          ) : error ? (
            <div className="dashboard-error">
              {error}
            </div>
          ) : properties.length === 0 ? (
            <div className="dashboard-empty">

              <Building2 size={45} />

              <h3>No Properties Found</h3>

              <p>
                You haven't added any rental properties yet.
              </p>

              <Link
                to="/owner/add-property"
                className="btn btn-primary"
              >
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
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>

                  {properties.map((property) => {

                    const coverImage =
                      property.images?.find(
                        (image) => image.isCover
                      )?.url ||
                      property.images?.[0]?.url ||
                      "https://placehold.co/100x80?text=Property";

                    return (
                      <tr key={property._id}>

                        <td>
                          <div className="dashboard-property">

                            <img
                              src={coverImage}
                              alt={property.title}
                            />

                            <div>
                              <strong>{property.title}</strong>
                              <span>{property.propertyType}</span>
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
                            {Number(
                              property.monthlyRent || 0
                            ).toLocaleString("en-IN")}
                          </strong>
                        </td>

                        <td>
                          <span
                            className={`status-badge ${
                              property.approvalStatus?.toLowerCase()
                            }`}
                          >
                            {property.approvalStatus}
                          </span>
                        </td>

                        <td>
                          <span className="availability-text">
                            {property.availabilityStatus}
                          </span>
                        </td>

                        <td>
                          <div className="table-actions">

                            <Link
                              to={`/owner/edit-property/${property._id}`}
                              className="table-action edit"
                              title="Edit property"
                            >
                              <Pencil size={17} />
                            </Link>

                            <button
                              className="table-action delete"
                              title="Delete property"
                              onClick={() =>
                                deleteProperty(property._id)
                              }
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

      </div>

    </main>
  );
}

export default OwnerDashboard;
