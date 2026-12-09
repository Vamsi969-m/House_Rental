import { Link } from "react-router-dom";
import { Building2, MapPin, Phone, Mail } from "lucide-react";

const CURRENT_YEAR = new Date().getFullYear();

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

          <span className="footer-tagline">
            Find your perfect rental home with RentNest. Explore verified
            properties and connect directly with property owners — no
            brokerage, no middlemen.
          </span>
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

      <div className="container footer-bottom">
        <p>© {CURRENT_YEAR} RentNest. All rights reserved.</p>
        <p>Built for renters and property owners across India.</p>
      </div>
    </footer>
  );
}

export default Footer;