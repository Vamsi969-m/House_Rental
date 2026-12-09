import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import GoogleAuthButton from "../../components/auth/GoogleAuthButton";

import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Building2,
  Home,
  LogIn,
} from "lucide-react";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const toast = useToast();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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

    if (!formData.email.trim() || !formData.password) {
      setError("Please enter your email and password.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setLoading(true);

      const loggedInUser = await login(
        formData.email.trim().toLowerCase(),
        formData.password
      );

      toast.success(`Welcome back, ${loggedInUser.fullName}!`);

      if (loggedInUser.role === "admin") {
        navigate("/admin/dashboard");
      } else if (loggedInUser.role === "owner") {
        navigate("/owner/dashboard");
      } else {
        navigate("/");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-container">
        {/* Left information section */}
        <div className="auth-information">
          <div className="auth-brand">
            <Building2 size={30} />
            <h2>
              Rent<span>Nest</span>
            </h2>
          </div>

          <h1>Welcome Back to RentNest!</h1>

          <p>
            Log in to explore verified rental homes, manage your property
            listings, and connect directly with tenants or owners.
          </p>

          <div className="auth-benefit">
            <Home size={20} />
            <span>Explore available rental properties</span>
          </div>

          <div className="auth-benefit">
            <Building2 size={20} />
            <span>Manage your property listings &amp; inquiries</span>
          </div>

          <div className="auth-benefit">
            <LogIn size={20} />
            <span>Access your Tenant, Owner, or Admin dashboard</span>
          </div>
        </div>

        {/* Login form */}
        <div className="auth-form-container">
          <div className="auth-form-heading">
            <h2>Login to Your Account</h2>
            <p>Sign in with Google or your registered email and password.</p>
          </div>

          {error && <div className="auth-error">{error}</div>}

          <GoogleAuthButton
            text="signin_with"
            onError={(msg) => setError(msg)}
          />

          <div className="auth-divider">
            <span>or sign in with email</span>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Email */}
            <div className="form-group">
              <label htmlFor="login-email">Email Address</label>
              <div className="auth-input-wrapper">
                <Mail size={19} />
                <input
                  id="login-email"
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className="form-group">
              <label htmlFor="login-password">Password</label>
              <div className="auth-input-wrapper">
                <Lock size={19} />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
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

            <button
              type="submit"
              className="btn btn-primary auth-submit"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login"}
              <LogIn size={18} />
            </button>
          </form>

          <p className="auth-switch">
            Don't have an account?
            <Link to="/register"> Create Account</Link>
          </p>
        </div>
      </div>
    </main>
  );
}

export default Login;
