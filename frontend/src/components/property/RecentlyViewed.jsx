
import { useEffect, useState } from "react";
import api from "../../services/api";
import PropertyCard from "./PropertyCard";
import { getRecentlyViewed } from "../../utils/recentlyViewed";

function RecentlyViewed() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecentlyViewed = async () => {
      try {
        const ids = getRecentlyViewed();

        if (ids.length === 0) {
          setProperties([]);
          return;
        }

        const results = await Promise.all(
          ids.map(async (id) => {
            try {
              const response = await api.get(`/properties/${id}`);
              return response.data.property || response.data;
            } catch {
              return null;
            }
          })
        );

        setProperties(results.filter(Boolean));
      } finally {
        setLoading(false);
      }
    };

    fetchRecentlyViewed();
  }, []);

  if (loading || properties.length === 0) return null;

  return (
    <section className="recently-viewed container">
      <h2>Recently Viewed Properties</h2>

      <div className="properties-grid">
        {properties.map((property) => (
          <PropertyCard
            key={property._id}
            property={property}
          />
        ))}
      </div>
    </section>
  );
}

export default RecentlyViewed;
