import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import GoogleAuthButton from "../../components/auth/GoogleAuthButton";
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
  const { register } = useAuth();
  const toast = useToast();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    role: "user",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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
      setError("Enter a valid 10-digit mobile number.");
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

      const newUser = await register({
        fullName: formData.fullName.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        password: formData.password,
        role: formData.role,
      });

      setSuccess("Account created successfully!");
      toast.success("Account created successfully!");

      navigate(newUser.role === "owner" ? "/owner/dashboard" : "/");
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
            Create your RentNest account to explore rental properties or list
            your property for potential tenants.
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
            <p>Choose your role and continue with Google or email.</p>
          </div>

          {error && <div className="auth-error">{error}</div>}
          {success && <div className="auth-success">{success}</div>}

          {/* Account Type (shared by Google & Email registration) */}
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

          <GoogleAuthButton
            role={formData.role}
            text="signup_with"
            onError={(msg) => setError(msg)}
          />

          <div className="auth-divider">
            <span>or register with email</span>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="reg-name">Full Name</label>
              <div className="auth-input-wrapper">
                <User size={19} />
                <input
                  id="reg-name"
                  type="text"
                  name="fullName"
                  placeholder="Enter your full name"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="reg-email">Email Address</label>
              <div className="auth-input-wrapper">
                <Mail size={19} />
                <input
                  id="reg-email"
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="reg-phone">Mobile Number</label>
              <div className="auth-input-wrapper">
                <Phone size={19} />
                <input
                  id="reg-phone"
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

            <div className="form-group">
              <label htmlFor="reg-password">Password</label>
              <div className="auth-input-wrapper">
                <Lock size={19} />
                <input
                  id="reg-password"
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
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="reg-confirm-password">Confirm Password</label>
              <div className="auth-input-wrapper">
                <Lock size={19} />
                <input
                  id="reg-confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary auth-submit"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Account"}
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
