import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function Profile() {
  const { user, updateUser } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [sent, setSent] = useState([]);

  useEffect(() => {
    const loadSent = async () => {
      try {
        const response = await api.get("/inquiries/sent");
        setSent(response.data.inquiries || []);
      } catch {
        setSent([]);
      }
    };

    loadSent();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setSaving(true);
      setError("");
      setMessage("");
      const response = await api.put("/auth/profile", { fullName, phone });
      updateUser({ ...user, ...response.data.user });
      setMessage("Profile saved.");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="profile-page container">
      <div className="profile-grid">
        <section className="panel">
          <p className="eyebrow">Account</p>
          <h1>Your profile</h1>
          <p className="muted">
            Signed in as {user?.email}. Role: {user?.role}.
          </p>
          <form className="profile-form" onSubmit={handleSubmit}>
            <label htmlFor="profile-name">Full name</label>
            <input
              id="profile-name"
              className="form-control"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              required
            />
            <label htmlFor="profile-phone">Phone</label>
            <input
              id="profile-phone"
              className="form-control"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              required
            />
            {error && <p className="location-error">{error}</p>}
            {message && <p className="auth-success">{message}</p>}
            <button className="btn btn-primary" type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save profile"}
            </button>
          </form>
        </section>

        <section className="panel">
          <h2>Inquiries you sent</h2>
          {sent.length === 0 ? (
            <p className="muted">You have not contacted an owner yet.</p>
          ) : (
            <ul className="simple-list">
              {sent.map((inquiry) => (
                <li key={inquiry._id}>
                  <strong>{inquiry.property?.title || "Property"}</strong>
                  <span>{inquiry.message}</span>
                  <small>{inquiry.status}</small>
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
