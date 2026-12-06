
import { Link } from "react-router-dom";
import {
  Building2,
  MapPin,
  Phone,
  Mail,
} from "lucide-react";

function Footer() {
  return (
    <footer className="footer">

      <div className="container footer-container">

        {/* Brand Information */}
        <div className="footer-section">
          <Link to="/" className="footer-logo">
            <Building2 size={25} />
            Rent<span>Nest</span>
          </Link>

          <p>
            Find your perfect rental home with RentNest.
            Explore properties and connect directly with property owners.
          </p>
        </div>

        {/* Quick Links */}
        <div className="footer-section">
          <h3>Quick Links</h3>

          <Link to="/">Home</Link>
          <Link to="/properties">Browse Properties</Link>
          <Link to="/owner/add-property">List Your Property</Link>
          <Link to="/login">Login</Link>
        </div>

        {/* Contact Information */}
        <div className="footer-section">
          <h3>Contact Us</h3>

          <p>
            <MapPin size={17} />
            India
          </p>

          <p>
            <Phone size={17} />
            Contact support
          </p>

          <p>
            <Mail size={17} />
            Support information coming soon
          </p>
        </div>

      </div>

      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} RentNest.
          All rights reserved.
        </p>
      </div>

    </footer>
  );
}

export default Footer;
