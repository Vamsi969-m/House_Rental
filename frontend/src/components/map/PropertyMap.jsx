import { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { ExternalLink } from "lucide-react";
import "./leafletSetup";
import { hasGoogleMapsKey, loadGoogleMaps } from "../../utils/googleMaps";

function PropertyMap({ latitude, longitude, title }) {
  const lat = Number(latitude);
  const lng = Number(longitude);
  const [useGoogle, setUseGoogle] = useState(() => hasGoogleMapsKey());
  const mapRef = useRef(null);

  const validCoordinates =
    latitude !== null &&
    latitude !== undefined &&
    latitude !== "" &&
    longitude !== null &&
    longitude !== undefined &&
    longitude !== "" &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180;

  useEffect(() => {
    if (!useGoogle || !validCoordinates) return;
    let cancelled = false;

    loadGoogleMaps()
      .then((maps) => {
        if (cancelled || !mapRef.current) return;
        const map = new maps.Map(mapRef.current, {
          center: { lat, lng },
          zoom: 15,
          streetViewControl: true,
          mapTypeControl: false,
        });
        const marker = new maps.Marker({
          map,
          position: { lat, lng },
          title: title || "Property location",
        });
        if (title) {
          const info = new maps.InfoWindow({
            content: `<strong>${title}</strong>`,
          });
          marker.addListener("click", () => info.open({ anchor: marker, map }));
        }
      })
      .catch(() => {
        if (!cancelled) setUseGoogle(false);
      });

    return () => {
      cancelled = true;
    };
  }, [useGoogle, validCoordinates, lat, lng, title]);

  if (!validCoordinates) {
    return (
      <p className="location-unavailable">
        Location coordinates are not available for this property.
      </p>
    );
  }

  return (
    <div className="property-map">
      {useGoogle ? (
        <div
          ref={mapRef}
          style={{
            height: "350px",
            width: "100%",
            borderRadius: "10px",
            overflow: "hidden",
          }}
        />
      ) : (
        <MapContainer
          center={[lat, lng]}
          zoom={15}
          scrollWheelZoom={false}
          style={{
            height: "350px",
            width: "100%",
            borderRadius: "10px",
          }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Marker position={[lat, lng]}>
            <Popup>{title}</Popup>
          </Marker>
        </MapContainer>
      )}

      <a
        className="directions-link"
        href={`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`}
        target="_blank"
        rel="noreferrer"
      >
        <ExternalLink size={15} />
        Get Directions on Google Maps
      </a>
    </div>
  );
}

export default PropertyMap;
