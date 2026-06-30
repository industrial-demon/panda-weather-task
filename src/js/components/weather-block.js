import { translations } from "../constants/index.js";
import { formatCity } from "../utils/index.js";
import "./city-search.js";
import "./weather-card.js";
import "./weather-chart.js";

export class WeatherBlockElement extends HTMLElement {
  set state(value) {
    this.block = value.block;
    this.lang = value.lang;
    this.readonly = Boolean(value.readonly);
    this.isFavorite = Boolean(value.isFavorite);
    this.api = value.api;
    this.render();
  }

  connectedCallback() {
    this.addEventListener("click", (event) => this.onClick(event));
  }

  t(path) {
    return path.split(".").reduce((acc, part) => acc?.[part], translations[this.lang]) || path;
  }

  render() {
    if (!this.block) return;

    this.innerHTML = `
      <article class="weather-block" data-block-id="${this.block.id}">
        <div class="block-top">
          ${this.readonly ? `<div><h2 class="city-name">${formatCity(this.block.city)}</h2></div>` : "<city-search></city-search>"}
          <div class="block-actions">
            ${this.readonly ? `<button class="icon-button favorite-button is-active" type="button" data-action="remove-favorite" title="${this.t("removeFavorite")}">★</button>` : ""}
            ${this.readonly ? "" : `<button class="icon-button remove-button" type="button" data-action="remove" title="${this.t("removeBlock")}">×</button>`}
          </div>
        </div>
        <div class="view-toggle">
          <button class="view-button ${this.block.mode === "day" ? "is-active" : ""}" type="button" data-action="mode" data-mode="day">${this.t("day")}</button>
          <button class="view-button ${this.block.mode === "week" ? "is-active" : ""}" type="button" data-action="mode" data-mode="week">${this.t("week")}</button>
        </div>
        ${this.contentMarkup()}
      </article>
    `;

    this.hydrateChildren();
  }

  contentMarkup() {
    if (this.block.loading) {
      return `<div class="loader" aria-label="${this.t("loading")}"></div>`;
    }

    if (this.block.error) {
      return `<div class="message-box"><strong>${this.t("apiError")}</strong><span>${this.block.error}</span></div>`;
    }

    if (!this.block.city || !this.block.weather) {
      return `<div class="message-box"><strong>${this.t("chooseCity")}</strong><span>${this.t("chooseCityText")}</span></div>`;
    }

    return `
      <weather-card></weather-card>
      <weather-chart></weather-chart>
    `;
  }

  hydrateChildren() {
    const search = this.querySelector("city-search");
    if (search) {
      search.state = {
        blockId: this.block.id,
        city: this.block.city,
        lang: this.lang,
        api: this.api,
      };
    }

    const childState = {
      block: this.block,
      lang: this.lang,
      readonly: this.readonly,
      isFavorite: this.isFavorite,
    };

    const card = this.querySelector("weather-card");
    if (card) card.state = childState;

    const chart = this.querySelector("weather-chart");
    if (chart) chart.state = childState;
  }

  onClick(event) {
    const button = event.target.closest("[data-action]");
    if (!button) return;

    const { action, mode } = button.dataset;
    if (action === "mode") this.emit("mode-change", { mode });
    if (action === "remove-favorite") this.emit("favorite-remove");
    if (action === "remove") this.emit("remove-request");
  }

  emit(name, detail = {}) {
    this.dispatchEvent(
      new CustomEvent(name, {
        bubbles: true,
        detail: {
          id: this.block.id,
          ...detail,
        },
      })
    );
  }
}

if (!customElements.get("weather-block")) {
  customElements.define("weather-block", WeatherBlockElement);
}
