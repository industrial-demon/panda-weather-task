export const debounce = (fn, delay = 350) => {
  let timer;

  return function debounced(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
};

export const storage = {
  get(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },
};

export const formatTemp = (value) => `${Math.round(value)}°C`;

export const formatCity = (city) => {
  const state = city.state ? `, ${city.state}` : "";
  return `${city.name}${state}, ${city.country}`.replace(/, $/, "");
};

export const cityKey = (city) => `${city.name}-${Number(city.lat).toFixed(3)}-${Number(city.lon).toFixed(3)}-${city.country || ""}`;

export const groupForecastByDate = (items) => {
  return items.reduce((acc, item) => {
    const date = item.dt_txt.slice(0, 10);
    if (!acc[date]) acc[date] = [];
    acc[date].push(item);
    return acc;
  }, {});
};

export const average = (numbers) => {
  if (!numbers.length) return 0;
  return numbers.reduce((sum, value) => sum + value, 0) / numbers.length;
};
