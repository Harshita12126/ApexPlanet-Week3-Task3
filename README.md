# Learn & Check — ApexPlanet Task 3

**Task:** Advanced Styling and JavaScript  
**Project:** Interactive Web Development Quiz and Live Weather Dashboard

## Overview

Learn & Check is a responsive web application that combines a short web-development quiz with a live weather dashboard. It is built with HTML, CSS and vanilla JavaScript.

## Features

1. **Interactive quiz feedback:** Correct and incorrect answers are highlighted, with animations and a confetti celebration.
2. **Score and achievement badges:** Each round ends with a score and a Beginner, Smart Learner or Quiz Master badge.
3. **Countdown timer:** Each question has a 20-second timer.
4. **Animated weather backgrounds:** The weather panel changes its appearance based on current weather conditions.
5. **Dark and light mode:** Users can switch themes; their preference is saved when browser storage is available.
6. **Sound effects:** Optional quiz sounds can be switched on or off.
7. **Daily challenge:** A date-based five-question challenge can be completed once per day in the same browser.
8. **Smooth transitions and loading states:** Cards, buttons, answer feedback and weather loading states include visual transitions.

Additional functionality:
- 30-question bank covering HTML, CSS and JavaScript.
- Five shuffled questions in a regular quiz round.
- Progress indicator and final score.
- City search using Open-Meteo Geocoding API.
- Current weather and a five-day forecast using Open-Meteo Forecast API.
- Responsive layouts for mobile, tablet and desktop.
- Accessible labels, live status announcements and reduced-motion support.

## Technologies Used

- HTML5
- CSS3 (Grid, Flexbox, media queries, animations and custom properties)
- JavaScript (DOM manipulation, events, timers, Fetch API and localStorage)
- [Open-Meteo API](https://open-meteo.com/) for geocoding and weather forecasts

## How to Run

1. Download or clone this project.
2. Keep `index.html`, `style.css` and `script.js` in the same folder.
3. Open `index.html` in a modern web browser.
4. An internet connection is required for Google Fonts and live weather data.

For a local development server, you can use the VS Code Live Server extension.

## API Endpoints

- Geocoding: `https://geocoding-api.open-meteo.com/v1/search`
- Forecast: `https://api.open-meteo.com/v1/forecast`

Weather data is provided by Open-Meteo. No API key is required for this project.

## Project Structure

```text
apexplanet_task3/
├── index.html
├── style.css
├── script.js
└── README.md
```

## Notes

- Daily challenge completion and theme preference are stored locally in the browser when localStorage is available.
- Sound effects are generated with the Web Audio API; no external audio files are required.
- Weather information requires an active internet connection.
