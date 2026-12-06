
import { useState } from "react";
import { Heart } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

function FavoriteButton({ property }) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [isFavorite, setIsFavorite] = useState(
    Boolean(property.isFavorite)
  );
  const [loading, setLoading] = useState(false);

  const handleFavorite = async () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    if (loading) return;

    try {
      setLoading(true);

      if (isFavorite) {
        await api.delete(`/users/favorites/${property._id}`);
        setIsFavorite(false);
      } else {
        await api.post(`/users/favorites/${property._id}`);
        setIsFavorite(true);
      }
    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Unable to update favorites."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleFavorite}
      disabled={loading}
      className="favorite-button"
      aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
      title={isFavorite ? "Remove from favorites" : "Add to favorites"}
    >
      <Heart
        size={21}
        fill={isFavorite ? "currentColor" : "none"}
        color={isFavorite ? "#dc2626" : "currentColor"}
      />
    </button>
  );
}

export default FavoriteButton;
