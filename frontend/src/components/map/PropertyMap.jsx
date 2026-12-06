
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
} from "react-leaflet";
import "./leafletSetup";

function PropertyMap({ latitude, longitude, title }) {
  const lat = Number(latitude);
  const lng = Number(longitude);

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

  if (!validCoordinates) {
    return (
      <p className="location-unavailable">
        Location coordinates are not available for this property.
      </p>
    );
  }

  return (
    <div className="property-map">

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
          <Popup>
            {title}
          </Popup>
        </Marker>

      </MapContainer>

      <a
        className="directions-link"
        href={`https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${lat}%2C${lng}`}
        target="_blank"
        rel="noreferrer"
      >
        Get Directions
      </a>

    </div>
  );
}

export default PropertyMap;
