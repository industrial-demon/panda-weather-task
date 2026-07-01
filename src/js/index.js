import { createWeatherApp } from "./components/weather-app/index.js";

const root = document.querySelector("#app");

if (root) {
  createWeatherApp(root);
}
