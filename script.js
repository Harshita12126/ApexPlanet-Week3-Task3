// Learn & Check — ApexPlanet Task 3: Advanced Styling and JavaScript
// Features: interactive quiz, score badges, timer, animated weather,
// theme switch, sound effects, daily challenge and smooth UI animations.

const $ = (id) => document.getElementById(id);

const questionBank = [
  ["HTML", "What does HTML mainly do?", "Gives a page its structure", "Stores data", "Runs the server"],
  ["HTML", "Which tag creates a hyperlink?", "<a>", "<link-to>", "<href>"],
  ["HTML", "Which tag represents the largest heading?", "<h1>", "<h6>", "<head>"],
  ["HTML", "What is the alt attribute used for?", "Describing an image", "Resizing an image", "Animating an image"],
  ["HTML", "Which element contains navigation links?", "<nav>", "<aside>", "<menuitem>"],
  ["HTML", "Which input type hides typed characters?", "password", "hidden", "secret"],
  ["HTML", "Which tag creates an ordered list?", "<ol>", "<ul>", "<dl>"],
  ["HTML", "Where does the page title belong?", "Inside <head>", "Inside <footer>", "Inside <main>"],
  ["CSS", "What does CSS control?", "The look of a page", "The database", "The web address"],
  ["CSS", "Which feature adapts a page to screen size?", "Media queries", "Comments", "Cookies"],
  ["CSS", "Which property changes text colour?", "color", "font-paint", "text-style"],
  ["CSS", "What is padding?", "Space inside the border", "Space outside the border", "The border itself"],
  ["CSS", "Which declaration enables Flexbox?", "display: flex", "position: flex", "float: flex"],
  ["CSS", "How do you select an element by its id?", "#name", ".name", "*name"],
  ["CSS", "How do you select an element by its class?", ".name", "#name", "@name"],
  ["CSS", "Which property rounds element corners?", "border-radius", "corner-style", "edge-round"],
  ["CSS", "What is 1rem based on by default?", "Root font size", "Screen width", "Parent height"],
  ["CSS", "Which property defines CSS Grid columns?", "grid-template-columns", "grid-rows-only", "column-flex"],
  ["JavaScript", "Which keyword declares a variable that cannot be reassigned?", "const", "let", "var"],
  ["JavaScript", "Which function is commonly used to request API data?", "fetch()", "print()", "style()"],
  ["JavaScript", "What does DOM stand for?", "Document Object Model", "Data Object Mode", "Digital Order Method"],
  ["JavaScript", "What does === compare?", "Value and type", "Value only", "Type only"],
  ["JavaScript", "Which method adds an item to the end of an array?", "push()", "pop()", "shift()"],
  ["JavaScript", "What is the index of the first array item?", "0", "1", "-1"],
  ["JavaScript", "Which event fires when an element is clicked?", "click", "hover", "load"],
  ["JavaScript", "What does JSON.parse() do?", "Turns JSON text into a JavaScript value", "Turns data into JSON text", "Deletes JSON data"],
  ["JavaScript", "Which keyword waits for a Promise inside an async function?", "await", "pause", "hold"],
  ["JavaScript", "What does typeof 'hi' return?", "string", "text", "char"],
  ["JavaScript", "Which block handles a thrown error?", "catch", "else", "finally-if"],
  ["JavaScript", "Which symbol starts a single-line JavaScript comment?", "//", "<!--", "**"]
];

const QUIZ_LENGTH = 5;
const QUESTION_SECONDS = 20;
let deck = [];
let questions = [];
let current = 0;
let score = 0;
let timerId = null;
let muted = false;
let audioContext = null;
let isDaily = false;
let answered = false;

function shuffle(items, random = Math.random) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function dateRandom() {
  let seed = [...new Date().toDateString()].reduce(
    (value, character) => (value * 31 + character.charCodeAt(0)) % 2147483647, 7
  );
  return () => (seed = (seed * 48271) % 2147483647) / 2147483647;
}

