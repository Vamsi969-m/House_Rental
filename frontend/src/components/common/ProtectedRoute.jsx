
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function ProtectedRoute({ allowedRoles }) {
  const {
    user,
    isAuthenticated,
    loading,
  } = useAuth();

  // Wait until authentication is checked.
  if (loading) {
    return (
      <div className="auth-loading">
        <div className="auth-spinner"></div>
        <p>Checking authentication...</p>
      </div>
    );
  }

  // Redirect users who are not logged in.
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Check whether the user's role is allowed.
  if (
    allowedRoles &&
    !allowedRoles.includes(user?.role)
  ) {
    return <Navigate to="/unauthorized" replace />;
  }

  // Allow access to the requested page.
  return <Outlet />;
}

export default ProtectedRoute;
