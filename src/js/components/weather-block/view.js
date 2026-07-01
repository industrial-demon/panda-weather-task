import { formatCity } from "../../utils/index.js";

export class WeatherBlockView {
  constructor(model) {
    this.model = model;
  }

  render(actions) {
    const template = document.createElement("template");
    template.innerHTML = `
      <article class="weather-block" data-block-id="${this.model.block.id}">
        <div class="block-top">
          ${this.headerMarkup()}
          <div class="block-actions">
            ${this.model.readonly ? `<button class="icon-button favorite-button is-active" type="button" data-action="remove-favorite" title="${this.model.t("removeFavorite")}">&#9733;</button>` : ""}
            ${this.model.readonly ? "" : `<button class="icon-button remove-button" type="button" data-action="remove" title="${this.model.t("removeBlock")}">&times;</button>`}
          </div>
        </div>
        <div class="view-toggle">
          <button class="view-button ${this.model.block.mode === "day" ? "is-active" : ""}" type="button" data-action="mode" data-mode="day">${this.model.t("day")}</button>
          <button class="view-button ${this.model.block.mode === "week" ? "is-active" : ""}" type="button" data-action="mode" data-mode="week">${this.model.t("week")}</button>
        </div>
        ${this.contentMarkup()}
      </article>
    `;
    const element = template.content.firstElementChild;
    this.bindEvents(element, actions);
    return element;
  }

  bindEvents(element, actions) {
    element.addEventListener("click", (event) => {
      const button = event.target.closest("[data-action]");
      if (!button) return;

      const { action, mode } = button.dataset;
      if (action === "mode") actions.onModeChange(mode);
      if (action === "remove-favorite") actions.onFavoriteRemove();
      if (action === "remove") actions.onRemoveRequest();
    });
  }

  headerMarkup() {
    if (this.model.readonly) {
      return `<div><h2 class="city-name">${formatCity(this.model.block.city)}</h2></div>`;
    }

    return `<div data-city-search></div>`;
  }

  contentMarkup() {
    if (this.model.block.loading) {
      return `<div class="loader" aria-label="${this.model.t("loading")}"></div>`;
    }

    if (this.model.block.error) {
      return `<div class="message-box"><strong>${this.model.t("apiError")}</strong><span>${this.model.block.error}</span></div>`;
    }

    if (!this.model.hasWeather) {
      return `<div class="message-box"><strong>${this.model.t("chooseCity")}</strong><span>${this.model.t("chooseCityText")}</span></div>`;
    }

    return `
      <div data-weather-card></div>
      <div data-weather-chart></div>
    `;
  }
}