function getDailyStatus() {
  try { return localStorage.getItem("learnCheckDaily"); }
  catch { return null; }
}

function updateDailyButton() {
  const completed = getDailyStatus() === new Date().toDateString();
  $("daily").disabled = completed;
  $("daily").textContent = completed ? "✓ Challenge completed" : "📅 Daily challenge";
  if (completed) $("daily-note").textContent = "You've completed today's challenge. Come back tomorrow for a new one!";
}

function newRound(daily = false) {
  clearInterval(timerId);
  isDaily = daily;
  const random = daily ? dateRandom() : Math.random;
  if (!daily && deck.length < QUIZ_LENGTH) deck = shuffle(questionBank);
  const selected = daily ? shuffle(questionBank, random).slice(0, QUIZ_LENGTH) : deck.splice(0, QUIZ_LENGTH);
  questions = selected.map(([topic, prompt, correct, ...wrong]) => ({
    topic, prompt, correct, options: shuffle([correct, ...wrong], random)
  }));
  current = 0;
  score = 0;
  answered = false;
  $("daily-note").textContent = daily ? "Your daily challenge is ready. Make every answer count!" : "";
  showQuestion();
}

function showQuestion() {
  clearInterval(timerId);
  answered = false;
  const item = questions[current];
  $("progress").textContent = `Question ${current + 1} of ${QUIZ_LENGTH}`;
  $("progress").parentElement.querySelector("#progress");
  $("fill").style.width = `${(current / QUIZ_LENGTH) * 100}%`;
  $("fill").parentElement.setAttribute("aria-valuenow", String(current));
  $("topic-tag").textContent = item.topic.toUpperCase();
  $("question").textContent = item.prompt;
  $("question-hint").textContent = "Choose the best answer below.";
  $("feedback").textContent = "";
  $("feedback").className = "feedback";
  $("next").hidden = true;
  $("options").replaceChildren();

  item.options.forEach((option, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = option;
    button.setAttribute("aria-label", `Option ${index + 1}: ${option}`);
    button.addEventListener("click", () => checkAnswer(button));
    $("options").appendChild(button);
  });
  startTimer();
}

function checkAnswer(selectedButton) {
  if (answered) return;
  answered = true;
  clearInterval(timerId);
  const correctAnswer = questions[current].correct;
  [...$("options").children].forEach((button) => {
    button.disabled = true;
    if (button.textContent === correctAnswer) button.classList.add("correct");
  });

  if (selectedButton && selectedButton.textContent === correctAnswer) {
    score++;
    $("feedback").textContent = "That's right! Excellent work! 🎉";
    $("feedback").className = "feedback good";
    playSound([660, 880]);
    celebrate();
  } else {
    if (selectedButton) selectedButton.classList.add("wrong");
    $("feedback").textContent = selectedButton
      ? `Not quite! The correct answer is ${correctAnswer}.`
      : `Time's up! The correct answer is ${correctAnswer}.`;
    $("feedback").className = "feedback bad";
    playSound([220, 165]);
  }
  $("question-hint").textContent = "Answer locked in. Review the highlighted correct answer.";
  $("next").textContent = current === QUIZ_LENGTH - 1 ? "View my result →" : "Next question →";
  $("next").hidden = false;
}

