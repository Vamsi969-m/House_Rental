import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ShieldCheck, PhoneCall, MessageSquare, User } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

function Profile() {
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const [searchParams] = useSearchParams();
  const [fullName, setFullName] = useState(user?.fullName || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [sent, setSent] = useState([]);
  const [loadingSent, setLoadingSent] = useState(true);

  useEffect(() => {
    setFullName(user?.fullName || "");
    setPhone(user?.phone || "");
  }, [user]);

  useEffect(() => {
    let active = true;
    const loadSent = async () => {
      try {
        setLoadingSent(true);
        const response = await api.get("/inquiries/sent");
        if (active) setSent(response.data.inquiries || []);
      } catch {
        if (active) setSent([]);
      } finally {
        if (active) setLoadingSent(false);
      }
    };

    loadSent();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!fullName.trim()) {
      setError("Full name is required.");
      return;
    }

    if (!/^\d{10}$/.test(phone.trim())) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    try {
      setSaving(true);
      const response = await api.put("/auth/profile", {
        fullName: fullName.trim(),
        phone: phone.trim(),
      });
      updateUser({ ...user, ...response.data.user });
      setMessage("Profile saved successfully.");
      toast.success("Profile updated.");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const needsPhoneCompletion =
    searchParams.get("complete") === "1" || !user?.phone;

  return (
    <main className="profile-page container">
      <div className="profile-grid">
        <section className="panel">
          <p className="eyebrow">ACCOUNT SETTINGS</p>
          <div className="profile-header-row">
            {user?.profilePhoto ? (
              <img
                src={user.profilePhoto}
                alt={user.fullName}
                className="profile-avatar-img"
              />
            ) : (
              <div className="profile-avatar-fallback">
                <User size={24} />
              </div>
            )}
            <div>
              <h1>Your Profile</h1>
              <p className="muted">
                {user?.email} ·{" "}
                <span className={`role-badge ${user?.role}`}>
                  {user?.role}
                </span>
                {user?.isVerified && (
                  <span className="verified-pill">
                    <ShieldCheck size={14} /> Verified
                  </span>
                )}
              </p>
            </div>
          </div>

          {needsPhoneCompletion && (
            <div className="profile-notice">
              <PhoneCall size={18} />
              <span>
                Add your 10-digit mobile number so owners or tenants can reach
                you directly.
              </span>
            </div>
          )}

          <form className="profile-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="profile-name">Full Name</label>
              <input
                id="profile-name"
                className="form-control"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="profile-phone">Mobile Number (10 digits)</label>
              <input
                id="profile-phone"
                type="tel"
                maxLength={10}
                className="form-control"
                placeholder="Enter 10-digit mobile number"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                required
              />
            </div>

            {error && <p className="location-error">{error}</p>}
            {message && <p className="auth-success">{message}</p>}

            <button className="btn btn-primary" type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Profile"}
            </button>
          </form>
        </section>

        <section className="panel">
          <div className="panel-heading-row">
            <h2>
              <MessageSquare size={20} /> Sent Inquiries
            </h2>
            <span className="property-count">{sent.length}</span>
          </div>

          {loadingSent ? (
            <p className="muted">Loading your inquiries...</p>
          ) : sent.length === 0 ? (
            <div className="profile-empty-inquiries">
              <p className="muted">You have not contacted an owner yet.</p>
              <Link to="/properties" className="btn btn-outline">
                Explore Properties
              </Link>
            </div>
          ) : (
            <ul className="simple-list">
              {sent.map((inquiry) => (
                <li key={inquiry._id} className="inquiry-list-item">
                  <div className="inquiry-list-top">
                    {inquiry.property?._id ? (
                      <Link to={`/properties/${inquiry.property._id}`}>
                        <strong>{inquiry.property.title}</strong>
                      </Link>
                    ) : (
                      <strong>Property</strong>
                    )}
                    <span className={`inquiry-status ${inquiry.status?.toLowerCase()}`}>
                      {inquiry.status}
                    </span>
                  </div>
                  <p>{inquiry.message}</p>
                  <small>
                    {inquiry.property?.address?.city
                      ? `${inquiry.property.address.city} · `
                      : ""}
                    {new Date(inquiry.createdAt).toLocaleDateString("en-IN")}
                  </small>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}

export default Profile;
