export const API_KEY = "0ae751b1fa8b9ff36bfab04c3c9487f4";
export const WEATHER_BASE_URL = "https://api.openweathermap.org/data/2.5";
export const GEO_BASE_URL = "https://api.openweathermap.org/geo/1.0";
export const IP_LOCATION_URL = "https://ipapi.co/json/";
export const MAX_BROWSER_LOCATION_ACCURACY_METERS = 25000;

export class WeatherApi {
  constructor({
    apiKey = API_KEY,
    weatherBaseUrl = WEATHER_BASE_URL,
    geoBaseUrl = GEO_BASE_URL,
    ipLocationUrl = IP_LOCATION_URL,
  } = {}) {
    this.apiKey = apiKey;
    this.weatherBaseUrl = weatherBaseUrl;
    this.geoBaseUrl = geoBaseUrl;
    this.ipLocationUrl = ipLocationUrl;
  }

  async request(url, params = {}) {
    const query = new URLSearchParams({
      appid: this.apiKey,
      ...params,
    });

    try {
      if (window.axios) {
        const response = await window.axios.get(url, {
          params: Object.fromEntries(query),
        });
        return response.data;
      }

      const response = await fetch(`${url}?${query.toString()}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data?.message || response.statusText);
      return data;
    } catch (error) {
      const message = error.response?.data?.message || error.message || "Request failed";
      throw new Error(message);
    }
  }

  searchCities(query, limit = 5) {
    return this.request(`${this.geoBaseUrl}/direct`, {
      q: query,
      limit,
    });
  }

  getCurrentWeather(city, lang) {
    return this.request(`${this.weatherBaseUrl}/weather`, {
      lat: city.lat,
      lon: city.lon,
      units: "metric",
      lang,
    });
  }

  getForecast(city, lang) {
    return this.request(`${this.weatherBaseUrl}/forecast`, {
      lat: city.lat,
      lon: city.lon,
      units: "metric",
      lang,
    });
  }

  getLocationFromBrowser() {
    if (!navigator.geolocation) return Promise.resolve(null);

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = Number(position.coords.latitude);
          const lon = Number(position.coords.longitude);
          const accuracy = Number(position.coords.accuracy);

          if (!this.isValidCoords(lat, lon) || !this.isUsefulBrowserAccuracy(accuracy)) {
            resolve(null);
            return;
          }

          resolve({
            name: "Current location",
            state: "",
            country: "",
            lat,
            lon,
            accuracy,
            isCurrentLocation: true,
            source: "browser",
          });
        },
        () => resolve(null),
        {
          enableHighAccuracy: true,
          maximumAge: 0,
          timeout: 12000,
        }
      );
    });
  }

  async getLocationFromIp() {
    const data = await this.fetchIpLocation();
    const lat = Number(data?.latitude);
    const lon = Number(data?.longitude);

    if (!this.isValidCoords(lat, lon)) return null;

    return {
      name: data.city || "Current location",
      state: "",
      country: data.country_code || data.country || "",
      lat,
      lon,
      isCurrentLocation: true,
      source: "ip",
    };
  }

  isValidCoords(lat, lon) {
    return Number.isFinite(lat) && Number.isFinite(lon) && lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180;
  }

  isUsefulBrowserAccuracy(accuracy) {
    return !Number.isFinite(accuracy) || accuracy <= MAX_BROWSER_LOCATION_ACCURACY_METERS;
  }

  async fetchIpLocation() {
    if (window.axios) {
      const response = await window.axios.get(this.ipLocationUrl);
      return response.data;
    }

    const response = await fetch(this.ipLocationUrl);
    if (!response.ok) return null;
    return response.json();
  }
}