function showScore() {
  clearInterval(timerId);
  $("timer").textContent = "";
  $("progress").textContent = "Round completed";
  $("fill").style.width = "100%";
  $("fill").parentElement.setAttribute("aria-valuenow", String(QUIZ_LENGTH));
  $("topic-tag").textContent = "YOUR RESULT";
  $("question").textContent = `You scored ${score} out of ${QUIZ_LENGTH}!`;
  $("question-hint").textContent = score === 5 ? "Perfect score — you really know your web basics." : "Every round is a chance to learn something new.";
  $("options").replaceChildren();
  const badge = score === 5 ? "🥇 Quiz Master" : score >= 3 ? "🥈 Smart Learner" : "🥉 Beginner";
  $("feedback").textContent = `Achievement unlocked: ${badge}`;
  $("feedback").className = "feedback badge";
  $("next").textContent = "Play another round ↻";
  $("next").hidden = false;
  playSound([523, 659, 784, 1047]);
  if (score >= 4) celebrate();

  if (isDaily) {
    try { localStorage.setItem("learnCheckDaily", new Date().toDateString()); } catch { /* Storage may be unavailable. */ }
    $("daily-note").textContent = `Daily challenge complete: ${score}/${QUIZ_LENGTH}. Great effort!`;
    updateDailyButton();
  }
  saveBestScore(score);
}

function saveBestScore(value) {
  try {
    const previous = Number(localStorage.getItem("learnCheckBest") || 0);
    if (value > previous) localStorage.setItem("learnCheckBest", String(value));
  } catch { /* Storage is optional; the quiz still works without it. */ }
}

$("next").addEventListener("click", () => {
  if (!questions.length || current === QUIZ_LENGTH) {
    newRound(false);
    return;
  }
  current++;
  if (current < QUIZ_LENGTH) showQuestion();
  else showScore();
});

$("daily").addEventListener("click", () => {
  if (getDailyStatus() !== new Date().toDateString()) newRound(true);
});

function startTimer() {
  let secondsLeft = QUESTION_SECONDS;
  const render = () => {
    $("timer").textContent = `⏱ ${secondsLeft}s left`;
    $("timer").classList.toggle("hurry", secondsLeft <= 5);
  };
  render();
  timerId = setInterval(() => {
    secondsLeft--;
    render();
    if (secondsLeft <= 0) checkAnswer(null);
  }, 1000);
}

function playSound(frequencies) {
  if (muted || !("AudioContext" in window || "webkitAudioContext" in window)) return;
  try {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    audioContext = audioContext || new AudioCtor();
    if (audioContext.state === "suspended") audioContext.resume();
    frequencies.forEach((frequency, index) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const startAt = audioContext.currentTime + index * 0.12;
      oscillator.frequency.value = frequency;
      oscillator.type = "sine";
      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.exponentialRampToValueAtTime(0.09, startAt + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.13);
      oscillator.connect(gain).connect(audioContext.destination);
      oscillator.start(startAt);
      oscillator.stop(startAt + 0.14);
    });
  } catch { /* Audio is an enhancement; quiz interaction must remain available. */ }
}

$("mute").addEventListener("click", () => {
  muted = !muted;
  $("mute").textContent = muted ? "🔇 Sound off" : "🔊 Sound on";
  $("mute").setAttribute("aria-pressed", String(muted));
});

$("theme").addEventListener("click", () => {
  const dark = document.body.classList.toggle("dark");
  $("theme").textContent = dark ? "☀️ Light" : "🌙 Dark";
  $("theme").setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
  try { localStorage.setItem("learnCheckTheme", dark ? "dark" : "light"); } catch { /* Optional preference. */ }
});

function loadTheme() {
  try {
    if (localStorage.getItem("learnCheckTheme") === "dark") {
      document.body.classList.add("dark");
      $("theme").textContent = "☀️ Light";
      $("theme").setAttribute("aria-label", "Switch to light mode");
    }
  } catch { /* Use the default light theme. */ }
}

function celebrate() {
  const symbols = ["🎉", "⭐", "✨", "💜", "🎊"];
  const layer = $("confetti-layer");
  for (let i = 0; i < 24; i++) {
    const piece = document.createElement("span");
    piece.className = "confetti";
    piece.textContent = symbols[i % symbols.length];
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.animationDelay = `${Math.random() * 0.45}s`;
    layer.appendChild(piece);
    window.setTimeout(() => piece.remove(), 2300);
  }
}

