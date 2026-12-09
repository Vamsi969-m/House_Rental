import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Scale, Trash2, ArrowRight, Building2 } from "lucide-react";
import api from "../services/api";
import { getCompareIds, toggleCompareId } from "../utils/compare";

function Compare() {
  const [ids, setIds] = useState(() => getCompareIds());
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadCompared = async () => {
      if (ids.length === 0) {
        if (active) {
          setProperties([]);
          setLoading(false);
        }
        return;
      }

      try {
        setLoading(true);
        const results = await Promise.all(
          ids.map(async (id) => {
            try {
              const res = await api.get(`/properties/${id}`);
              return res.data.property || res.data;
            } catch {
              return null;
            }
          })
        );
        if (active) {
          setProperties(results.filter(Boolean));
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadCompared();

    return () => {
      active = false;
    };
  }, [ids]);

  const removeProperty = (id) => {
    const next = toggleCompareId(id);
    setIds(next);
    window.dispatchEvent(new Event("rentnest:compare-updated"));
  };

  const clearAll = () => {
    localStorage.removeItem("rentnest-compare");
    setIds([]);
    window.dispatchEvent(new Event("rentnest:compare-updated"));
  };

  const formatMoney = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  return (
    <main className="compare-page container">
      <div className="compare-header">
        <div>
          <span className="eyebrow">SIDE-BY-SIDE COMPARISON</span>
          <h1>Compare Properties</h1>
          <p>Compare up to 3 shortlisted homes side by side.</p>
        </div>
        {properties.length > 0 && (
          <button type="button" className="btn btn-outline" onClick={clearAll}>
            Clear All
          </button>
        )}
      </div>

      {loading ? (
        <div className="dashboard-message">Loading comparison...</div>
      ) : properties.length === 0 ? (
        <div className="dashboard-empty">
          <Scale size={44} />
          <h3>No Properties Selected</h3>
          <p>Click "Compare" on any property card to add up to 3 listings here.</p>
          <Link to="/properties" className="btn btn-primary">
            <Building2 size={18} />
            Browse Properties
          </Link>
        </div>
      ) : (
        <div className="compare-table-wrapper">
          <table className="compare-table">
            <thead>
              <tr>
                <th>Feature</th>
                {properties.map((property) => {
                  const cover =
                    property.images?.find((img) => img.isCover)?.url ||
                    property.images?.[0]?.url ||
                    "";
                  return (
                    <th key={property._id}>
                      <div className="compare-col-header">
                        {cover && (
                          <img src={cover} alt={property.title} />
                        )}
                        <strong>{property.title}</strong>
                        <div className="compare-col-actions">
                          <Link
                            to={`/properties/${property._id}`}
                            className="compare-view-link"
                          >
                            View <ArrowRight size={14} />
                          </Link>
                          <button
                            type="button"
                            className="compare-remove-btn"
                            onClick={() => removeProperty(property._id)}
                            aria-label={`Remove ${property.title}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Monthly Rent</td>
                {properties.map((p) => (
                  <td key={p._id}><strong>{formatMoney(p.monthlyRent)}</strong></td>
                ))}
              </tr>
              <tr>
                <td>Security Deposit</td>
                {properties.map((p) => (
                  <td key={p._id}>{formatMoney(p.securityDeposit)}</td>
                ))}
              </tr>
              <tr>
                <td>Maintenance</td>
                {properties.map((p) => (
                  <td key={p._id}>{formatMoney(p.maintenanceCharge)}</td>
                ))}
              </tr>
              <tr>
                <td>Location</td>
                {properties.map((p) => (
                  <td key={p._id}>
                    {[p.address?.area, p.address?.city, p.address?.state]
                      .filter(Boolean)
                      .join(", ")}
                  </td>
                ))}
              </tr>
              <tr>
                <td>Property Type</td>
                {properties.map((p) => (
                  <td key={p._id}>{p.propertyType}</td>
                ))}
              </tr>
              <tr>
                <td>Bedrooms / Bathrooms</td>
                {properties.map((p) => (
                  <td key={p._id}>
                    {p.bedrooms} Beds · {p.bathrooms} Baths
                  </td>
                ))}
              </tr>
              <tr>
                <td>Furnishing</td>
                {properties.map((p) => (
                  <td key={p._id}>{p.furnishing || "—"}</td>
                ))}
              </tr>
              <tr>
                <td>Parking</td>
                {properties.map((p) => (
                  <td key={p._id}>{p.parking || "No"}</td>
                ))}
              </tr>
              <tr>
                <td>Tenant Preference</td>
                {properties.map((p) => (
                  <td key={p._id}>{p.tenantPreference || "Any"}</td>
                ))}
              </tr>
              <tr>
                <td>Negotiable</td>
                {properties.map((p) => (
                  <td key={p._id}>{p.isNegotiable ? "Yes" : "No"}</td>
                ))}
              </tr>
              <tr>
                <td>Availability</td>
                {properties.map((p) => (
                  <td key={p._id}>{p.availabilityStatus || "Available"}</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}

export default Compare;
