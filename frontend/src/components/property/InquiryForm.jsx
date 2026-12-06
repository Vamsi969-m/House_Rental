import { useState } from "react";
import { Send } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

function InquiryForm({ propertyId }) {
  const { isAuthenticated, user } = useAuth();
  const [message, setMessage] = useState(
    "Hello, I am interested in this property. Please share visiting details."
  );
  const [phone, setPhone] = useState(user?.phone || "");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  if (!isAuthenticated) {
    return (
      <section className="details-section inquiry-card">
        <h2>Send an Inquiry</h2>
        <p className="property-description">
          Sign in to message the owner. Your note is saved in their dashboard.
        </p>
        <Link to="/login" className="btn btn-primary">
          Login to inquire
        </Link>
      </section>
    );
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setSending(true);
      setError("");
      setStatus("");
      await api.post("/inquiries", { propertyId, message, phone });
      setStatus("Your inquiry was sent to the owner.");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to send inquiry.");
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="details-section inquiry-card">
      <h2>Send an Inquiry</h2>
      <form className="inquiry-form" onSubmit={handleSubmit}>
        <label htmlFor="inquiry-phone">Your phone</label>
        <input
          id="inquiry-phone"
          className="form-control"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
        />
        <label htmlFor="inquiry-message">Message</label>
        <textarea
          id="inquiry-message"
          className="form-control"
          rows="4"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          required
        />
        {error && <p className="location-error">{error}</p>}
        {status && <p className="auth-success">{status}</p>}
        <button className="btn btn-primary" type="submit" disabled={sending}>
          <Send size={16} />
          {sending ? "Sending..." : "Send to owner"}
        </button>
      </form>
    </section>
  );
}

export default InquiryForm;
