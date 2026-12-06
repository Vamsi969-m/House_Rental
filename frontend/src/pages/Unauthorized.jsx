
import { Link } from "react-router-dom";
import { ShieldAlert } from "lucide-react";

function Unauthorized() {
  return (
    <div className="unauthorized-page">

      <ShieldAlert size={65} color="#dc2626" />

      <h1>Access Denied</h1>

      <p>
        Sorry, you don't have permission to access this page.
      </p>

      <Link to="/" className="btn btn-primary">
        Back to Home
      </Link>

    </div>
  );
}

export default Unauthorized;
