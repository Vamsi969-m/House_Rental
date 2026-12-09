import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Building2, ChevronLeft, ChevronRight, LayoutGrid, Map } from "lucide-react";
import api from "../services/api";
import PropertyCard from "../components/property/PropertyCard";
import PropertyFilters from "../components/property/PropertyFilters";
import PropertyBrowseMap from "../components/map/PropertyBrowseMap";

const emptyFilters = {
  q: "",
  city: "",
  area: "",
  propertyType: "",
  minRent: "",
  maxRent: "",
  bedrooms: "",
  bathrooms: "",
  furnishing: "",
  parking: "",
  tenantPreference: "",
  availability: "Available",
};

function readFilters(searchParams) {
  return {
    ...emptyFilters,
    q: searchParams.get("q") || "",
    city: searchParams.get("city") || "",
    area: searchParams.get("area") || "",
    propertyType: searchParams.get("propertyType") || "",
    minRent: searchParams.get("minRent") || "",
    maxRent: searchParams.get("maxRent") || "",
    bedrooms: searchParams.get("bedrooms") || "",
    bathrooms: searchParams.get("bathrooms") || "",
    furnishing: searchParams.get("furnishing") || "",
    parking: searchParams.get("parking") || "",
    tenantPreference: searchParams.get("tenantPreference") || "",
    availability: searchParams.get("availability") || "Available",
  };
}

function Properties() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const urlFilters = useMemo(() => readFilters(searchParams), [searchParams]);
  const urlSort = searchParams.get("sort") || "latest";
  const urlPage = Math.max(1, Number(searchParams.get("page")) || 1);

  const [draftKey, setDraftKey] = useState(searchParams.toString());
  const [draftFilters, setDraftFilters] = useState(urlFilters);

  if (draftKey !== searchParams.toString()) {
    setDraftKey(searchParams.toString());
    setDraftFilters(urlFilters);
  }

  const [view, setView] = useState("list");
  const [properties, setProperties] = useState([]);
  const [totalProperties, setTotalProperties] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchProperties = async () => {
      try {
        setLoading(true);
        setError("");
        const params = {
          ...readFilters(searchParams),
          sort: searchParams.get("sort") || "latest",
          page: Math.max(1, Number(searchParams.get("page")) || 1),
          limit: 12,
        };
        const response = await api.get("/properties", { params });
        const data = response.data;
        if (!active) return;

        const list = Array.isArray(data) ? data : data.properties || [];
        setProperties(list);
        setTotalProperties(
          typeof data.totalProperties === "number"
            ? data.totalProperties
            : list.length
        );
        setTotalPages(data.totalPages || 1);
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Unable to load properties."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchProperties();
    return () => {
      active = false;
    };
  }, [searchParams]);

  const pushSearch = (
    nextFilters,
    nextSort = urlSort,
    nextPage = 1
  ) => {
    if (
      nextFilters.minRent &&
      nextFilters.maxRent &&
      Number(nextFilters.minRent) > Number(nextFilters.maxRent)
    ) {
      setError("Minimum rent cannot be greater than maximum rent.");
      return;
    }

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
    if (nextPage > 1) {
      params.set("page", String(nextPage));
    }
    navigate(`/properties?${params.toString()}`);
  };

  const handleApplyPreset = (min, max) => {
    const next = { ...draftFilters, minRent: min, maxRent: max };
    setDraftFilters(next);
    pushSearch(next, urlSort, 1);
  };

  return (
    <main className="properties-page">
      <section className="properties-header">
        <div className="container">
          <span>EXPLORE RENTAL HOMES</span>
          <h1>Find Your Perfect Rental Property</h1>
          <p>
            Search approved homes by location, budget, rooms, furnishing, and
            availability.
          </p>
        </div>
      </section>

      <section className="container properties-main">
        <PropertyFilters
          filters={draftFilters}
          setFilters={setDraftFilters}
          onSearch={(overrideFilters) =>
            pushSearch(overrideFilters || draftFilters, urlSort, 1)
          }
          onApplyPreset={handleApplyPreset}
          onReset={() => {
            setDraftFilters(emptyFilters);
            navigate("/properties");
          }}
        />

        <div className="properties-results">
          <div className="results-heading">
            <div>
              <h2>Available Properties</h2>
              <p>
                {loading
                  ? "Searching listings..."
                  : `${totalProperties} ${
                      totalProperties === 1 ? "property" : "properties"
                    } found`}
              </p>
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
                value={urlSort}
                onChange={(event) => {
                  pushSearch(draftFilters, event.target.value, 1);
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
            <>
              <div className="properties-grid">
                {properties.map((property) => (
                  <PropertyCard key={property._id} property={property} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="pagination-bar">
                  <button
                    type="button"
                    className="btn btn-outline"
                    disabled={urlPage <= 1}
                    onClick={() =>
                      pushSearch(draftFilters, urlSort, urlPage - 1)
                    }
                  >
                    <ChevronLeft size={16} />
                    Previous
                  </button>
                  <span className="pagination-info">
                    Page {urlPage} of {totalPages}
                  </span>
                  <button
                    type="button"
                    className="btn btn-outline"
                    disabled={urlPage >= totalPages}
                    onClick={() =>
                      pushSearch(draftFilters, urlSort, urlPage + 1)
                    }
                  >
                    Next
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </main>
  );
}

export default Properties;
