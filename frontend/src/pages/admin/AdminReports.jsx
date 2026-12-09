import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import { useToast } from "../../context/ToastContext";

function AdminReports() {
  const toast = useToast();
  const [reports, setReports] = useState([]);
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadReports = useCallback(async (nextStatus) => {
    try {
      setLoading(true);
      setError("");
      const response = await api.get("/reports", {
        params: { status: nextStatus },
      });
      setReports(response.data.reports || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load reports.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReports(status);
  }, [loadReports, status]);

  const updateStatus = async (id, nextStatus) => {
    try {
      await api.patch(`/reports/${id}`, { status: nextStatus });
      toast.success(`Report marked as ${nextStatus}.`);
      await loadReports(status);
    } catch (err) {
      const msg = err.response?.data?.message || "Unable to update report.";
      setError(msg);
      toast.error(msg);
    }
  };

  return (
    <main className="admin-dashboard container">
      <div className="admin-dashboard-header">
        <div>
          <h1>Listing Reports</h1>
          <p>Review reports submitted by signed-in users.</p>
        </div>
        <Link to="/admin/dashboard" className="btn btn-outline">
          Back to Dashboard
        </Link>
      </div>

      <div className="admin-filter-buttons">
        {["all", "Pending", "Reviewed", "Resolved"].map((item) => (
          <button
            key={item}
            type="button"
            className={`admin-filter ${status === item ? "active" : ""}`}
            onClick={() => setStatus(item)}
          >
            {item === "all" ? "All" : item}
          </button>
        ))}
      </div>

      {error && <p className="admin-error">{error}</p>}
      {loading ? (
        <p className="admin-loading">Loading reports...</p>
      ) : reports.length === 0 ? (
        <div className="admin-empty">
          <h3>No reports in this view</h3>
        </div>
      ) : (
        <div className="report-list">
          {reports.map((report) => (
            <article className="report-card" key={report._id}>
              <div>
                <h3>{report.property?.title || "Removed listing"}</h3>
                <p>
                  {report.reason} · <strong>{report.status}</strong>
                </p>
                {report.description && <p>{report.description}</p>}
                <small>
                  Reported by {report.reporter?.fullName || "User"} ·{" "}
                  {new Date(report.createdAt).toLocaleString("en-IN")}
                </small>
              </div>
              <div className="report-actions">
                {report.property?._id && (
                  <Link to={`/admin/properties/${report.property._id}/review`}>
                    Review listing
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => updateStatus(report._id, "Reviewed")}
                >
                  Mark reviewed
                </button>
                <button
                  type="button"
                  onClick={() => updateStatus(report._id, "Resolved")}
                >
                  Resolve
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

export default AdminReports;
