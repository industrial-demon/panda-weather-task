import { translations } from "../constants/index.js";
import { average, formatTemp, groupForecastByDate } from "../utils/index.js";

export class WeatherCardElement extends HTMLElement {
  set state(value) {
    this.block = value.block;
    this.lang = value.lang;
    this.readonly = Boolean(value.readonly);
    this.isFavorite = Boolean(value.isFavorite);
    this.render();
  }

  connectedCallback() {
    this.addEventListener("click", (event) => this.onClick(event));
  }

  t(path) {
    return path.split(".").reduce((acc, part) => acc?.[part], translations[this.lang]) || path;
  }

  render() {
    if (!this.block?.weather) {
      this.innerHTML = "";
      return;
    }

    const weather = this.block.weather;
    const description = weather.weather?.[0]?.description || "";
    const dailyForecast = this.getDailyForecast();

    this.innerHTML = `
      <div class="weather-card">
        <div class="city-line">
          <div>
            <h2 class="city-name">${this.block.city?.name || weather.name || ""}</h2>
            <p class="weather-desc">${description}</p>
          </div>
          ${this.readonly ? "" : this.favoriteButton()}
        </div>
        <div class="temperature">${formatTemp(weather.main.temp)}</div>
        <div class="metric-grid">
          <div class="metric-row"><span>${this.t("labels.feels")}</span><strong>${formatTemp(weather.main.feels_like)}</strong></div>
          <div class="metric-row"><span>${this.t("labels.humidity")}</span><strong>${weather.main.humidity}%</strong></div>
          <div class="metric-row"><span>${this.t("labels.wind")}</span><strong>${Math.round(weather.wind.speed)} m/s</strong></div>
          <div class="metric-row"><span>${this.t("labels.pressure")}</span><strong>${weather.main.pressure} hPa</strong></div>
        </div>
        <div class="forecast-list">
          ${dailyForecast.map((item) => `<div class="forecast-item"><span>${item.label}</span><strong>${item.temp}°</strong></div>`).join("")}
        </div>
      </div>
    `;
  }

  favoriteButton() {
    const title = this.isFavorite ? this.t("removeFavorite") : this.t("addFavorite");
    return `<button class="icon-button favorite-button ${this.isFavorite ? "is-active" : ""}" type="button" data-action="favorite" title="${title}">${this.isFavorite ? "★" : "☆"}</button>`;
  }

  getDailyForecast() {
    const forecast = this.block.forecast;
    if (!forecast?.list?.length) return [];

    const groups = groupForecastByDate(forecast.list);
    return Object.keys(groups)
      .slice(0, 5)
      .map((date) => {
        const items = groups[date];
        return {
          label: new Date(date).toLocaleDateString(this.lang, { weekday: "short" }),
          temp: Math.round(average(items.map((item) => item.main.temp))),
        };
      });
  }

  onClick(event) {
    if (!event.target.closest("[data-action='favorite']")) return;
    this.dispatchEvent(
      new CustomEvent("favorite-toggle", {
        bubbles: true,
        detail: { id: this.block.id },
      })
    );
  }
}

if (!customElements.get("weather-card")) {
  customElements.define("weather-card", WeatherCardElement);
}
