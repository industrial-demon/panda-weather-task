export const MAX_BLOCKS = 5;
export const MAX_FAVORITES = 5;
export const BLOCKS_KEY = "weather.blocks";
export const FAVORITES_KEY = "weather.favorites";
export const LANG_KEY = "weather.lang";
export const DEFAULT_CITY_QUERY = "Nizhyn";

export const translations = {
  uk: {
    tabs: { home: "Головна", favorites: "Вибране" },
    home: { eyebrow: "Погода за містом", title: "Поточний прогноз" },
    favorites: {
      eyebrow: "Збережені міста",
      title: "Вибране",
      emptyTitle: "Поки немає вибраних міст",
      emptyText: "Додайте місто з головної вкладки.",
    },
    modal: {
      title: "Видалити блок?",
      text: "Цю дію не можна скасувати.",
      cancel: "Скасувати",
      confirm: "Видалити",
    },
    search: "Почніть вводити місто",
    day: "День",
    week: "5 днів",
    addFavorite: "У вибране",
    removeFavorite: "З вибраного",
    removeBlock: "Видалити блок",
    loading: "Завантаження прогнозу",
    chooseCity: "Оберіть місто",
    chooseCityText: "Скористайтеся автокомплітом, щоб показати погоду.",
    noResults: "Місто не знайдено",
    maxBlocks: "Максимум 5 блоків погоди.",
    maxFavorites: "Для додавання видаліть місто з вибраного, тому що максимум 5.",
    favoriteAdded: "Місто додано у вибране.",
    favoriteRemoved: "Місто видалено з вибраного.",
    apiError: "Не вдалося отримати прогноз. Перевірте API key OpenWeather або спробуйте інше місто.",
    labels: {
      feels: "Відчувається",
      humidity: "Вологість",
      wind: "Вітер",
      pressure: "Тиск",
      chartDay: "Температура по годинах",
      chartWeek: "Середня температура по днях",
    },
  },
  en: {
    tabs: { home: "Home", favorites: "Favorites" },
    home: { eyebrow: "Weather by city", title: "Current forecast" },
    favorites: {
      eyebrow: "Saved cities",
      title: "Favorites",
      emptyTitle: "No favorite cities yet",
      emptyText: "Add a city from the home tab.",
    },
    modal: {
      title: "Remove block?",
      text: "This action cannot be undone.",
      cancel: "Cancel",
      confirm: "Remove",
    },
    search: "Start typing a city",
    day: "Day",
    week: "5 days",
    addFavorite: "Add favorite",
    removeFavorite: "Remove favorite",
    removeBlock: "Remove block",
    loading: "Loading forecast",
    chooseCity: "Choose a city",
    chooseCityText: "Use autocomplete to show the weather.",
    noResults: "City not found",
    maxBlocks: "Maximum 5 weather blocks.",
    maxFavorites: "Remove a favorite city first because the maximum is 5.",
    favoriteAdded: "City added to favorites.",
    favoriteRemoved: "City removed from favorites.",
    apiError: "Could not load the forecast. Check the OpenWeather API key or try another city.",
    labels: {
      feels: "Feels like",
      humidity: "Humidity",
      wind: "Wind",
      pressure: "Pressure",
      chartDay: "Hourly temperature",
      chartWeek: "Average daily temperature",
    },
  },
};
