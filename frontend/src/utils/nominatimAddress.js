export function mapNominatimAddress(address = {}) {
  const city =
    address.city ||
    address.town ||
    address.village ||
    address.municipality ||
    "";

  const rawPin = String(address.postcode || "").replace(/\s/g, "");

  return {
    houseNumber: address.house_number || "",
    street: address.road || address.pedestrian || "",
    area:
      address.suburb ||
      address.neighbourhood ||
      address.city_district ||
      address.quarter ||
      "",
    villageTown: address.village || address.hamlet || "",
    city,
    district: address.state_district || address.county || "",
    state: address.state || "",
    pinCode: /^\d{6}$/.test(rawPin) ? rawPin : "",
    country: address.country || "India",
  };
}
