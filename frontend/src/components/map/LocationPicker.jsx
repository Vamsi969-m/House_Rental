import { useEffect, useState } from "react";
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import "./leafletSetup";
import { mapNominatimAddress } from "../../utils/nominatimAddress";

const DEFAULT_POSITION = [20.5937, 78.9629];

function MapController({ latitude, longitude, zoom }) {
  const map = useMap();

  useEffect(() => {
    map.flyTo([latitude, longitude], zoom, { duration: 0.7 });
  }, [map, latitude, longitude, zoom]);

  return null;
}

function MapClickHandler({ onPick }) {
  useMapEvents({
    click(event) {
      onPick(event.latlng.lat, event.latlng.lng);
    },
  });

  return null;
}

async function lookupAddress(latitude, longitude) {
  const response = await fetch(
    `https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&lat=${latitude}&lon=${longitude}`
  );

  if (!response.ok) {
    throw new Error("Unable to look up this address.");
  }

  const result = await response.json();
  return {
    address: mapNominatimAddress(result.address || {}),
    label: result.display_name || "",
  };
}

function LocationPicker({ latitude, longitude, onLocationChange }) {
  const [searchText, setSearchText] = useState("");
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");
  const [label, setLabel] = useState("");

  const hasCoordinates =
    latitude !== "" &&
    longitude !== "" &&
    latitude !== null &&
    longitude !== null &&
    Number.isFinite(Number(latitude)) &&
    Number.isFinite(Number(longitude));

  const position = hasCoordinates
    ? [Number(latitude), Number(longitude)]
    : DEFAULT_POSITION;

  const applyLocation = async (lat, lng, preset) => {
    const latitudeValue = Number(lat);
    const longitudeValue = Number(lng);

    try {
      const resolved =
        preset || (await lookupAddress(latitudeValue, longitudeValue));

      setLabel(resolved.label || "");
      setError("");
      onLocationChange(latitudeValue, longitudeValue, resolved.address);
    } catch (err) {
      onLocationChange(latitudeValue, longitudeValue);
      setError(err.message || "Coordinates saved, but the address could not be loaded.");
    }
  };

  const searchLocation = async (event) => {
    event.preventDefault();

    if (!searchText.trim()) {
      setError("Enter a city, locality, area, or PIN code.");
      return;
    }

    try {
      setSearching(true);
      setError("");

      const query = encodeURIComponent(searchText.trim());
      let response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=1&countrycodes=in&q=${query}`
      );

      if (!response.ok) {
        throw new Error("Location search failed.");
      }

      let results = await response.json();

      if (!results.length) {
        response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=1&q=${query}`
        );
        if (!response.ok) {
          throw new Error("Location search failed.");
        }
        results = await response.json();
      }

      if (!results.length) {
        setError("Location not found. Try a nearby city, area, or PIN code.");
        return;
      }

      const result = results[0];
      await applyLocation(result.lat, result.lon, {
        address: mapNominatimAddress(result.address || {}),
        label: result.display_name || "",
      });
    } catch (err) {
      setError(err.message || "Unable to find that location.");
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="location-picker">
      <form className="location-search-form" onSubmit={searchLocation}>
        <input
          type="text"
          className="form-control"
          placeholder="City, locality, area, or PIN code"
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
        />
        <button type="submit" className="btn btn-primary" disabled={searching}>
          {searching ? "Searching..." : "Find on map"}
        </button>
      </form>

      {error && <p className="location-error">{error}</p>}

      <p className="location-instruction">
        Search moves the map to that place and drops a marker. Drag the marker
        or click the map to set the exact property location. Latitude, longitude,
        and address update automatically.
      </p>

      <MapContainer
        center={position}
        zoom={hasCoordinates ? 16 : 5}
        scrollWheelZoom
        style={{ height: "420px", width: "100%", borderRadius: "14px" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapController
          latitude={position[0]}
          longitude={position[1]}
          zoom={hasCoordinates ? 16 : 5}
        />
        <MapClickHandler onPick={applyLocation} />
        {hasCoordinates && (
          <Marker
            position={position}
            draggable
            eventHandlers={{
              dragend: (event) => {
                const coordinates = event.target.getLatLng();
                applyLocation(coordinates.lat, coordinates.lng);
              },
            }}
          >
            <Popup>{label || "Selected property location"}</Popup>
          </Marker>
        )}
      </MapContainer>

      <div className="coordinates-display">
        <div>
          <strong>Latitude</strong>
          <span>{hasCoordinates ? Number(latitude).toFixed(6) : "Not selected"}</span>
        </div>
        <div>
          <strong>Longitude</strong>
          <span>{hasCoordinates ? Number(longitude).toFixed(6) : "Not selected"}</span>
        </div>
      </div>

      {label && <p className="location-resolved">{label}</p>}
    </div>
  );
}

export default LocationPicker;
