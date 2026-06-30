import { translations } from "../constants/index.js";
import { debounce, formatCity } from "../utils/index.js";

export class CitySearchElement extends HTMLElement {
  constructor() {
    super();
    this.searchCities = debounce((query) => this.fetchSuggestions(query));
  }

  set state(value) {
    this.blockId = value.blockId;
    this.city = value.city;
    this.lang = value.lang;
    this.api = value.api;
    this.render();
  }

  connectedCallback() {
    this.addEventListener("input", (event) => this.onInput(event));
    this.addEventListener("click", (event) => this.onClick(event));
  }

  t(path) {
    return path.split(".").reduce((acc, part) => acc?.[part], translations[this.lang]) || path;
  }

  render() {
    this.innerHTML = `
      <div class="search-shell">
        <input class="search-input" type="text" placeholder="${this.t("search")}" value="${this.city ? formatCity(this.city) : ""}" autocomplete="off">
        <div class="suggestions is-hidden"></div>
      </div>
    `;
  }

  onInput(event) {
    if (!event.target.matches(".search-input")) return;

    const query = event.target.value.trim();
    const suggestionsEl = this.querySelector(".suggestions");
    if (query.length < 2) {
      suggestionsEl?.classList.add("is-hidden");
      return;
    }

    this.searchCities(query);
  }

  onClick(event) {
    const suggestion = event.target.closest("[data-city]");
    if (!suggestion) return;

    const city = {
      ...JSON.parse(decodeURIComponent(suggestion.dataset.city)),
      source: "manual",
    };
    this.emit("city-select", { city });
  }

  async fetchSuggestions(query) {
    try {
      const cities = await this.api.searchCities(query);
      this.renderSuggestions(cities);
    } catch {
      this.renderSuggestions([]);
    }
  }

  renderSuggestions(cities) {
    const suggestionsEl = this.querySelector(".suggestions");
    if (!suggestionsEl) return;

    if (!cities.length) {
      suggestionsEl.innerHTML = `<button class="suggestion-button" type="button" disabled>${this.t("noResults")}</button>`;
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

  emit(name, detail = {}) {
    this.dispatchEvent(
      new CustomEvent(name, {
        bubbles: true,
        detail: {
          id: this.blockId,
          ...detail,
        },
      })
    );
  }
}

if (!customElements.get("city-search")) {
  customElements.define("city-search", CitySearchElement);
}
