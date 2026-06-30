import { WeatherApi } from "../api/index.js";
import {
  BLOCKS_KEY,
  DEFAULT_CITY_QUERY,
  FAVORITES_KEY,
  LANG_KEY,
  MAX_BLOCKS,
  MAX_FAVORITES,
  translations,
} from "../constants/index.js";
import { cityKey, storage } from "../utils/index.js";
import "./weather-block.js";

export class WeatherAppElement extends HTMLElement {
  constructor() {
    super();
    this.api = new WeatherApi();
    this.lang = storage.get(LANG_KEY, "uk");
    this.activeTab = "home";
    this.pendingRemoveId = null;
    this.blocks = storage.get(BLOCKS_KEY, null) || [this.createBlock()];
    this.favorites = storage.get(FAVORITES_KEY, []);
  }

  connectedCallback() {
    this.addEventListener("click", (event) => this.onClick(event));
    this.addEventListener("city-select", (event) => this.onCitySelect(event));
    this.addEventListener("mode-change", (event) => this.onModeChange(event));
    this.addEventListener("favorite-toggle", (event) => this.onFavoriteToggle(event));
    this.addEventListener("favorite-remove", (event) => this.onFavoriteRemove(event));
    this.addEventListener("remove-request", (event) => this.onRemoveRequest(event));
    this.render();
    this.loadInitialWeather();
  }

  t(path) {
    return path.split(".").reduce((acc, part) => acc?.[part], translations[this.lang]) || path;
  }

  createBlock(city = null) {
    return {
      id: crypto.randomUUID(),
      city,
      mode: "day",
    };
  }

  render() {
    document.documentElement.lang = this.lang;
    this.innerHTML = `
      <div class="page-shell">
        <header class="app-header">
          <div class="logo" aria-label="Weather app logo">Weather</div>
          <div class="header-actions">
            <button class="lang-button ${this.lang === "uk" ? "is-active" : ""}" type="button" data-lang="uk">UK</button>
            <button class="lang-button ${this.lang === "en" ? "is-active" : ""}" type="button" data-lang="en">EN</button>
          </div>
        </header>

        <nav class="tabs" aria-label="Weather sections">
          <button class="tab-button ${this.activeTab === "home" ? "is-active" : ""}" type="button" data-tab="home">${this.t("tabs.home")}</button>
          <button class="tab-button ${this.activeTab === "favorites" ? "is-active" : ""}" type="button" data-tab="favorites">${this.t("tabs.favorites")}</button>
        </nav>

        <main class="app-frame">
          <section class="tab-panel ${this.activeTab === "home" ? "is-active" : ""}" data-panel="home">
            <div class="toolbar">
              <div>
                <p class="eyebrow">${this.t("home.eyebrow")}</p>
                <h1>${this.t("home.title")}</h1>
              </div>
              <button class="icon-button add-city-button" type="button" aria-label="Add weather block" title="Add weather block">+</button>
            </div>
            <div class="weather-grid" id="homeBlocks">
              ${this.blocks.map(() => "<weather-block></weather-block>").join("")}
            </div>
          </section>

          <section class="tab-panel ${this.activeTab === "favorites" ? "is-active" : ""}" data-panel="favorites">
            <div class="toolbar">
              <div>
                <p class="eyebrow">${this.t("favorites.eyebrow")}</p>
                <h1>${this.t("favorites.title")}</h1>
              </div>
            </div>
            <div class="weather-grid" id="favoriteBlocks">
              ${this.favorites.map(() => "<weather-block></weather-block>").join("")}
            </div>
            <div class="empty-state ${this.favorites.length ? "is-hidden" : ""}" id="favoritesEmpty">
              <h2>${this.t("favorites.emptyTitle")}</h2>
              <p>${this.t("favorites.emptyText")}</p>
            </div>
          </section>
        </main>
      </div>

      <dialog class="modal" id="confirmModal" aria-labelledby="modalTitle" aria-describedby="modalText">
        <h2 id="modalTitle">${this.t("modal.title")}</h2>
        <p id="modalText">${this.t("modal.text")}</p>
        <div class="modal-actions">
          <button class="secondary-button" type="button" id="cancelModal">${this.t("modal.cancel")}</button>
          <button class="danger-button" type="button" id="confirmModalAction">${this.t("modal.confirm")}</button>
        </div>
      </dialog>

      <div class="toast is-hidden" id="toast" role="status"></div>
    `;

    this.updateChildComponents();
  }

  updateChildComponents() {
    this.querySelectorAll("#homeBlocks weather-block").forEach((element, index) => {
      const block = this.blocks[index];
      element.state = {
        block,
        lang: this.lang,
        readonly: false,
        isFavorite: this.isFavorite(block.city),
        api: this.api,
      };
    });

    this.querySelectorAll("#favoriteBlocks weather-block").forEach((element, index) => {
      const block = this.favorites[index];
      element.state = {
        block,
        lang: this.lang,
        readonly: true,
        isFavorite: true,
        api: this.api,
      };
    });
  }

  async loadInitialWeather() {
    const firstBlock = this.blocks[0];

    if (this.shouldRefreshFirstBlockLocation(firstBlock)) {
      await this.loadDefaultCity(firstBlock);
      await this.reloadBlocks(this.blocks.slice(1));
      await this.reloadBlocks(this.favorites);
      return;
    }

    if (this.blocks.some((block) => block.city)) {
      await this.reloadBlocks(this.blocks);
      await this.reloadBlocks(this.favorites);
      return;
    }

    await this.loadDefaultCity(firstBlock);
  }

