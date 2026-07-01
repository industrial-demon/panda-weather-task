import { WeatherAppController } from "./controller.js";

export const createWeatherApp = (root) => {
  const controller = new WeatherAppController(root);
  controller.init();
  return controller;
};
