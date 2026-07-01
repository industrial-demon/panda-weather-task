import { translations } from "../../constants/index.js";
import { average, groupForecastByDate } from "../../utils/index.js";

export class WeatherCardModel {
  constructor({ block, lang, readonly, isFavorite }) {
    this.block = block;
    this.lang = lang;
    this.readonly = Boolean(readonly);
    this.isFavorite = Boolean(isFavorite);
  }

  t(path) {
    return path.split(".").reduce((acc, part) => acc?.[part], translations[this.lang]) || path;
  }

  getDailyForecast() {
    const forecast = this.block.forecast;
    if (!forecast?.list?.length) return [];

    const groups = groupForecastByDate(forecast.list);
    return Object.keys(groups)
      .slice(0, 5)
      .map((date) => {
        const items = groups[date];
        return {
          label: new Date(date).toLocaleDateString(this.lang, { weekday: "short" }),
          temp: Math.round(average(items.map((item) => item.main.temp))),
        };
      });
  }
}
