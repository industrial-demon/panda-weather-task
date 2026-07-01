import { CitySearchController } from "../city-search/index.js";
import { WeatherCardController } from "../weather-card/index.js";
import { WeatherChartController } from "../weather-chart/index.js";
import { WeatherBlockModel } from "./model.js";
import { WeatherBlockView } from "./view.js";

export class WeatherBlockController {
  constructor({ state, actions }) {
    this.model = new WeatherBlockModel(state);
    this.actions = actions;
    this.childControllers = [];
  }

  render() {
    this.view = new WeatherBlockView(this.model);
    this.element = this.view.render();
    this.bindEvents();
    this.renderChildren();
    return this.element;
  }

  bindEvents() {
    this.element.addEventListener("click", (event) => {
      const button = event.target.closest("[data-action]");
      if (!button) return;

      const { action, mode } = button.dataset;
      if (action === "mode") this.actions.onModeChange(mode);
      if (action === "remove-favorite") this.actions.onFavoriteRemove();
      if (action === "remove") this.actions.onRemoveRequest();
    });
  }

  renderChildren() {
    const searchRoot = this.element.querySelector("[data-city-search]");
    if (searchRoot) {
      const searchController = new CitySearchController({
        state: {
          blockId: this.model.block.id,
          city: this.model.block.city,
          lang: this.model.lang,
        },
        actions: {
          searchCities: this.actions.searchCities,
          onCitySelect: this.actions.onCitySelect,
        },
      });
      searchRoot.append(searchController.render());
      this.childControllers.push(searchController);
    }

    const cardRoot = this.element.querySelector("[data-weather-card]");
    if (cardRoot) {
      const cardController = new WeatherCardController({
        state: {
          block: this.model.block,
          lang: this.model.lang,
          readonly: this.model.readonly,
          isFavorite: this.model.isFavorite,
        },
        actions: {
          onFavoriteToggle: this.actions.onFavoriteToggle,
        },
      });
      cardRoot.replaceWith(cardController.render());
      this.childControllers.push(cardController);
    }

    const chartRoot = this.element.querySelector("[data-weather-chart]");
    if (chartRoot) {
      const chartController = new WeatherChartController({
        state: {
          block: this.model.block,
          lang: this.model.lang,
        },
      });
      chartRoot.replaceWith(chartController.render());
      this.childControllers.push(chartController);
    }
  }

  destroy() {
    this.childControllers.forEach((controller) => controller.destroy?.());
    this.childControllers = [];
  }
}
