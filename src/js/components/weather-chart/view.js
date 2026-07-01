export class WeatherChartView {
  constructor(model) {
    this.model = model;
  }

  render() {
    const template = document.createElement("template");
    template.innerHTML = `<div class="chart-panel"><canvas aria-label="${this.model.getChartData().label}"></canvas></div>`;
    return template.content.firstElementChild;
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
      ctx.fillText(`${values[index]}\u00b0`, point.x - 10, point.y - 10);
    });

    ctx.fillStyle = "#657186";
    chartData.labels.forEach((label, index) => {
      const point = points[index];
      ctx.fillText(label, point.x - 14, height - 10);
    });
  }
}
