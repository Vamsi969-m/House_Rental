import { ChevronDown, Search, SlidersHorizontal, X } from "lucide-react";

const rentPresets = [
  { label: "Under ₹10k", min: "", max: "10000" },
  { label: "₹10k – ₹20k", min: "10000", max: "20000" },
  { label: "₹20k – ₹35k", min: "20000", max: "35000" },
  { label: "₹35k+", min: "35000", max: "" },
];

const renderSelect = (id, label, value, onChange, options) => (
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

function PropertyFilters({
  filters,
  setFilters,
  onSearch,
  onReset,
  onApplyPreset,
}) {
  const updateFilter = (name, value) => {
    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const activeChips = Object.entries(filters)
    .filter(([key, value]) => {
      if (!value) return false;
      if (key === "availability" && value === "Available") return false;
      return true;
    })
    .map(([key, value]) => {
      const labels = {
        q: `Search: "${value}"`,
        city: `Location: ${value}`,
        area: `Locality: ${value}`,
        propertyType: `Type: ${value}`,
        minRent: `Min ₹${Number(value).toLocaleString("en-IN")}`,
        maxRent: `Max ₹${Number(value).toLocaleString("en-IN")}`,
        bedrooms: `${value}+ Beds`,
        bathrooms: `${value}+ Baths`,
        furnishing: value,
        parking: `Parking: ${value}`,
        tenantPreference: `For: ${value}`,
        availability: `Status: ${value}`,
      };
      return { key, label: labels[key] || `${key}: ${value}` };
    });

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
            Search by keyword, city, locality, or PIN code, then refine rent
            and home details.
          </p>
        </div>
      </div>

      <div className="rent-preset-bar" aria-label="Quick rent budget filters">
        <span className="rent-preset-label">Quick Budget:</span>
        {rentPresets.map((preset) => {
          const isActive =
            String(filters.minRent || "") === preset.min &&
            String(filters.maxRent || "") === preset.max;

          return (
            <button
              key={preset.label}
              type="button"
              className={`rent-preset-chip ${isActive ? "active" : ""}`}
              onClick={() => onApplyPreset(preset.min, preset.max)}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      <div className="filters-grid">
        <div className="form-group">
          <label htmlFor="property-filter-q">Keyword Search</label>
          <input
            className="form-control"
            id="property-filter-q"
            type="text"
            placeholder="e.g. balcony, metro, villa"
            value={filters.q}
            onChange={(event) => updateFilter("q", event.target.value)}
          />
        </div>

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

        {renderSelect(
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

        {renderSelect(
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

        {renderSelect(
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

        {renderSelect(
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

        {renderSelect(
          "property-filter-parking",
          "Parking",
          filters.parking,
          (value) => updateFilter("parking", value),
          [
            { value: "", label: "Any" },
            { value: "Bike", label: "Bike" },
            { value: "Car", label: "Car" },
            { value: "Both", label: "Both" },
          ]
        )}

        {renderSelect(
          "property-filter-tenant",
          "Tenant Preference",
          filters.tenantPreference,
          (value) => updateFilter("tenantPreference", value),
          [
            { value: "", label: "Any" },
            { value: "Family", label: "Family" },
            { value: "Bachelors", label: "Bachelors" },
            { value: "Working Professionals", label: "Working Professionals" },
            { value: "Students", label: "Students" },
          ]
        )}

        {renderSelect(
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

      {activeChips.length > 0 && (
        <div className="active-filter-chips">
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              className="active-filter-chip"
              onClick={() => {
                const resetValue = chip.key === "availability" ? "Available" : "";
                const next = { ...filters, [chip.key]: resetValue };
                setFilters(next);
                onSearch(next);
              }}
            >
              {chip.label}
              <X size={13} />
            </button>
          ))}
        </div>
      )}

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
