import { translations } from "../../constants/index.js";
import { WeatherBlockController } from "../weather-block/index.js";

export class WeatherAppView {
  constructor(root, model, controller) {
    this.root = root;
    this.model = model;
    this.controller = controller;
    this.activeTab = "home";
    this.pendingRemoveId = null;
    this.childControllers = [];
    this.toastTimer = null;
  }

  t(path) {
    return path.split(".").reduce((acc, part) => acc?.[part], translations[this.model.lang]) || path;
  }

  render() {
    this.destroyChildren();
    document.documentElement.lang = this.model.lang;
    this.root.innerHTML = `
      <div class="page-shell">
        <header class="app-header">
          <div class="logo" aria-label="Weather app logo">Weather</div>
          <div class="header-actions">
            <button class="lang-button ${this.model.lang === "uk" ? "is-active" : ""}" type="button" data-lang="uk">UK</button>
            <button class="lang-button ${this.model.lang === "en" ? "is-active" : ""}" type="button" data-lang="en">EN</button>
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
            <div class="weather-grid" id="homeBlocks"></div>
          </section>

          <section class="tab-panel ${this.activeTab === "favorites" ? "is-active" : ""}" data-panel="favorites">
            <div class="toolbar">
              <div>
                <p class="eyebrow">${this.t("favorites.eyebrow")}</p>
                <h1>${this.t("favorites.title")}</h1>
              </div>
            </div>
            <div class="weather-grid" id="favoriteBlocks"></div>
            <div class="empty-state ${this.model.favorites.length ? "is-hidden" : ""}" id="favoritesEmpty">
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

    this.bindEvents();
    this.renderBlocks();
  }

  bindEvents() {
    this.root.querySelector(".tabs")?.addEventListener("click", (event) => this.onTabClick(event));
    this.root.querySelector(".header-actions")?.addEventListener("click", (event) => this.onLanguageClick(event));
    this.root.querySelector(".add-city-button")?.addEventListener("click", () => this.addBlock());
    this.root.querySelector("#cancelModal")?.addEventListener("click", () => this.closeModal());
    this.root.querySelector("#confirmModalAction")?.addEventListener("click", () => this.removePendingBlock());
    this.root.querySelector("#confirmModal")?.addEventListener("click", (event) => this.onModalClick(event));
  }

  renderBlocks() {
    const homeBlocks = this.root.querySelector("#homeBlocks");
    const favoriteBlocks = this.root.querySelector("#favoriteBlocks");

    this.model.blocks.forEach((block) => {
      const blockController = this.createBlockController(block, false);
      homeBlocks.append(blockController.render());
      this.childControllers.push(blockController);
    });

    this.model.favorites.forEach((block) => {
      const blockController = this.createBlockController(block, true);
      favoriteBlocks.append(blockController.render());
      this.childControllers.push(blockController);
    });
  }

  createBlockController(block, readonly) {
    return new WeatherBlockController({
      state: {
        block,
        lang: this.model.lang,
        readonly,
        isFavorite: readonly || this.model.isFavorite(block.city),
      },
      actions: {
        searchCities: (query) => this.controller.searchCities(query),
        onCitySelect: (city) => this.controller.selectCity(block.id, city),
        onModeChange: (mode) => this.controller.setMode(block.id, mode),
        onFavoriteToggle: () => this.toggleFavorite(block.id),
        onFavoriteRemove: () => this.removeFavorite(block.id),
        onRemoveRequest: () => this.openRemoveModal(block.id),
      },
    });
  }

  destroyChildren() {
    this.childControllers.forEach((controller) => controller.destroy?.());
    this.childControllers = [];
  }

  onTabClick(event) {
    const tab = event.target.closest("[data-tab]");
    if (!tab) return;

    this.activeTab = tab.dataset.tab;
    this.render();
  }

  onLanguageClick(event) {
    const lang = event.target.closest("[data-lang]");
    if (!lang) return;
    this.controller.changeLanguage(lang.dataset.lang);
  }

  toggleFavorite(id) {
    const result = this.controller.toggleFavorite(id);
    if (!result.ok && result.reason === "maxFavorites") {
      this.showToast(this.t("maxFavorites"), "error");
      return;
    }

    if (result.status === "added") this.showToast(this.t("favoriteAdded"), "success");
    if (result.status === "removed") this.showToast(this.t("favoriteRemoved"), "success");
  }

  removeFavorite(id) {
    this.controller.removeFavorite(id);
    this.showToast(this.t("favoriteRemoved"), "success");
  }

  addBlock() {
    const result = this.controller.addBlock();
    if (!result.ok && result.reason === "maxBlocks") {
      this.showToast(this.t("maxBlocks"), "error");
    }
  }

  openRemoveModal(id) {
    this.pendingRemoveId = id;
    this.openModal();
  }

  removePendingBlock() {
    if (!this.pendingRemoveId) return;

    this.controller.removeBlock(this.pendingRemoveId);
    this.pendingRemoveId = null;
    this.closeModal();
  }

  onModalClick(event) {
    const modal = this.root.querySelector("#confirmModal");
    if (event.target === modal && this.isDialogBackdropClick(event, modal)) {
      this.closeModal();
    }
  }

  openModal() {
    const modal = this.root.querySelector("#confirmModal");
    if (!modal.open) modal.showModal();
  }

  closeModal() {
    const modal = this.root.querySelector("#confirmModal");
    if (modal?.open) modal.close();
  }

  isDialogBackdropClick(event, modal) {
    const rect = modal.getBoundingClientRect();
    return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
  }

  showToast(message, type = "") {
    const toast = this.root.querySelector("#toast");
    toast.textContent = message;
    toast.className = `toast ${type ? `is-${type}` : ""}`;
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => toast.classList.add("is-hidden"), 3200);
  }
}
