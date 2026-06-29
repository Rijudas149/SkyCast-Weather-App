# SkyCast — Weather App

A beautiful, interactive web weather app with live clocks, location search with autocomplete, 5-day forecasts, and detailed weather metrics.

Open [Website](https://skycast-main.netlify.app/) in your browser.


## Features

- **Light / Dark mode** — Toggle theme or follow system preference
- **Live clocks** — Your local time, selected location time, and UTC
- **Location search** — Type-ahead suggestions with keyboard navigation (↑↓ Enter Esc)
- **Geolocation** — Auto-detect your location on first visit
- **Current weather** — Temperature (°C/°F toggle), conditions, feels-like
- **5-day forecast** — Click any day for hourly breakdown, sunrise/sunset, wind & UV
- **Weather details** — Wind speed & direction, humidity, pressure, UV index
- **Air quality** — US AQI, PM2.5, PM10 with color-coded levels
- **Dynamic backgrounds** — Sky gradients adapt to weather conditions and day/night
- **No API key required** — Powered by [Open-Meteo](https://open-meteo.com/)

## Getting Started

```bash
npm install
npm run dev
```



## Build

```bash
npm run build
npm run preview
```

## Tech Stack

- React 19 + TypeScript
- Vite
- Open-Meteo APIs (geocoding, forecast, air quality)
