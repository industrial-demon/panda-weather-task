import { translations } from "../constants/index.js";
import { average, groupForecastByDate } from "../utils/index.js";

export class WeatherChartElement extends HTMLElement {
  constructor() {
    super();
    this.chart = null;
  }

  set state(value) {
    this.block = value.block;
    this.lang = value.lang;
    this.render();
  }

  disconnectedCallback() {
    this.destroyChart();
  }

  t(path) {
    return path.split(".").reduce((acc, part) => acc?.[part], translations[this.lang]) || path;
  }

  render() {
    if (!this.block?.forecast) {
      this.innerHTML = "";
      return;
    }

    this.innerHTML = `<div class="chart-panel"><canvas aria-label="${this.getChartData().label}"></canvas></div>`;
    window.requestAnimationFrame(() => this.drawChart());
  }

  getChartData() {
    const forecast = this.block.forecast;
    if (!forecast?.list?.length) return { labels: [], values: [], label: "" };

    if (this.block.mode === "week") {
      const groups = groupForecastByDate(forecast.list);
      const dates = Object.keys(groups).slice(0, 5);
      return {
        labels: dates.map((date) => new Date(date).toLocaleDateString(this.lang, { weekday: "short" })),
        values: dates.map((date) => Math.round(average(groups[date].map((item) => item.main.temp)))),
        label: this.t("labels.chartWeek"),
      };
    }

    const today = forecast.list.slice(0, 8);
    return {
      labels: today.map((item) => item.dt_txt.slice(11, 16)),
      values: today.map((item) => Math.round(item.main.temp)),
      label: this.t("labels.chartDay"),
    };
  }

  drawChart() {
    const canvas = this.querySelector("canvas");
    if (!canvas || !this.block?.forecast) return;

    const chartData = this.getChartData();
    this.destroyChart();

    if (!window.Chart) {
      this.drawCanvasChart(canvas, chartData);
      return;
    }

    this.chart = new Chart(canvas, {
      type: "line",
      data: {
        labels: chartData.labels,
        datasets: [
          {
            label: chartData.label,
            data: chartData.values,
            borderColor: "#2671d9",
            backgroundColor: "rgba(38, 113, 217, 0.14)",
            fill: true,
            tension: 0.32,
            pointRadius: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { y: { ticks: { callback: (value) => `${value}°` } } },
      },
    });
  }

  destroyChart() {
    if (!this.chart) return;
    this.chart.destroy();
    this.chart = null;
  }

  drawCanvasChart(canvas, chartData) {
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(280, Math.floor(rect.width));
    const height = Math.max(180, Math.floor(rect.height));
    canvas.width = width * window.devicePixelRatio;
    canvas.height = height * window.devicePixelRatio;

    const ctx = canvas.getContext("2d");
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    ctx.clearRect(0, 0, width, height);

    const padding = 34;
    const values = chartData.values;
    if (values.length < 2) return;

    const min = Math.min(...values) - 2;
    const max = Math.max(...values) + 2;
    const range = max - min || 1;
    const innerWidth = width - padding * 2;
    const innerHeight = height - padding * 2;
    const points = values.map((value, index) => ({
      x: padding + (innerWidth / (values.length - 1)) * index,
      y: padding + innerHeight - ((value - min) / range) * innerHeight,
    }));

    ctx.strokeStyle = "#d9e1ec";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, height - padding);
    ctx.lineTo(width - padding, height - padding);
    ctx.stroke();

    ctx.strokeStyle = "#2671d9";
    ctx.fillStyle = "rgba(38, 113, 217, 0.12)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    points.forEach((point, index) => {
      if (index === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });
    ctx.stroke();

    ctx.lineTo(points[points.length - 1].x, height - padding);
    ctx.lineTo(points[0].x, height - padding);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#1b2533";
    ctx.font = "12px Arial";
    points.forEach((point, index) => {
      ctx.beginPath();
      ctx.arc(point.x, point.y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillText(`${values[index]}°`, point.x - 10, point.y - 10);
    });

    ctx.fillStyle = "#657186";
    chartData.labels.forEach((label, index) => {
      const point = points[index];
      ctx.fillText(label, point.x - 14, height - 10);
    });
  }
}

if (!customElements.get("weather-chart")) {
  customElements.define("weather-chart", WeatherChartElement);
}
