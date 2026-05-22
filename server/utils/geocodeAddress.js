const geocodeAddress = async (address) => {
  try {
    const query = encodeURIComponent(address);

    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${query}`,
      {
        headers: {
          "User-Agent": "TechStore/1.0 (student-project)",
        },
      }
    );

    const data = await response.json();

    if (!Array.isArray(data) || data.length === 0) {
      return {
        lat: null,
        lng: null,
      };
    }

    return {
      lat: Number(data[0].lat),
      lng: Number(data[0].lon),
    };
  } catch (error) {
    console.error("Geocode error:", error.message);
    return {
      lat: null,
      lng: null,
    };
  }
};

module.exports = geocodeAddress;