  shouldRefreshFirstBlockLocation(block) {
    if (!block?.city) return false;
    return block.city.isCurrentLocation || block.city.source !== "manual";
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
      block.error = error.message;
      this.render();
    }
  }

  async reloadBlocks(blocks) {
    await Promise.all(blocks.filter((block) => block.city).map((block) => this.loadWeatherForBlock(block)));
  }

  async loadCityIntoBlock(block, city) {
    block.city = city;
    this.saveBlocks();
    await this.loadWeatherForBlock(block);
  }

  async loadWeatherForBlock(block) {
    if (!block.city) return;
    block.loading = true;
    block.error = "";
    this.render();

    try {
      const [weather, forecast] = await Promise.all([
        this.api.getCurrentWeather(block.city, this.lang),
        this.api.getForecast(block.city, this.lang),
      ]);
      block.weather = weather;
      block.forecast = forecast;
      this.normalizeCurrentLocation(block, weather);
    } catch (error) {
      block.error = error.message;
    } finally {
      block.loading = false;
      this.saveBlocks();
      this.saveFavorites();
      this.render();
    }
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

  onClick(event) {
    const tab = event.target.closest("[data-tab]");
    if (tab) {
      this.activeTab = tab.dataset.tab;
      this.render();
      return;
    }

    const lang = event.target.closest("[data-lang]");
    if (lang) {
      this.changeLanguage(lang.dataset.lang);
      return;
    }

    if (event.target.closest(".add-city-button")) {
      this.addBlock();
      return;
    }

    if (event.target.closest("#cancelModal")) {
      this.closeModal();
      return;
    }

    if (event.target.closest("#confirmModalAction")) {
      this.removePendingBlock();
      return;
    }

    const modal = this.querySelector("#confirmModal");
    if (event.target === modal && this.isDialogBackdropClick(event, modal)) {
      this.closeModal();
    }
  }

  async onCitySelect(event) {
    const block = this.findEditableBlock(event.detail.id);
    if (!block) return;
    await this.loadCityIntoBlock(block, event.detail.city);
  }

  onModeChange(event) {
    const block = this.findBlock(event.detail.id);
    if (!block) return;
    block.mode = event.detail.mode;
    this.saveBlocks();
    this.saveFavorites();
    this.render();
  }

  onFavoriteToggle(event) {
    const block = this.findBlock(event.detail.id);
    if (!block?.city) return;

    if (this.isFavorite(block.city)) {
      this.favorites = this.favorites.filter((favorite) => cityKey(favorite.city) !== cityKey(block.city));
      this.showToast(this.t("favoriteRemoved"), "success");
    } else {
      if (this.favorites.length >= MAX_FAVORITES) {
        this.showToast(this.t("maxFavorites"), "error");
        return;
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
      this.showToast(this.t("favoriteAdded"), "success");
    }

    this.saveFavorites();
    this.render();
  }

  onFavoriteRemove(event) {
    this.favorites = this.favorites.filter((favorite) => favorite.id !== event.detail.id);
    this.saveFavorites();
    this.showToast(this.t("favoriteRemoved"), "success");
    this.render();
  }

  onRemoveRequest(event) {
    this.pendingRemoveId = event.detail.id;
    this.openModal();
  }

  addBlock() {
    if (this.blocks.length >= MAX_BLOCKS) {
      this.showToast(this.t("maxBlocks"), "error");
      return;
    }

    this.blocks.push(this.createBlock());
    this.saveBlocks();
    this.render();
  }

  removePendingBlock() {
    if (!this.pendingRemoveId) return;

    if (this.blocks.length === 1) {
      this.blocks[0] = this.createBlock();
    } else {
      this.blocks = this.blocks.filter((block) => block.id !== this.pendingRemoveId);
    }

    this.pendingRemoveId = null;
    this.closeModal();
    this.saveBlocks();
    this.render();
  }

  async changeLanguage(lang) {
    this.lang = lang;
    storage.set(LANG_KEY, lang);
    await this.reloadBlocks([...this.blocks, ...this.favorites]);
    this.render();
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
    storage.set(
      BLOCKS_KEY,
      this.blocks.map(({ id, city, mode }) => ({ id, city, mode }))
    );
  }

  saveFavorites() {
    storage.set(
      FAVORITES_KEY,
      this.favorites.map(({ id, city, mode }) => ({ id, city, mode }))
    );
  }

  openModal() {
    const modal = this.querySelector("#confirmModal");
    if (!modal.open) modal.showModal();
  }

  closeModal() {
    const modal = this.querySelector("#confirmModal");
    if (modal?.open) modal.close();
  }

  isDialogBackdropClick(event, modal) {
    const rect = modal.getBoundingClientRect();
    return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
  }

  showToast(message, type = "") {
    const toast = this.querySelector("#toast");
    toast.textContent = message;
    toast.className = `toast ${type ? `is-${type}` : ""}`;
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => toast.classList.add("is-hidden"), 3200);
  }
}

if (!customElements.get("weather-app")) {
  customElements.define("weather-app", WeatherAppElement);
}
