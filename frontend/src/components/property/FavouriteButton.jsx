import { useState } from "react";
import { Heart } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";

function FavoriteButton({ property }) {
  const { isAuthenticated, isFavoriteProperty, toggleFavorite } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const isFavorite =
    Boolean(property.isFavorite) || isFavoriteProperty(property._id);

  const handleFavorite = async () => {
    if (!isAuthenticated) {
      toast.info("Please login to save properties to favorites.");
      navigate("/login");
      return;
    }

    if (loading) return;

    try {
      setLoading(true);
      const added = await toggleFavorite(property._id);
      toast.success(added ? "Saved to favorites." : "Removed from favorites.");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to update favorites."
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
      className={`favorite-button ${isFavorite ? "active" : ""}`}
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
