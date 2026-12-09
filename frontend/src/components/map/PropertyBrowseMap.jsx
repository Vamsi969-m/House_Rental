import { useEffect, useMemo, useRef, useState } from "react";
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";
import { Link, useNavigate } from "react-router-dom";
import "./leafletSetup";
import { hasGoogleMapsKey, loadGoogleMaps } from "../../utils/googleMaps";

function MapBoundsController({ points }) {
  const map = useMap();

  useEffect(() => {
    const bounds = points.map(({ lat, lng }) => [lat, lng]);

    if (bounds.length === 1) {
      map.setView(bounds[0], 12);
      return;
    }

    if (bounds.length > 1) {
      map.fitBounds(bounds, {
        padding: [36, 36],
        maxZoom: 14,
      });
    }
  }, [map, points]);

  return null;
}

function PropertyBrowseMap({ properties }) {
  const navigate = useNavigate();
  const [useGoogle, setUseGoogle] = useState(() => hasGoogleMapsKey());
  const mapContainerRef = useRef(null);

  const points = useMemo(
    () =>
      properties
        .map((property) => ({
          property,
          lat: Number(property.location?.latitude),
          lng: Number(property.location?.longitude),
        }))
        .filter(
          (point) =>
            Number.isFinite(point.lat) && Number.isFinite(point.lng)
        ),
    [properties]
  );

  useEffect(() => {
    if (!useGoogle || points.length === 0) return;

    let cancelled = false;

    loadGoogleMaps()
      .then((maps) => {
        if (cancelled || !mapContainerRef.current) return;

        const map = new maps.Map(mapContainerRef.current, {
          center: { lat: points[0].lat, lng: points[0].lng },
          zoom: 12,
        });

        const bounds = new maps.LatLngBounds();
        const infoWindow = new maps.InfoWindow();

        points.forEach(({ property, lat, lng }) => {
          const pos = { lat, lng };
          bounds.extend(pos);

          const marker = new maps.Marker({
            map,
            position: pos,
            title: property.title,
          });

          marker.addListener("click", () => {
            const container = document.createElement("div");
            container.style.fontFamily = "inherit";
            container.innerHTML = `
              <strong>${property.title.replace(/</g, "&lt;")}</strong>
              <p style="margin:4px 0;">₹${Number(property.monthlyRent).toLocaleString("en-IN")} / month</p>
            `;
            const btn = document.createElement("button");
            btn.type = "button";
            btn.textContent = "View details";
            btn.style.cssText =
              "color:#16a34a;font-weight:700;background:none;border:none;cursor:pointer;padding:0;";
            btn.onclick = () => navigate(`/properties/${property._id}`);
            container.appendChild(btn);

            infoWindow.setContent(container);
            infoWindow.open({ anchor: marker, map });
          });
        });

        if (points.length === 1) {
          map.setCenter({ lat: points[0].lat, lng: points[0].lng });
          map.setZoom(13);
        } else {
          map.fitBounds(bounds, 48);
        }
      })
      .catch(() => {
        if (!cancelled) setUseGoogle(false);
      });

    return () => {
      cancelled = true;
    };
  }, [useGoogle, points, navigate]);

  if (!points.length) {
    return (
      <p className="location-unavailable">
        None of these listings have map coordinates yet.
      </p>
    );
  }

  const center = [points[0].lat, points[0].lng];

  return (
    <div className="browse-map">
      {useGoogle ? (
        <div
          ref={mapContainerRef}
          style={{ height: "520px", width: "100%" }}
        />
      ) : (
        <MapContainer
          center={center}
          zoom={12}
          scrollWheelZoom
          style={{ height: "520px", width: "100%" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapBoundsController points={points} />
          {points.map(({ property, lat, lng }) => (
            <Marker key={property._id} position={[lat, lng]}>
              <Popup>
                <strong>{property.title}</strong>
                <p>
                  ₹{Number(property.monthlyRent).toLocaleString("en-IN")} / month
                </p>
                <Link to={`/properties/${property._id}`}>View details</Link>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      )}
    </div>
  );
}

export default PropertyBrowseMap;
