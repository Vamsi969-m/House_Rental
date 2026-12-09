import React from "react";
import ReactDOM from "react-dom/client";
import { GoogleOAuthProvider } from "@react-oauth/google";

import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { ToastProvider } from "./context/ToastContext.jsx";

import "./index.css";
import "leaflet/dist/leaflet.css";

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

const tree = (
  <ToastProvider>
    <AuthProvider>
      <App />
    </AuthProvider>
  </ToastProvider>
);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {googleClientId ? (
      <GoogleOAuthProvider clientId={googleClientId}>
        {tree}
      </GoogleOAuthProvider>
    ) : (
      tree
    )}
  </React.StrictMode>
);
