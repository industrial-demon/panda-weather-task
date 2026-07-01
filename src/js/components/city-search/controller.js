import { debounce } from "../../utils/index.js";
import { CitySearchModel } from "./model.js";
import { CitySearchView } from "./view.js";

export class CitySearchController {
  constructor({ state, actions }) {
    this.model = new CitySearchModel(state);
    this.actions = actions;
    this.view = new CitySearchView(this.model);
    this.debouncedSearch = debounce((query) => this.fetchSuggestions(query));
  }

  render() {
    this.element = this.view.render();
    this.bindEvents();
    return this.element;
  }

  bindEvents() {
    this.element.addEventListener("input", (event) => this.onInput(event));
    this.element.addEventListener("click", (event) => this.onClick(event));
  }

  onInput(event) {
    if (!event.target.matches(".search-input")) return;

    const query = event.target.value.trim();
    const suggestionsEl = this.element.querySelector(".suggestions");
    if (query.length < 2) {
      suggestionsEl?.classList.add("is-hidden");
      return;
    }

    this.debouncedSearch(query);
  }

  onClick(event) {
    const suggestion = event.target.closest("[data-city]");
    if (!suggestion) return;

    const city = {
      ...JSON.parse(decodeURIComponent(suggestion.dataset.city)),
      source: "manual",
    };
    this.actions.onCitySelect(city);
  }

  async fetchSuggestions(query) {
    try {
      const cities = await this.actions.searchCities(query);
      this.view.renderSuggestions(this.element, cities);
    } catch {
      this.view.renderSuggestions(this.element, []);
    }
  }
}
