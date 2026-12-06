
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  Phone,
  Lock,
  Building2,
  Home,
  UserPlus,
  Eye,
  EyeOff,
} from "lucide-react";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    role: "user",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      !formData.fullName.trim() ||
      !formData.email.trim() ||
      !formData.phone.trim() ||
      !formData.password
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!/^\d{10}$/.test(formData.phone)) {
      setError("Enter a valid 10-digit Indian mobile number.");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fullName: formData.fullName.trim(),
            email: formData.email.trim().toLowerCase(),
            phone: formData.phone.trim(),
            password: formData.password,
            role: formData.role,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Registration failed."
        );
      }

      setSuccess("Account created successfully!");

      // Registration returns a JWT token.
      // Save it for the authentication step.
      localStorage.setItem("token", data.token);
      localStorage.setItem(
        "user",
        JSON.stringify(data.user)
      );

      setTimeout(() => {
        navigate(
          data.user.role === "owner"
            ? "/owner/dashboard"
            : "/"
        );
      }, 1000);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">

      <div className="auth-container">

        {/* Left Side Information */}

        <div className="auth-information">

          <div className="auth-brand">
            <Building2 size={30} />
            <h2>
              Rent<span>Nest</span>
            </h2>
          </div>

          <h1>Find Your Place. Start Your Journey.</h1>

          <p>
            Create your RentNest account to explore rental
            properties or list your property for potential tenants.
          </p>

          <div className="auth-benefit">
            <Home size={20} />
            <span>Discover rental homes easily</span>
          </div>

          <div className="auth-benefit">
            <Building2 size={20} />
            <span>List and manage your properties</span>
          </div>

          <div className="auth-benefit">
            <UserPlus size={20} />
            <span>Connect directly with property owners</span>
          </div>

        </div>

        {/* Registration Form */}

        <div className="auth-form-container">

          <div className="auth-form-heading">
            <h2>Create Your Account</h2>
            <p>Enter your information to get started.</p>
          </div>

          {error && (
            <div className="auth-error">
              {error}
            </div>
          )}

          {success && (
            <div className="auth-success">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit}>

            {/* Full Name */}

            <div className="form-group">
              <label>Full Name</label>

              <div className="auth-input-wrapper">
                <User size={19} />

                <input
                  type="text"
                  name="fullName"
                  placeholder="Enter your full name"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {/* Email */}

            <div className="form-group">
              <label>Email Address</label>

              <div className="auth-input-wrapper">
                <Mail size={19} />

                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {/* Phone */}

            <div className="form-group">
              <label>Mobile Number</label>

              <div className="auth-input-wrapper">
                <Phone size={19} />

                <input
                  type="tel"
                  name="phone"
                  placeholder="10-digit mobile number"
                  value={formData.phone}
                  onChange={handleChange}
                  maxLength={10}
                  required
                />
              </div>
            </div>

            {/* Account Type */}

            <div className="form-group">
              <label>Select Account Type</label>

              <div className="account-type-options">

                <button
                  type="button"
                  className={
                    formData.role === "user"
                      ? "account-type-card selected"
                      : "account-type-card"
                  }
                  onClick={() =>
                    setFormData((previous) => ({
                      ...previous,
                      role: "user",
                    }))
                  }
                >
                  <User size={22} />
                  <strong>Tenant</strong>
                  <span>Find rental homes</span>
                </button>

                <button
                  type="button"
                  className={
                    formData.role === "owner"
                      ? "account-type-card selected"
                      : "account-type-card"
                  }
                  onClick={() =>
                    setFormData((previous) => ({
                      ...previous,
                      role: "owner",
                    }))
                  }
                >
                  <Building2 size={22} />
                  <strong>Owner</strong>
                  <span>List your properties</span>
                </button>

              </div>
            </div>

            {/* Password */}

            <div className="form-group">
              <label>Password</label>

              <div className="auth-input-wrapper">
                <Lock size={19} />

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                >
                  {showPassword
                    ? <EyeOff size={19} />
                    : <Eye size={19} />}
                </button>
              </div>
            </div>

            {/* Confirm Password */}

            <div className="form-group">
              <label>Confirm Password</label>

              <div className="auth-input-wrapper">
                <Lock size={19} />

                <input
                  type={
                    showConfirmPassword
                      ? "text"
                      : "password"
                  }
                  name="confirmPassword"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowConfirmPassword(
                      !showConfirmPassword
                    )
                  }
                >
                  {showConfirmPassword
                    ? <EyeOff size={19} />
                    : <Eye size={19} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary auth-submit"
              disabled={loading}
            >
              {loading
                ? "Creating Account..."
                : "Create Account"}

              <UserPlus size={18} />
            </button>

          </form>

          <p className="auth-switch">
            Already have an account?
            <Link to="/login"> Login</Link>
          </p>

        </div>
      </div>
    </main>
  );
}

export default Register;
