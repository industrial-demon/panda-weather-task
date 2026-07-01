import { WeatherApi } from "../../api/index.js";
import { DEFAULT_CITY_QUERY } from "../../constants/index.js";
import { WeatherAppModel } from "./model.js";
import { WeatherAppView } from "./view.js";

export class WeatherAppController {
  constructor(root, { api = new WeatherApi() } = {}) {
    this.model = new WeatherAppModel();
    this.view = new WeatherAppView(root, this.model, this);
    this.api = api;
  }

  init() {
    this.render();
    this.loadInitialWeather();
  }

  render() {
    this.view.render();
  }

  destroy() {
    this.view.destroyChildren();
    this.view.root.innerHTML = "";
  }

  searchCities(query) {
    return this.api.searchCities(query);
  }

  async loadInitialWeather() {
    const firstBlock = this.model.blocks[0];

    if (this.model.shouldRefreshFirstBlockLocation(firstBlock)) {
      await this.loadDefaultCity(firstBlock);
      await this.reloadBlocks(this.model.blocks.slice(1));
      await this.reloadBlocks(this.model.favorites);
      return;
    }

    if (this.model.blocks.some((block) => block.city)) {
      await this.reloadBlocks(this.model.blocks);
      await this.reloadBlocks(this.model.favorites);
      return;
    }

    await this.loadDefaultCity(firstBlock);
  }

  async loadDefaultCity(block) {
    const location = await this.api.getLocationFromBrowser();
    if (location) {
      await this.loadCityIntoBlock(block, location);
      return;
    }

    await this.loadFallbackCity(block);
  }

  async loadFallbackCity(block) {
    try {
      const cities = await this.api.searchCities(DEFAULT_CITY_QUERY);
      if (cities[0]) {
        await this.loadCityIntoBlock(block, {
          ...cities[0],
          source: "manual",
        });
      }
    } catch (error) {
      this.model.setBlockError(block, error.message);
      this.render();
    }
  }

  async reloadBlocks(blocks) {
    await Promise.all(blocks.filter((block) => block.city).map((block) => this.loadWeatherForBlock(block)));
  }

  async loadCityIntoBlock(block, city) {
    this.model.setBlockCity(block, city);
    await this.loadWeatherForBlock(block);
  }

  async loadWeatherForBlock(block) {
    if (!block.city) return;

    this.model.setBlockLoading(block, true);
    this.model.setBlockError(block, "");
    this.render();

    try {
      const [weather, forecast] = await Promise.all([
        this.api.getCurrentWeather(block.city, this.model.lang),
        this.api.getForecast(block.city, this.model.lang),
      ]);
      this.model.setBlockWeather(block, weather, forecast);
      this.model.normalizeCurrentLocation(block, weather);
    } catch (error) {
      this.model.setBlockError(block, error.message);
    } finally {
      this.model.setBlockLoading(block, false);
      this.model.saveBlocks();
      this.model.saveFavorites();
      this.render();
    }
  }

  async selectCity(id, city) {
    const block = this.model.findEditableBlock(id);
    if (!block) return;
    await this.loadCityIntoBlock(block, city);
  }

  setMode(id, mode) {
    if (this.model.setBlockMode(id, mode)) {
      this.render();
    }
  }

  addBlock() {
    const result = this.model.addBlock();
    if (result.ok) this.render();
    return result;
  }

  removeBlock(id) {
    this.model.removeBlock(id);
    this.render();
  }

  toggleFavorite(id) {
    const result = this.model.toggleFavorite(id);
    if (result.ok) this.render();
    return result;
  }

  removeFavorite(id) {
    this.model.removeFavorite(id);
    this.render();
  }

  async changeLanguage(lang) {
    this.model.setLanguage(lang);
    this.render();
    await this.reloadBlocks([...this.model.blocks, ...this.model.favorites]);
  }
}
