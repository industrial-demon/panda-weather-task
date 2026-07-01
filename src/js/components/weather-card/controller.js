import { WeatherCardModel } from "./model.js";
import { WeatherCardView } from "./view.js";

export class WeatherCardController {
  constructor({ state, actions }) {
    this.model = new WeatherCardModel(state);
    this.actions = actions;
    this.view = new WeatherCardView(this.model);
  }

  render() {
    this.element = this.view.render();
    this.bindEvents();
    return this.element;
  }

  bindEvents() {
    this.element.addEventListener("click", (event) => {
      if (!event.target.closest("[data-action='favorite']")) return;
      this.actions.onFavoriteToggle();
    });
  }
}
