import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Building2, LayoutGrid, Map } from "lucide-react";
import api from "../services/api";
import PropertyCard from "../components/property/PropertyCard";
import PropertyFilters from "../components/property/PropertyFilters";
import PropertyBrowseMap from "../components/map/PropertyBrowseMap";

const emptyFilters = {
  city: "",
  area: "",
  propertyType: "",
  minRent: "",
  maxRent: "",
  bedrooms: "",
  bathrooms: "",
  furnishing: "",
  availability: "Available",
};

function readFilters(searchParams) {
  return {
    ...emptyFilters,
    city: searchParams.get("city") || "",
    area: searchParams.get("area") || "",
    propertyType: searchParams.get("propertyType") || "",
    minRent: searchParams.get("minRent") || "",
    maxRent: searchParams.get("maxRent") || "",
    bedrooms: searchParams.get("bedrooms") || "",
    bathrooms: searchParams.get("bathrooms") || "",
    furnishing: searchParams.get("furnishing") || "",
    availability: searchParams.get("availability") || "Available",
  };
}

function Properties() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const initialFilters = useMemo(
    () => readFilters(searchParams),
    [searchParams]
  );

  const [filters, setFilters] = useState(initialFilters);
  const [sortBy, setSortBy] = useState(searchParams.get("sort") || "latest");
  const [view, setView] = useState("list");
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setFilters(initialFilters);
    setSortBy(searchParams.get("sort") || "latest");
  }, [initialFilters, searchParams]);

  useEffect(() => {
    const fetchProperties = async () => {
      try {
        setLoading(true);
        setError("");
        const params = readFilters(searchParams);
        if (searchParams.get("sort")) {
          params.sort = searchParams.get("sort");
        }
        const response = await api.get("/properties", { params });
        const data = response.data;
        setProperties(Array.isArray(data) ? data : data.properties || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to load properties."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProperties();
  }, [searchParams]);

  const pushSearch = (nextFilters, nextSort = sortBy) => {
    const params = new URLSearchParams();
    Object.entries(nextFilters).forEach(([key, value]) => {
      if (value && !(key === "availability" && value === "Available")) {
        params.set(key, value);
      }
    });
    if (nextFilters.availability && nextFilters.availability !== "Available") {
      params.set("availability", nextFilters.availability);
    }
    if (nextSort && nextSort !== "latest") {
      params.set("sort", nextSort);
    }
    navigate(`/properties?${params.toString()}`);
  };

  return (
    <main className="properties-page">
      <section className="properties-header">
        <div className="container">
          <span>EXPLORE RENTAL HOMES</span>
          <h1>Find Your Perfect Rental Property</h1>
          <p>
            Search approved homes by location, budget, rooms, furnishing, and availability.
          </p>
        </div>
      </section>

      <section className="container properties-main">
        <PropertyFilters
          filters={filters}
          setFilters={setFilters}
          onSearch={() => pushSearch(filters)}
          onReset={() => {
            setFilters(emptyFilters);
            navigate("/properties");
          }}
        />

        <div className="properties-results">
          <div className="results-heading">
            <div>
              <h2>Available Properties</h2>
              <p>{loading ? "Searching listings" : `${properties.length} properties found`}</p>
            </div>

            <div className="results-tools">
              <div className="view-toggle">
                <button
                  type="button"
                  className={view === "list" ? "active" : ""}
                  onClick={() => setView("list")}
                >
                  <LayoutGrid size={16} />
                  List
                </button>
                <button
                  type="button"
                  className={view === "map" ? "active" : ""}
                  onClick={() => setView("map")}
                >
                  <Map size={16} />
                  Map
                </button>
              </div>
              <select
                className="form-control sort-select"
                value={sortBy}
                onChange={(event) => {
                  setSortBy(event.target.value);
                  pushSearch(filters, event.target.value);
                }}
              >
                <option value="latest">Latest First</option>
                <option value="lowest">Lowest Rent</option>
                <option value="highest">Highest Rent</option>
                <option value="views">Most Viewed</option>
              </select>
            </div>
          </div>

          {loading && <p className="properties-message">Loading properties...</p>}
          {!loading && error && <p className="properties-error">{error}</p>}
          {!loading && !error && properties.length === 0 && (
            <div className="empty-properties">
              <Building2 size={45} />
              <h3>No Properties Found</h3>
              <p>Try another city, PIN code, or a wider rent range.</p>
            </div>
          )}

          {!loading && !error && properties.length > 0 && view === "map" && (
            <PropertyBrowseMap properties={properties} />
          )}

          {!loading && !error && properties.length > 0 && view === "list" && (
            <div className="properties-grid">
              {properties.map((property) => (
                <PropertyCard key={property._id} property={property} />
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default Properties;
