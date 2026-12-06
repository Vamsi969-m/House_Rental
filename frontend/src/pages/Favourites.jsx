
import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import api from "../services/api";
import PropertyCard from "../components/property/PropertyCard";

function Favorites() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        const response = await api.get("/users/favorites");
        setProperties(response.data.properties || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load favorite properties."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchFavorites();
  }, []);

  return (
    <div className="container favorites-page">
      <div className="favorites-heading">
        <Heart size={28} color="#dc2626" />
        <div>
          <h1>My Favorites</h1>
          <p>Your saved rental properties.</p>
        </div>
      </div>

      {loading ? (
        <p>Loading favorites...</p>
      ) : error ? (
        <p className="error-message">{error}</p>
      ) : properties.length === 0 ? (
        <p>You haven't saved any properties yet.</p>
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
    </div>
  );
}

export default Favorites;
