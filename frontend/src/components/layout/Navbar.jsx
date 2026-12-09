import { useEffect, useState } from "react";
import {
  Link,
  NavLink,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  Menu,
  X,
  Building2,
  User,
  LogOut,
  LayoutDashboard,
  Heart,
  ChevronDown,
  ChevronRight,
  Check,
  Home,
  KeyRound,
  Layers,
  PlusCircle,
  Scale,
  Flag,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { getCompareIds } from "../../utils/compare";

const propertyCategories = [
  {
    name: "Apartment",
    description: "City living with everyday convenience",
    icon: Building2,
  },
  {
    name: "Independent House",
    description: "Private space to make your own",
    icon: Home,
  },
  {
    name: "Villa",
    description: "Extra room for a relaxed lifestyle",
    icon: KeyRound,
  },
  {
    name: "Studio",
    description: "Smart, compact spaces",
    icon: Layers,
  },
  {
    name: "PG",
    description: "Shared & student accommodations",
    icon: Building2,
  },
  {
    name: "Other",
    description: "Explore more kinds of properties",
    icon: Building2,
  },
];

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [propertiesOpen, setPropertiesOpen] = useState(false);
  const [compareCount, setCompareCount] = useState(() => getCompareIds().length);

  const { user, isAuthenticated, logout } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const syncCompare = () => {
      setCompareCount(getCompareIds().length);
    };

    window.addEventListener("rentnest:compare-updated", syncCompare);
    window.addEventListener("storage", syncCompare);
    return () => {
      window.removeEventListener("rentnest:compare-updated", syncCompare);
      window.removeEventListener("storage", syncCompare);
    };
  }, []);

  const isPropertiesRoute =
    location.pathname === "/properties" ||
    location.pathname.startsWith("/properties/");
  const selectedPropertyType = new URLSearchParams(
    location.search
  ).get("propertyType");

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate("/login");
  };

  const closeMenu = () => {
    setMenuOpen(false);
    setPropertiesOpen(false);
  };

  const handleCategorySelect = (propertyType) => {
    const search = new URLSearchParams({ propertyType });
    navigate(`/properties?${search.toString()}`);
    closeMenu();
  };

  return (
    <nav className="navbar" aria-label="Main navigation">
      <div className="container navbar-container">
        <Link to="/" className="navbar-brand" onClick={closeMenu}>
          <span className="navbar-brand-icon">
            <Building2 size={23} />
          </span>
          <span className="navbar-brand-name">
            Rent<span>Nest</span>
          </span>
        </Link>

        <button
          type="button"
          className="mobile-menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <div
          id="primary-navigation"
          className={`navbar-links ${menuOpen ? "active" : ""}`}
        >
          <NavLink to="/" end onClick={closeMenu}>
            Home
          </NavLink>

          <div
            className="navbar-dropdown"
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                setPropertiesOpen(false);
              }
            }}
          >
            <button
              type="button"
              className={`navbar-dropdown-trigger ${
                isPropertiesRoute ? "active" : ""
              }`}
              aria-expanded={propertiesOpen}
              aria-controls="property-category-menu"
              onClick={() => setPropertiesOpen((open) => !open)}
            >
              Properties
              <ChevronDown
                size={16}
                className={propertiesOpen ? "rotated" : ""}
              />
            </button>

            <div
              id="property-category-menu"
              className={`navbar-dropdown-menu ${
                propertiesOpen ? "open" : ""
              }`}
              aria-hidden={!propertiesOpen}
            >
              <div className="navbar-dropdown-heading">
                <strong>Find your kind of home</strong>
                <span>Choose a property type to explore</span>
              </div>

              <NavLink
                to="/properties"
                end
                className="navbar-dropdown-all"
                onClick={closeMenu}
              >
                Browse all properties
                <ChevronRight size={16} />
              </NavLink>

              {propertyCategories.map((category) => {
                const Icon = category.icon;
                const isSelected = selectedPropertyType === category.name;

                return (
                  <button
                    type="button"
                    key={category.name}
                    className={`navbar-dropdown-option ${
                      isSelected ? "selected" : ""
                    }`}
                    aria-pressed={isSelected}
                    onClick={() => handleCategorySelect(category.name)}
                  >
                    <span className="navbar-category-icon">
                      <Icon size={18} />
                    </span>
                    <span className="navbar-category-copy">
                      <strong>{category.name}</strong>
                      <small>{category.description}</small>
                    </span>
                    {isSelected ? (
                      <Check size={17} className="navbar-category-check" />
                    ) : (
                      <ChevronRight
                        size={16}
                        className="navbar-category-arrow"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {compareCount > 0 && (
            <NavLink to="/compare" onClick={closeMenu} className="nav-compare-link">
              <Scale size={16} />
              Compare
              <span className="nav-badge">{compareCount}</span>
            </NavLink>
          )}

          {!isAuthenticated && (
            <>
              <NavLink to="/login" onClick={closeMenu}>
                Login
              </NavLink>

              <Link
                to="/register"
                className="btn btn-primary navbar-register"
                onClick={closeMenu}
              >
                Register
              </Link>
            </>
          )}

          {isAuthenticated && (
            <>
              {user?.role === "owner" && (
                <>
                  <NavLink to="/owner/dashboard" onClick={closeMenu}>
                    <LayoutDashboard size={17} />
                    Dashboard
                  </NavLink>
                  <NavLink to="/owner/add-property" onClick={closeMenu}>
                    <PlusCircle size={17} />
                    List Property
                  </NavLink>
                </>
              )}

              {user?.role === "admin" && (
                <>
                  <NavLink to="/admin/dashboard" onClick={closeMenu}>
                    <LayoutDashboard size={17} />
                    Admin
                  </NavLink>
                  <NavLink to="/admin/reports" onClick={closeMenu}>
                    <Flag size={16} />
                    Reports
                  </NavLink>
                </>
              )}

              <NavLink to="/favorites" onClick={closeMenu}>
                <Heart size={16} />
                Favorites
              </NavLink>

              <NavLink
                to="/profile"
                onClick={closeMenu}
                className="navbar-user"
                title="View Profile & Sent Inquiries"
              >
                {user?.profilePhoto ? (
                  <img
                    src={user.profilePhoto}
                    alt={user.fullName}
                    className="navbar-avatar"
                  />
                ) : (
                  <User size={17} />
                )}
                <span>{user?.fullName || "Account"}</span>
              </NavLink>

              <button
                type="button"
                className="btn btn-outline navbar-logout"
                onClick={handleLogout}
              >
                <LogOut size={17} />
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
