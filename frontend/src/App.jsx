import {
  BrowserRouter,
  Navigate,
  Routes,
  Route,
} from "react-router-dom";

import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import ProtectedRoute from "./components/common/ProtectedRoute";

import Home from "./pages/Home";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Properties from "./pages/Properties";
import PropertyDetails from "./pages/PropertyDetails";
import Compare from "./pages/Compare";
import AddProperty from "./pages/AddProperty";
import OwnerDashboard from "./pages/OwnerDashboard";
import EditProperty from "./pages/owner/EditProperty";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminPropertyReview from "./pages/admin/AdminPropertyReview";
import AdminReports from "./pages/admin/AdminReports";
import AdminUsers from "./pages/admin/AdminUsers";
import Profile from "./pages/Profile";
import Unauthorized from "./pages/Unauthorized";
import Favorites from "./pages/Favourites";

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/properties" element={<Properties />} />
        <Route path="/properties/:id" element={<PropertyDetails />} />
        <Route path="/compare" element={<Compare />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        <Route element={<ProtectedRoute allowedRoles={["owner"]} />}>
          <Route path="/owner/add-property" element={<AddProperty />} />
          <Route path="/owner/dashboard" element={<OwnerDashboard />} />
          <Route
            path="/owner/edit-property/:id"
            element={<EditProperty />}
          />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route
            path="/admin/properties/:id/review"
            element={<AdminPropertyReview />}
          />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/reports" element={<AdminReports />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/profile" element={<Profile />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <Footer />
    </BrowserRouter>
  );
}

export default App;
