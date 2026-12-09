let googleMapsPromise = null;

export function hasGoogleMapsKey() {
  return Boolean(import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim());
}

export function loadGoogleMaps() {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim();

  if (!apiKey) {
    return Promise.reject(new Error("Google Maps API key not configured"));
  }

  if (window.google?.maps) {
    return Promise.resolve(window.google.maps);
  }

  if (googleMapsPromise) {
    return googleMapsPromise;
  }

  googleMapsPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-rentnest-gmaps="true"]');
    if (existing) {
      existing.addEventListener("load", () => resolve(window.google.maps));
      existing.addEventListener("error", () =>
        reject(new Error("Failed to load Google Maps script"))
      );
      return;
    }

    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(
      apiKey
    )}&libraries=places`;
    script.async = true;
    script.defer = true;
    script.dataset.rentnestGmaps = "true";

    script.onload = () => {
      if (window.google?.maps) {
        resolve(window.google.maps);
      } else {
        reject(new Error("Google Maps failed to initialize"));
      }
    };

    script.onerror = () => {
      googleMapsPromise = null;
      reject(new Error("Unable to load Google Maps JavaScript API"));
    };

    document.head.appendChild(script);
  });

  return googleMapsPromise;
}

export function mapGoogleAddressComponents(components = []) {
  const get = (types) => {
    const match = components.find((comp) =>
      types.some((type) => comp.types?.includes(type))
    );
    return match?.long_name || "";
  };

  const rawPin = get(["postal_code"]).replace(/\s/g, "");

  return {
    houseNumber: get(["street_number", "premise"]),
    street: get(["route"]),
    area: get([
      "sublocality_level_1",
      "sublocality",
      "neighborhood",
    ]),
    villageTown: get(["sublocality_level_2"]),
    city: get(["locality", "administrative_area_level_3"]),
    district: get(["administrative_area_level_2"]),
    state: get(["administrative_area_level_1"]),
    pinCode: /^\d{6}$/.test(rawPin) ? rawPin : "",
    country: get(["country"]) || "India",
  };
}