// ---------- WEATHER API: Open-Meteo geocoding + forecast ----------
async function getJSON(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Weather request failed (${response.status})`);
  return response.json();
}

function weatherDetails(code) {
  if (code === 0) return { label: "Clear sky", icon: "☀️", className: "sunny" };
  if (code <= 3) return { label: "Partly cloudy", icon: "⛅", className: "cloudy" };
  if (code <= 48) return { label: "Foggy conditions", icon: "🌫️", className: "cloudy" };
  if (code <= 57 || (code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return { label: "Rain showers", icon: "🌧️", className: "rainy" };
  if (code >= 71 && code <= 77 || code === 85 || code === 86) return { label: "Snowfall", icon: "❄️", className: "snowy" };
  if (code >= 95) return { label: "Thunderstorm", icon: "⛈️", className: "stormy" };
  return { label: "Changing conditions", icon: "🌤️", className: "cloudy" };
}

function renderWeather(data, place) {
  const currentWeather = data.current;
  const conditions = weatherDetails(currentWeather.weather_code);
  const result = $("result");
  result.className = `weather-result ${conditions.className}`;
  result.innerHTML = `
    <h3>${conditions.icon} ${escapeHTML(place.name)}${place.country ? `, ${escapeHTML(place.country)}` : ""}</h3>
    <p class="temp">${Math.round(currentWeather.temperature_2m)}°C</p>
    <p class="weather-description">${conditions.label}</p>
    <p class="weather-meta">💧 Humidity ${currentWeather.relative_humidity_2m}% &nbsp; · &nbsp; 💨 Wind ${Math.round(currentWeather.wind_speed_10m)} km/h</p>
    <div class="days" aria-label="Five-day forecast">
      ${data.daily.time.map((day, index) => `
        <div><b>${new Date(`${day}T12:00:00`).toLocaleDateString("en", { weekday: "short" })}</b>
        <span>${Math.round(data.daily.temperature_2m_max[index])}°</span>
        <small>${Math.round(data.daily.temperature_2m_min[index])}°</small></div>
      `).join("")}
    </div>`;
  result.setAttribute("aria-busy", "false");
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

async function searchWeather(city) {
  const result = $("result");
  const searchButton = $("search");
  searchButton.disabled = true;
  result.className = "weather-result";
  result.setAttribute("aria-busy", "true");
  result.innerHTML = '<div class="spinner" role="status" aria-label="Loading"></div><p class="loading-copy">Finding the latest forecast…</p>';

  try {
    const geocoding = await getJSON(`https://geocoding-api.open-meteo.com/v1/search?count=1&language=en&format=json&name=${encodeURIComponent(city)}`);
    if (!geocoding.results || geocoding.results.length === 0) {
      result.innerHTML = '<div class="weather-empty error-copy"><span>🔎</span><strong>City not found</strong><p>Check the spelling or try another city name.</p></div>';
      return;
    }
    const place = geocoding.results[0];
    const params = new URLSearchParams({
      latitude: place.latitude,
      longitude: place.longitude,
      current: "weather_code,temperature_2m,relative_humidity_2m,wind_speed_10m",
      daily: "temperature_2m_max,temperature_2m_min",
      forecast_days: "5",
      timezone: "auto"
    });
    const forecast = await getJSON(`https://api.open-meteo.com/v1/forecast?${params.toString()}`);
    renderWeather(forecast, place);
  } catch (error) {
    result.className = "weather-result";
    result.innerHTML = '<div class="weather-empty error-copy"><span>⚠️</span><strong>Could not load weather</strong><p>Please check your internet connection and try again.</p></div>';
  } finally {
    result.setAttribute("aria-busy", "false");
    searchButton.disabled = false;
  }
}

$("weather-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const city = $("city").value.trim();
  if (city) searchWeather(city);
});

document.querySelectorAll(".chips button").forEach((button) => {
  button.addEventListener("click", () => {
    $("city").value = button.textContent;
    searchWeather(button.textContent);
  });
});

// Initial setup
loadTheme();
updateDailyButton();
$("next").hidden = false;
