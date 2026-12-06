import {
  ChevronDown,
  Search,
  SlidersHorizontal,
} from "lucide-react";

const select = (id, label, value, onChange, options) => (
  <div className="form-group" key={id}>
    <label htmlFor={id}>{label}</label>
    <div className="filter-select-wrap">
      <select
        className="form-control filter-select"
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown size={17} aria-hidden="true" />
    </div>
  </div>
);

function PropertyFilters({ filters, setFilters, onSearch, onReset }) {
  const updateFilter = (name, value) => {
    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  return (
    <form
      className="property-filters"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch();
      }}
    >
      <div className="filter-heading">
        <span className="filter-heading-icon">
          <SlidersHorizontal size={20} />
        </span>
        <div>
          <h3>Find Your Property</h3>
          <p>
            Search by city, locality, area, or PIN code, then refine rent and home details.
          </p>
        </div>
      </div>

      <div className="filters-grid">
        <div className="form-group">
          <label htmlFor="property-filter-city">Location</label>
          <input
            className="form-control"
            id="property-filter-city"
            type="text"
            placeholder="City, area, or PIN code"
            value={filters.city}
            onChange={(event) => updateFilter("city", event.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="property-filter-area">Locality</label>
          <input
            className="form-control"
            id="property-filter-area"
            type="text"
            placeholder="Neighbourhood"
            value={filters.area}
            onChange={(event) => updateFilter("area", event.target.value)}
          />
        </div>

        {select(
          "property-filter-type",
          "Property Type",
          filters.propertyType,
          (value) => updateFilter("propertyType", value),
          [
            { value: "", label: "All Types" },
            { value: "Apartment", label: "Apartment" },
            { value: "Independent House", label: "Independent House" },
            { value: "Villa", label: "Villa" },
            { value: "Studio", label: "Studio" },
            { value: "Studio Apartment", label: "Studio Apartment" },
            { value: "PG", label: "PG" },
            { value: "Commercial", label: "Commercial" },
            { value: "Other", label: "Other" },
          ]
        )}

        <div className="form-group">
          <label htmlFor="property-filter-min-rent">Minimum Rent</label>
          <input
            className="form-control"
            id="property-filter-min-rent"
            type="number"
            min="0"
            placeholder="Minimum ₹"
            value={filters.minRent}
            onChange={(event) => updateFilter("minRent", event.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="property-filter-max-rent">Maximum Rent</label>
          <input
            className="form-control"
            id="property-filter-max-rent"
            type="number"
            min="0"
            placeholder="Maximum ₹"
            value={filters.maxRent}
            onChange={(event) => updateFilter("maxRent", event.target.value)}
          />
        </div>

        {select(
          "property-filter-bedrooms",
          "Bedrooms",
          filters.bedrooms,
          (value) => updateFilter("bedrooms", value),
          [
            { value: "", label: "Any" },
            { value: "1", label: "1+ Bedrooms" },
            { value: "2", label: "2+ Bedrooms" },
            { value: "3", label: "3+ Bedrooms" },
            { value: "4", label: "4+ Bedrooms" },
          ]
        )}

        {select(
          "property-filter-bathrooms",
          "Bathrooms",
          filters.bathrooms,
          (value) => updateFilter("bathrooms", value),
          [
            { value: "", label: "Any" },
            { value: "1", label: "1+ Bathrooms" },
            { value: "2", label: "2+ Bathrooms" },
            { value: "3", label: "3+ Bathrooms" },
          ]
        )}

        {select(
          "property-filter-furnishing",
          "Furnishing",
          filters.furnishing,
          (value) => updateFilter("furnishing", value),
          [
            { value: "", label: "Any" },
            { value: "Furnished", label: "Furnished" },
            { value: "Semi-Furnished", label: "Semi-Furnished" },
            { value: "Unfurnished", label: "Unfurnished" },
          ]
        )}

        {select(
          "property-filter-availability",
          "Availability",
          filters.availability,
          (value) => updateFilter("availability", value),
          [
            { value: "Available", label: "Available" },
            { value: "Reserved", label: "Reserved" },
            { value: "Rented", label: "Rented" },
            { value: "Any", label: "Any status" },
          ]
        )}
      </div>

      <div className="filter-actions">
        <button type="submit" className="btn btn-primary">
          <Search size={17} />
          Apply Filters
        </button>
        <button type="button" className="btn btn-outline" onClick={onReset}>
          Reset Filters
        </button>
      </div>
    </form>
  );
}

export default PropertyFilters;
