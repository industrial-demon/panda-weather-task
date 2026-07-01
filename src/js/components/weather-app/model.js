import {
  BLOCKS_KEY,
  FAVORITES_KEY,
  LANG_KEY,
  MAX_BLOCKS,
  MAX_FAVORITES,
} from "../../constants/index.js";
import { cityKey, storage } from "../../utils/index.js";

export class WeatherAppModel {
  constructor(store = storage) {
    this.store = store;
    this.lang = this.store.get(LANG_KEY, "uk");
    this.blocks = this.store.get(BLOCKS_KEY, null) || [this.createBlock()];
    this.favorites = this.store.get(FAVORITES_KEY, []);
  }

  createBlock(city = null) {
    return {
      id: crypto.randomUUID(),
      city,
      mode: "day",
    };
  }

  setLanguage(lang) {
    this.lang = lang;
    this.store.set(LANG_KEY, lang);
  }

  addBlock() {
    if (this.blocks.length >= MAX_BLOCKS) {
      return { ok: false, reason: "maxBlocks" };
    }

    const block = this.createBlock();
    this.blocks.push(block);
    this.saveBlocks();
    return { ok: true, block };
  }

  removeBlock(id) {
    if (this.blocks.length === 1) {
      this.blocks[0] = this.createBlock();
    } else {
      this.blocks = this.blocks.filter((block) => block.id !== id);
    }

    this.saveBlocks();
  }

  setBlockMode(id, mode) {
    const block = this.findBlock(id);
    if (!block) return false;

    block.mode = mode;
    this.saveBlocks();
    this.saveFavorites();
    return true;
  }

  setBlockCity(block, city) {
    block.city = city;
    this.saveBlocks();
  }

  setBlockLoading(block, loading) {
    block.loading = loading;
  }

  setBlockError(block, error) {
    block.error = error;
  }

  setBlockWeather(block, weather, forecast) {
    block.weather = weather;
    block.forecast = forecast;
  }

  normalizeCurrentLocation(block, weather) {
    if (!block.city?.isCurrentLocation || !weather?.name) return;

    block.city = {
      ...block.city,
      name: weather.name,
      state: "",
      country: weather.sys?.country || block.city.country || "",
    };
  }

  shouldRefreshFirstBlockLocation(block) {
    if (!block?.city) return false;
    return block.city.isCurrentLocation || block.city.source !== "manual";
  }

  toggleFavorite(id) {
    const block = this.findBlock(id);
    if (!block?.city) return { ok: false };

    if (this.isFavorite(block.city)) {
      this.favorites = this.favorites.filter((favorite) => cityKey(favorite.city) !== cityKey(block.city));
      this.saveFavorites();
      return { ok: true, status: "removed" };
    }

    if (this.favorites.length >= MAX_FAVORITES) {
      return { ok: false, reason: "maxFavorites" };
    }

    this.favorites.push({
      id: crypto.randomUUID(),
      city: block.city,
      mode: block.mode,
      weather: block.weather,
      forecast: block.forecast,
      loading: false,
      error: "",
    });
    this.saveFavorites();
    return { ok: true, status: "added" };
  }

  removeFavorite(id) {
    this.favorites = this.favorites.filter((favorite) => favorite.id !== id);
    this.saveFavorites();
  }

  findBlock(id) {
    return this.blocks.find((block) => block.id === id) || this.favorites.find((block) => block.id === id);
  }

  findEditableBlock(id) {
    return this.blocks.find((block) => block.id === id);
  }

  isFavorite(city) {
    return Boolean(city && this.favorites.some((favorite) => cityKey(favorite.city) === cityKey(city)));
  }

  saveBlocks() {
    this.store.set(
      BLOCKS_KEY,
      this.blocks.map(({ id, city, mode }) => ({ id, city, mode }))
    );
  }

  saveFavorites() {
    this.store.set(
      FAVORITES_KEY,
      this.favorites.map(({ id, city, mode }) => ({ id, city, mode }))
    );
  }
}
