import { useCallback, useEffect, useRef, useState } from "react";
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import { LocateFixed, MapPin, Search } from "lucide-react";
import "./leafletSetup";
import { mapNominatimAddress } from "../../utils/nominatimAddress";
import {
  hasGoogleMapsKey,
  loadGoogleMaps,
  mapGoogleAddressComponents,
} from "../../utils/googleMaps";

const DEFAULT_POSITION = [20.5937, 78.9629];

function LeafletController({ latitude, longitude, zoom }) {
  const map = useMap();

  useEffect(() => {
    map.flyTo([latitude, longitude], zoom, { duration: 0.7 });
  }, [map, latitude, longitude, zoom]);

  return null;
}

function LeafletClickHandler({ onPick }) {
  useMapEvents({
    click(event) {
      onPick(event.latlng.lat, event.latlng.lng);
    },
  });

  return null;
}

async function lookupNominatimAddress(latitude, longitude) {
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
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState("");
  const [label, setLabel] = useState("");
  const [useGoogle, setUseGoogle] = useState(() => hasGoogleMapsKey());

  const googleMapContainerRef = useRef(null);
  const googleSearchInputRef = useRef(null);
  const googleMapRef = useRef(null);
  const googleMarkerRef = useRef(null);
  const geocoderRef = useRef(null);
  const onLocationChangeRef = useRef(onLocationChange);

  useEffect(() => {
    onLocationChangeRef.current = onLocationChange;
  }, [onLocationChange]);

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

  const applyNominatimLocation = useCallback(async (lat, lng, preset) => {
    const latitudeValue = Number(lat);
    const longitudeValue = Number(lng);

    try {
      const resolved =
        preset || (await lookupNominatimAddress(latitudeValue, longitudeValue));

      setLabel(resolved.label || "");
      setError("");
      onLocationChangeRef.current(
        latitudeValue,
        longitudeValue,
        resolved.address
      );
    } catch (err) {
      onLocationChangeRef.current(latitudeValue, longitudeValue);
      setError(
        err.message || "Coordinates saved, but the address could not be loaded."
      );
    }
  }, []);

  const reverseGeocodeGoogle = useCallback(async (lat, lng) => {
    const latitudeValue = Number(lat);
    const longitudeValue = Number(lng);

    if (!geocoderRef.current) {
      onLocationChangeRef.current(latitudeValue, longitudeValue);
      return;
    }

    try {
      const response = await geocoderRef.current.geocode({
        location: { lat: latitudeValue, lng: longitudeValue },
      });
      const firstResult = response.results?.[0];
      if (firstResult) {
        setLabel(firstResult.formatted_address || "");
        setError("");
        onLocationChangeRef.current(
          latitudeValue,
          longitudeValue,
          mapGoogleAddressComponents(firstResult.address_components || [])
        );
      } else {
        onLocationChangeRef.current(latitudeValue, longitudeValue);
      }
    } catch {
      onLocationChangeRef.current(latitudeValue, longitudeValue);
    }
  }, []);

  // Initialize Google Maps + Places Autocomplete when VITE_GOOGLE_MAPS_API_KEY is available
  useEffect(() => {
    if (!useGoogle) return;

    let cancelled = false;
    let clickListener = null;

    loadGoogleMaps()
      .then((maps) => {
        if (cancelled || !googleMapContainerRef.current) return;

        const initialLat = hasCoordinates ? Number(latitude) : DEFAULT_POSITION[0];
        const initialLng = hasCoordinates ? Number(longitude) : DEFAULT_POSITION[1];

        const map = new maps.Map(googleMapContainerRef.current, {
          center: { lat: initialLat, lng: initialLng },
          zoom: hasCoordinates ? 16 : 5,
          mapTypeControl: true,
          streetViewControl: false,
          fullscreenControl: true,
        });

        googleMapRef.current = map;
        geocoderRef.current = new maps.Geocoder();

        const marker = new maps.Marker({
          map,
          draggable: true,
          visible: hasCoordinates,
          position: { lat: initialLat, lng: initialLng },
        });
        googleMarkerRef.current = marker;

        marker.addListener("dragend", (event) => {
          const lat = event.latLng.lat();
          const lng = event.latLng.lng();
          reverseGeocodeGoogle(lat, lng);
        });

        clickListener = map.addListener("click", (event) => {
          const lat = event.latLng.lat();
          const lng = event.latLng.lng();
          marker.setPosition({ lat, lng });
          marker.setVisible(true);
          reverseGeocodeGoogle(lat, lng);
        });

        if (googleSearchInputRef.current && maps.places?.Autocomplete) {
          const autocomplete = new maps.places.Autocomplete(
            googleSearchInputRef.current,
            {
              fields: ["geometry", "address_components", "formatted_address"],
            }
          );

          autocomplete.addListener("place_changed", () => {
            const place = autocomplete.getPlace();
            if (!place?.geometry?.location) return;

            const lat = place.geometry.location.lat();
            const lng = place.geometry.location.lng();
            map.panTo({ lat, lng });
            map.setZoom(16);
            marker.setPosition({ lat, lng });
            marker.setVisible(true);

            setLabel(place.formatted_address || "");
            setSearchText(place.formatted_address || "");
            setError("");
            onLocationChangeRef.current(
              lat,
              lng,
              mapGoogleAddressComponents(place.address_components || [])
            );
          });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setUseGoogle(false);
        }
      });

    return () => {
      cancelled = true;
      if (clickListener && window.google?.maps?.event) {
        window.google.maps.event.removeListener(clickListener);
      }
    };
  }, [useGoogle, hasCoordinates, latitude, longitude, reverseGeocodeGoogle]);

  // Sync Google Marker when coordinates update externally
  useEffect(() => {
    if (!useGoogle || !googleMapRef.current || !googleMarkerRef.current) return;
    if (!hasCoordinates) return;

    const nextPos = { lat: Number(latitude), lng: Number(longitude) };
    googleMarkerRef.current.setPosition(nextPos);
    googleMarkerRef.current.setVisible(true);
    googleMapRef.current.panTo(nextPos);
  }, [useGoogle, hasCoordinates, latitude, longitude]);

  const searchLocation = async () => {
    if (!searchText.trim()) {
      setError("Enter a city, locality, area, or PIN code.");
      return;
    }

    if (useGoogle && geocoderRef.current && googleMapRef.current) {
      try {
        setSearching(true);
        setError("");
        const response = await geocoderRef.current.geocode({
          address: searchText.trim(),
        });
        const first = response.results?.[0];
        if (!first) {
          setError("Location not found. Try a nearby city, area, or PIN code.");
          return;
        }
        const lat = first.geometry.location.lat();
        const lng = first.geometry.location.lng();
        googleMapRef.current.panTo({ lat, lng });
        googleMapRef.current.setZoom(16);
        googleMarkerRef.current?.setPosition({ lat, lng });
        googleMarkerRef.current?.setVisible(true);
        setLabel(first.formatted_address || "");
        onLocationChangeRef.current(
          lat,
          lng,
          mapGoogleAddressComponents(first.address_components || [])
        );
      } catch {
        setError("Location not found on Google Maps.");
      } finally {
        setSearching(false);
      }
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
      await applyNominatimLocation(result.lat, result.lon, {
        address: mapNominatimAddress(result.address || {}),
        label: result.display_name || "",
      });
    } catch (err) {
      setError(err.message || "Unable to find that location.");
    } finally {
      setSearching(false);
    }
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      return;
    }

    setLocating(true);
    setError("");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        if (useGoogle && googleMapRef.current) {
          googleMapRef.current.panTo({ lat, lng });
          googleMapRef.current.setZoom(16);
          googleMarkerRef.current?.setPosition({ lat, lng });
          googleMarkerRef.current?.setVisible(true);
          await reverseGeocodeGoogle(lat, lng);
        } else {
          await applyNominatimLocation(lat, lng);
        }
        setLocating(false);
      },
      () => {
        setLocating(false);
        setError("Could not access your current location. Check browser permissions.");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div className="location-picker">
      <div className="location-search-form">
        <input
          ref={googleSearchInputRef}
          type="text"
          className="form-control"
          placeholder="Search city, locality, landmark, or PIN code"
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              searchLocation();
            }
          }}
        />
        <button
          type="button"
          className="btn btn-primary"
          disabled={searching}
          onClick={searchLocation}
        >
          <Search size={16} />
          {searching ? "Searching..." : "Find on map"}
        </button>
        <button
          type="button"
          className="btn btn-outline"
          disabled={locating}
          onClick={handleUseCurrentLocation}
          title="Use my current GPS location"
        >
          <LocateFixed size={16} />
          {locating ? "Locating..." : "Use GPS"}
        </button>
      </div>

      {!useGoogle && (
        <p className="location-fallback-badge">
          <MapPin size={14} />
          Interactive map active (OpenStreetMap). Add{" "}
          <code>VITE_GOOGLE_MAPS_API_KEY</code> in <code>frontend/.env</code>{" "}
          to switch to Google Maps &amp; Places Autocomplete.
        </p>
      )}

      {error && <p className="location-error">{error}</p>}

      <p className="location-instruction">
        Search or click &quot;Use GPS&quot;, then click anywhere on the map or drag
        the marker to pinpoint the exact property location. Address fields and
        coordinates update automatically.
      </p>

      {useGoogle ? (
        <div
          ref={googleMapContainerRef}
          style={{
            height: "420px",
            width: "100%",
            borderRadius: "14px",
            overflow: "hidden",
          }}
        />
      ) : (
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
          <LeafletController
            latitude={position[0]}
            longitude={position[1]}
            zoom={hasCoordinates ? 16 : 5}
          />
          <LeafletClickHandler onPick={applyNominatimLocation} />
          {hasCoordinates && (
            <Marker
              position={position}
              draggable
              eventHandlers={{
                dragend: (event) => {
                  const coordinates = event.target.getLatLng();
                  applyNominatimLocation(coordinates.lat, coordinates.lng);
                },
              }}
            >
              <Popup>{label || "Selected property location"}</Popup>
            </Marker>
          )}
        </MapContainer>
      )}

      <div className="coordinates-display">
        <div>
          <strong>Latitude</strong>
          <span>
            {hasCoordinates ? Number(latitude).toFixed(6) : "Not selected"}
          </span>
        </div>
        <div>
          <strong>Longitude</strong>
          <span>
            {hasCoordinates ? Number(longitude).toFixed(6) : "Not selected"}
          </span>
        </div>
      </div>

      {label && <p className="location-resolved">{label}</p>}
    </div>
  );
}

export default LocationPicker;
