import { GoogleLogin } from "@react-oauth/google";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";

function GoogleAuthButton({ role = "user", text = "continue_with", onError }) {
  const { googleLogin } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

  const handleSuccess = async (credentialResponse) => {
    if (!credentialResponse?.credential) {
      onError?.("Google did not return a valid credential.");
      return;
    }

    try {
      setBusy(true);
      const data = await googleLogin(credentialResponse.credential, role);
      const loggedInUser = data.user;

      toast.success(
        data.isNewUser
          ? "Welcome to RentNest! Please complete your phone number in Profile."
          : `Welcome back, ${loggedInUser.fullName}!`
      );

      if (data.isNewUser && !loggedInUser.phone) {
        navigate("/profile?complete=1");
      } else if (loggedInUser.role === "admin") {
        navigate("/admin/dashboard");
      } else if (loggedInUser.role === "owner") {
        navigate("/owner/dashboard");
      } else {
        navigate("/");
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Google sign-in failed.";
      onError?.(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  };

  if (!clientId) {
    return (
      <div className="google-auth-unconfigured">
        <button
          type="button"
          className="btn btn-outline google-fallback-btn"
          onClick={() =>
            onError?.(
              "Google Sign-In needs VITE_GOOGLE_CLIENT_ID in frontend/.env and GOOGLE_CLIENT_ID in backend/.env."
            )
          }
        >
          <span className="google-g-badge" aria-hidden="true">G</span>
          Continue with Google
        </button>
      </div>
    );
  }

  return (
    <div className={`google-login-wrap ${busy ? "is-busy" : ""}`}>
      <GoogleLogin
        onSuccess={handleSuccess}
        onError={() => {
          const msg = "Google sign-in popup was closed or failed.";
          onError?.(msg);
          toast.error(msg);
        }}
        text={text}
        shape="rectangular"
        theme="outline"
        size="large"
        width="320"
      />
    </div>
  );
}

export default GoogleAuthButton;
