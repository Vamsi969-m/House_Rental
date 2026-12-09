import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Building2, Heart } from "lucide-react";
import api from "../services/api";
import PropertyCard from "../components/property/PropertyCard";

function Favorites() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const fetchFavorites = async () => {
      try {
        const response = await api.get("/users/favorites");
        if (active) {
          setProperties(response.data.properties || []);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              "Unable to load favorite properties."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchFavorites();
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="container favorites-page">
      <div className="favorites-heading">
        <Heart size={28} color="#dc2626" />
        <div>
          <h1>My Favorites</h1>
          <p>Your saved rental properties.</p>
        </div>
      </div>

      {loading ? (
        <div className="dashboard-message">Loading favorites...</div>
      ) : error ? (
        <p className="error-message">{error}</p>
      ) : properties.length === 0 ? (
        <div className="dashboard-empty">
          <Heart size={42} />
          <h3>No Saved Properties Yet</h3>
          <p>Tap the heart icon on any listing to save it here for quick access.</p>
          <Link to="/properties" className="btn btn-primary">
            <Building2 size={18} />
            Browse Properties
          </Link>
        </div>
      ) : (
        <div className="properties-grid">
          {properties.map((property) => (
            <PropertyCard
              key={property._id}
              property={{ ...property, isFavorite: true }}
            />
          ))}
        </div>
      )}
    </main>
  );
}

export default Favorites;
