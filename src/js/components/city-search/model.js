import { translations } from "../../constants/index.js";

export class CitySearchModel {
  constructor({ blockId, city, lang }) {
    this.blockId = blockId;
    this.city = city;
    this.lang = lang;
  }

  t(path) {
    return path.split(".").reduce((acc, part) => acc?.[part], translations[this.lang]) || path;
  }
}
