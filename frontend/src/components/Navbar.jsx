import { Link } from "react-router-dom";

function Navbar() {
  return (
    <nav className="flex justify-between items-center px-8 py-4 bg-white shadow-sm">
      <Link to="/" className="text-2xl font-bold text-green-700">
        RentHouse
      </Link>

      <div className="flex items-center gap-6">
        <Link to="/">Home</Link>
        <Link to="/properties">Properties</Link>
        <Link to="/login">Login</Link>
        <Link
          to="/register"
          className="bg-green-700 text-white px-4 py-2 rounded-lg"
        >
          Register
        </Link>
      </div>
    </nav>
  );
}

export default Navbar;