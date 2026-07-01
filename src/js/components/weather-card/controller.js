import { WeatherCardModel } from "./model.js";
import { WeatherCardView } from "./view.js";

export class WeatherCardController {
  constructor({ state, actions }) {
    this.model = new WeatherCardModel(state);
    this.actions = actions;
    this.view = new WeatherCardView(this.model);
  }

  render() {
    this.element = this.view.render({
      onFavoriteToggle: () => this.actions.onFavoriteToggle(),
    });
    return this.element;
  }
}
