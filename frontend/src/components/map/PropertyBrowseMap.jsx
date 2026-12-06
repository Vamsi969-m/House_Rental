import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import { Link } from "react-router-dom";
import "./leafletSetup";

function PropertyBrowseMap({ properties }) {
  const points = properties
    .map((property) => ({
      property,
      lat: Number(property.location?.latitude),
      lng: Number(property.location?.longitude),
    }))
    .filter(
      (point) =>
        Number.isFinite(point.lat) &&
        Number.isFinite(point.lng)
    );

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
    </div>
  );
}

export default PropertyBrowseMap;
