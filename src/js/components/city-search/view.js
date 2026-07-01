import { formatCity } from "../../utils/index.js";

export class CitySearchView {
  constructor(model) {
    this.model = model;
  }

  render() {
    const template = document.createElement("template");
    template.innerHTML = `
      <div class="search-shell">
        <input class="search-input" type="text" placeholder="${this.model.t("search")}" value="${this.model.city ? formatCity(this.model.city) : ""}" autocomplete="off">
        <div class="suggestions is-hidden"></div>
      </div>
    `;
    return template.content.firstElementChild;
  }

  renderSuggestions(root, cities) {
    const suggestionsEl = root.querySelector(".suggestions");
    if (!suggestionsEl) return;

    if (!cities.length) {
      suggestionsEl.innerHTML = `<button class="suggestion-button" type="button" disabled>${this.model.t("noResults")}</button>`;
    } else {
      suggestionsEl.innerHTML = cities
        .map((city) => {
          const encodedCity = encodeURIComponent(JSON.stringify(city));
          return `<button class="suggestion-button" type="button" data-city="${encodedCity}">${formatCity(city)}</button>`;
        })
        .join("");
    }

    suggestionsEl.classList.remove("is-hidden");
  }
}
