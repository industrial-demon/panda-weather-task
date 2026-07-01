import { translations } from "../../constants/index.js";
import { average, groupForecastByDate } from "../../utils/index.js";

export class WeatherChartModel {
  constructor({ block, lang }) {
    this.block = block;
    this.lang = lang;
  }

  t(path) {
    return path.split(".").reduce((acc, part) => acc?.[part], translations[this.lang]) || path;
  }

  getChartData() {
    const forecast = this.block.forecast;
    if (!forecast?.list?.length) return this.withScale({ labels: [], values: [], label: "" });

    if (this.block.mode === "week") {
      const groups = groupForecastByDate(forecast.list);
      const dates = Object.keys(groups).slice(0, 5);
      return this.withScale({
        labels: dates.map((date) => new Date(date).toLocaleDateString(this.lang, { weekday: "short" })),
        values: dates.map((date) => Math.round(average(groups[date].map((item) => item.main.temp)))),
        label: this.t("labels.chartWeek"),
      });
    }

    const today = forecast.list.slice(0, 8);
    return this.withScale({
      labels: today.map((item) => item.dt_txt.slice(11, 16)),
      values: today.map((item) => Math.round(item.main.temp)),
      label: this.t("labels.chartDay"),
    });
  }

  withScale(chartData) {
    const maxValue = chartData.values.length ? Math.max(...chartData.values) : 0;
    return {
      ...chartData,
      min: 0,
      max: Math.max(1, Math.ceil(maxValue)),
    };
  }
}
