import { CitySearchModel } from "./model.js";
import { CitySearchView } from "./view.js";

export class CitySearchController {
  constructor({ state, actions }) {
    this.model = new CitySearchModel(state);
    this.actions = actions;
    this.view = new CitySearchView(this.model);
  }

  render() {
    this.element = this.view.render({
      onSearch: (query) => this.fetchSuggestions(query),
      onCitySelect: (city) => this.actions.onCitySelect(city),
    });
    return this.element;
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
