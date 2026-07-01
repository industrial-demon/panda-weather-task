import { WeatherChartModel } from "./model.js";
import { WeatherChartView } from "./view.js";

export class WeatherChartController {
  constructor({ state }) {
    this.model = new WeatherChartModel(state);
    this.view = new WeatherChartView(this.model);
    this.chart = null;
  }

  render() {
    this.element = this.view.render();
    window.requestAnimationFrame(() => this.drawChart());
    return this.element;
  }

  drawChart() {
    const canvas = this.element.querySelector("canvas");
    if (!canvas || !this.model.block?.forecast) return;

    const chartData = this.model.getChartData();
    this.destroy();

    if (!window.Chart) {
      this.view.drawCanvasChart(canvas, chartData);
      return;
    }

    this.chart = new window.Chart(canvas, {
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
        scales: {
          y: {
            min: chartData.min,
            max: chartData.max,
            ticks: { callback: (value) => `${value}\u00b0` },
          },
        },
      },
    });
  }

  destroy() {
    if (!this.chart) return;
    this.chart.destroy();
    this.chart = null;
  }
}
