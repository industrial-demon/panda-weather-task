import { debounce, formatCity } from "../../utils/index.js";

export class CitySearchView {
  constructor(model) {
    this.model = model;
  }

  render(actions) {
    const template = document.createElement("template");
    template.innerHTML = `
      <div class="search-shell">
        <input class="search-input" type="text" placeholder="${this.model.t("search")}" value="${this.model.city ? formatCity(this.model.city) : ""}" autocomplete="off">
        <div class="suggestions is-hidden"></div>
      </div>
    `;
    const element = template.content.firstElementChild;
    this.bindEvents(element, actions);
    return element;
  }

  bindEvents(element, actions) {
    const search = debounce((query) => actions.onSearch(query));

    element.addEventListener("input", (event) => {
      if (!event.target.matches(".search-input")) return;

      const query = event.target.value.trim();
      if (query.length < 2) {
        this.hideSuggestions(element);
        return;
      }

      search(query);
    });

    element.addEventListener("click", (event) => {
      const suggestion = event.target.closest("[data-city]");
      if (!suggestion) return;

      actions.onCitySelect({
        ...JSON.parse(decodeURIComponent(suggestion.dataset.city)),
        source: "manual",
      });
    });
  }

  hideSuggestions(root) {
    root.querySelector(".suggestions")?.classList.add("is-hidden");
  }

  renderSuggestions(root, cities) {
    const suggestionsEl = root.querySelector(".suggestions");
    if (!suggestionsEl) return;

    if (!cities.length) {
      suggestionsEl.innerHTML = `<button class="suggestion-button" type="button" disabled>${this.model.t("noResults")}</button>`;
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
}
