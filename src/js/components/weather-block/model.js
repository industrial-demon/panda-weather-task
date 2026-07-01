import { translations } from "../../constants/index.js";

export class WeatherBlockModel {
  constructor({ block, lang, readonly, isFavorite }) {
    this.block = block;
    this.lang = lang;
    this.readonly = Boolean(readonly);
    this.isFavorite = Boolean(isFavorite);
  }

  t(path) {
    return path.split(".").reduce((acc, part) => acc?.[part], translations[this.lang]) || path;
  }

  get hasWeather() {
    return Boolean(this.block?.city && this.block?.weather);
  }
}
