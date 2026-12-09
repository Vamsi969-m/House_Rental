import { useState } from "react";
import { Flag } from "lucide-react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { useNavigate } from "react-router-dom";

function ReportProperty({ propertyId }) {
  const { isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [reason, setReason] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isAuthenticated) {
      toast.info("Please login to report a listing.");
      navigate("/login");
      return;
    }

    if (!reason) {
      toast.error("Please select a report reason.");
      return;
    }

    try {
      setLoading(true);

      await api.post("/reports", {
        propertyId,
        reason,
        description,
      });

      toast.success("Your report has been submitted for admin review.");
      setReason("");
      setDescription("");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to submit your report."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="report-property">
      <h3>
        <Flag size={19} />
        Report this Property
      </h3>

      <form onSubmit={handleSubmit}>
        <label htmlFor="reportReason">Reason for reporting</label>

        <select
          id="reportReason"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          required
        >
          <option value="">Select a reason</option>
          <option value="fake-listing">Fake Property Listing</option>
          <option value="incorrect-information">Incorrect Information</option>
          <option value="scam">Potential Scam</option>
          <option value="duplicate">Duplicate Listing</option>
          <option value="inappropriate-content">Inappropriate Content</option>
          <option value="other">Other</option>
        </select>

        <label htmlFor="reportDescription">Additional Details</label>

        <textarea
          id="reportDescription"
          rows="4"
          maxLength="1000"
          placeholder="Explain why you are reporting this property..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <button type="submit" disabled={loading}>
          {loading ? "Submitting..." : "Submit Report"}
        </button>
      </form>
    </div>
  );
}

export default ReportProperty;
