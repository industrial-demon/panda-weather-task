import { formatTemp } from "../../utils/index.js";

export class WeatherCardView {
  constructor(model) {
    this.model = model;
  }

  render(actions) {
    const weather = this.model.block.weather;
    const description = weather.weather?.[0]?.description || "";
    const dailyForecast = this.model.getDailyForecast();
    const template = document.createElement("template");

    template.innerHTML = `
      <div class="weather-card">
        <div class="city-line">
          <div>
            <h2 class="city-name">${this.model.block.city?.name || weather.name || ""}</h2>
            <p class="weather-desc">${description}</p>
          </div>
          ${this.model.readonly ? "" : this.favoriteButton()}
        </div>
        <div class="temperature">${formatTemp(weather.main.temp)}</div>
        <div class="metric-grid">
          <div class="metric-row"><span>${this.model.t("labels.feels")}</span><strong>${formatTemp(weather.main.feels_like)}</strong></div>
          <div class="metric-row"><span>${this.model.t("labels.humidity")}</span><strong>${weather.main.humidity}%</strong></div>
          <div class="metric-row"><span>${this.model.t("labels.wind")}</span><strong>${Math.round(weather.wind.speed)} m/s</strong></div>
          <div class="metric-row"><span>${this.model.t("labels.pressure")}</span><strong>${weather.main.pressure} hPa</strong></div>
        </div>
        <div class="forecast-list">
          ${dailyForecast.map((item) => `<div class="forecast-item"><span>${item.label}</span><strong>${item.temp}&deg;</strong></div>`).join("")}
        </div>
      </div>
    `;
    const element = template.content.firstElementChild;
    this.bindEvents(element, actions);
    return element;
  }

  bindEvents(element, actions) {
    element.addEventListener("click", (event) => {
      if (!event.target.closest("[data-action='favorite']")) return;
      actions.onFavoriteToggle();
    });
  }

  favoriteButton() {
    const title = this.model.isFavorite ? this.model.t("removeFavorite") : this.model.t("addFavorite");
    const icon = this.model.isFavorite ? "&#9733;" : "&#9734;";
    return `<button class="icon-button favorite-button ${this.model.isFavorite ? "is-active" : ""}" type="button" data-action="favorite" title="${title}">${icon}</button>`;
  }
}
