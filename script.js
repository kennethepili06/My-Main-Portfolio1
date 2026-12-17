// =========================
// GREETINGS
// =========================

const greetings = [
  "HELLO",
  "KUMUSTA",
  "MABUHAY",
  "HI THERE",
  "WELCOME",
  "HALLO",
  "HOLA",
];

const greetingElement = document.getElementById("greeting");

let greetingIndex = 0;

if (greetingElement) {
  setInterval(() => {
    greetingIndex++;

    if (greetingIndex >= greetings.length) {
      greetingIndex = 0;
    }

    greetingElement.textContent = greetings[greetingIndex];
  }, 2500);
}

// =========================
// CURSOR-REACTIVE 3D EFFECT
// =========================

const heroScene = document.getElementById("hero-scene");

const heroInner = document.querySelector(".hero-inner");

if (heroScene && heroInner) {
  const canUseHeroMotion =
    window.matchMedia("(pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!canUseHeroMotion) {
    heroInner.style.transform = "";
  }

  heroScene.addEventListener("pointermove", (event) => {
    if (!canUseHeroMotion) {
      return;
    }

    const bounds = heroScene.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;

    const rotateY = (x - 0.5) * 26;
    const rotateX = (0.5 - y) * 26;
    const translateX = (x - 0.5) * 24;
    const translateY = (0.5 - y) * 18;

    heroInner.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) translate3d(${translateX}px, ${translateY}px, 0)`;
    heroInner.style.boxShadow = `0 35px 80px rgba(94, 234, 212, 0.12), 0 0 40px rgba(148, 163, 184, 0.12)`;
  });

  heroScene.addEventListener("pointerleave", () => {
    heroInner.style.transform =
      "rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)";
    heroInner.style.boxShadow = "none";
  });
}

// =========================
// MOBILE MENU
// =========================

const menuButton = document.getElementById("menu-btn");

const navigation = document.getElementById("nav");

const themeToggle = document.getElementById("theme-toggle");

const body = document.body;

function setTheme(theme) {
  if (!themeToggle) {
    return;
  }

  const isSunlight = theme === "sunlight";

  body.classList.toggle("sunlight", isSunlight);
  body.classList.toggle("dark", !isSunlight);

  themeToggle.textContent = isSunlight ? "🌙" : "☀️";
  themeToggle.setAttribute(
    "aria-label",
    isSunlight ? "Switch to dark mode" : "Switch to sunlight mode",
  );
  themeToggle.setAttribute("aria-pressed", String(isSunlight));

  localStorage.setItem("theme", theme);

  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", isSunlight ? "#f5f1e8" : "#0a0a0a");
}

const savedTheme = localStorage.getItem("theme") ?? "dark";

setTheme(savedTheme);

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const nextTheme = body.classList.contains("sunlight") ? "dark" : "sunlight";

    setTheme(nextTheme);
  });
}

if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("active");
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    menuButton.textContent = isOpen ? "×" : "☰";
  });
}

// =========================
// CLOSE MENU
// =========================

const navLinks = document.querySelectorAll("#nav a");

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    if (navigation) {
      navigation.classList.remove("active");
    }
    if (menuButton) {
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Open menu");
      menuButton.textContent = "☰";
    }
  });
});

const observedSections = document.querySelectorAll("main section[id]");

if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      const visibleEntry = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (!visibleEntry) {
        return;
      }

      navLinks.forEach((link) => {
        link.classList.toggle(
          "active",
          link.getAttribute("href") === `#${visibleEntry.target.id}`,
        );
      });
    },
    { rootMargin: "-25% 0px -60%", threshold: [0.05, 0.25, 0.5] },
  );

  observedSections.forEach((section) => sectionObserver.observe(section));
}

// =========================
// CURRENT YEAR
// =========================

const year = document.getElementById("year");

if (year) {
  year.textContent = new Date().getFullYear();
}

// =========================
// PROJECT CALCULATOR
// =========================

const projectModal = document.getElementById("project-modal");
const projectCards = document.querySelectorAll(".project");
const calculatorButtons = document.querySelectorAll(".calc-button");
const calcDisplay = document.getElementById("calc-display");
const calculatorPanel = document.getElementById("calculator-panel");
const projectPanels = document.querySelectorAll(".project-panel");
const modalCloses = document.querySelectorAll(".modal-close");

const todoForm = document.getElementById("todo-form");
const todoInput = document.getElementById("todo-input");
const todoList = document.getElementById("todo-list");
const todoCount = document.getElementById("todo-count");
const todoStatus = document.getElementById("todo-status");
const filterButtons = document.querySelectorAll(".todo-filter");
const clearCompletedButton = document.getElementById("clear-completed");
const clearHistoryButton = document.getElementById("clear-history");

const weatherPanel = document.getElementById("weather-panel");
const weatherSearchForm = document.getElementById("weather-search-form");
const weatherCityInput = document.getElementById("weather-city-input");
const weatherLocationButton = document.getElementById("weather-location-btn");
const weatherStatus = document.getElementById("weather-status");
const weatherContent = document.getElementById("weather-content");
const weatherCelsiusButton = document.getElementById("weather-celsius");
const weatherFahrenheitButton = document.getElementById("weather-fahrenheit");

let weatherData = null;
let weatherUnit = "celsius";

const todoStorageKey = "kenneth-todo-list";
const todoHistoryKey = "kenneth-todo-history";
let todoTasks = [];
let todoHistory = [];
let activeTodoFilter = "all";
let draggedTaskId = null;
let lastFocusedElement = null;

let currentValue = "0";
let storedValue = null;
let pendingOperator = null;
let waitingForSecondOperand = false;

function formatNumber(value) {
  if (!Number.isFinite(value)) {
    return "Error";
  }

  const rounded = Number(value.toFixed(10));
  return String(rounded);
}

function getDisplayText() {
  if (currentValue === "Error") {
    return "Error";
  }

  if (storedValue === null || pendingOperator === null) {
    return currentValue;
  }

  if (waitingForSecondOperand) {
    return `${storedValue} ${pendingOperator}`;
  }

  return `${storedValue} ${pendingOperator} ${currentValue}`;
}

function updateDisplay() {
  if (calcDisplay) {
    calcDisplay.textContent = getDisplayText();
  }
}

function getWeatherDescription(code, isDay = true) {
  if (code === 0) {
    return ["Clear sky", isDay ? "☀" : "🌙"];
  }

  if (code === 1 || code === 2) {
    return ["Partly cloudy", isDay ? "🌤" : "☁"];
  }

  if (code === 3) {
    return ["Overcast", "☁"];
  }

  if (code === 45 || code === 48) {
    return ["Foggy", "🌫"];
  }

  if (code >= 51 && code <= 57) {
    return ["Drizzle", "🌦"];
  }

  if (code >= 61 && code <= 67) {
    return ["Rain", "🌧"];
  }

  if (code >= 71 && code <= 77) {
    return ["Snow", "🌨"];
  }

  if (code >= 80 && code <= 82) {
    return ["Rain showers", "🌦"];
  }

  if (code >= 85 && code <= 86) {
    return ["Snow showers", "🌨"];
  }

  if (code === 95 || code === 96 || code === 99) {
    return ["Thunderstorm", "⛈"];
  }

  return ["Unknown conditions", "🌡"];
}

function formatWeatherTime(value, options = { hour: "numeric", minute: "2-digit" }) {
  return new Date(value).toLocaleTimeString([], options);
}

function setWeatherStatus(message, isError = false) {
  if (weatherStatus) {
    weatherStatus.textContent = message;
    weatherStatus.classList.toggle("error", isError);
  }
}

function convertTemperature(value) {
  return weatherUnit === "fahrenheit" ? (value * 9) / 5 + 32 : value;
}

function displayTemperature(value) {
  return `${Math.round(convertTemperature(value))}°`;
}

function renderWeather() {
  if (!weatherData || !weatherContent) {
    return;
  }

  const { location, forecast } = weatherData;
  const current = forecast.current;
  const currentDescription = getWeatherDescription(current.weather_code, current.is_day === 1);
  const currentDate = new Date(`${current.time}:00`);
  const temperatureUnit = weatherUnit === "fahrenheit" ? "°F" : "°C";
  const currentHourIndex = Math.max(0, forecast.hourly.time.findIndex((time) => time >= current.time));
  const currentRainChance = forecast.hourly.precipitation_probability[currentHourIndex] ?? 0;

  weatherContent.classList.remove("hidden");
  const locationParts = [location.name, location.admin1, location.country_code].filter(
    (part, index, parts) => part && parts.indexOf(part) === index,
  );
  document.getElementById("weather-location-name").textContent = locationParts.join(", ");
  document.getElementById("weather-current-date").textContent = currentDate.toLocaleDateString([], { weekday: "long", month: "short", day: "numeric" });
  document.getElementById("weather-icon").textContent = currentDescription[1];
  document.getElementById("weather-temperature").textContent = Math.round(convertTemperature(current.temperature_2m));
  document.getElementById("weather-temperature-unit").textContent = temperatureUnit;
  document.getElementById("weather-description").textContent = currentDescription[0];
  document.getElementById("weather-feels-like").textContent = `${Math.round(convertTemperature(current.apparent_temperature))}${temperatureUnit}`;
  document.getElementById("weather-humidity").textContent = `${current.relative_humidity_2m}%`;
  document.getElementById("weather-wind").textContent = `${Math.round(current.wind_speed_10m)} km/h`;
  document.getElementById("weather-rain").textContent = `${Math.round(currentRainChance)}%`;
  document.getElementById("weather-visibility").textContent = `${(current.visibility / 1000).toFixed(1)} km`;
  document.getElementById("weather-sunrise").textContent = formatWeatherTime(forecast.daily.sunrise[0]);
  document.getElementById("weather-sunset").textContent = formatWeatherTime(forecast.daily.sunset[0]);
  weatherCelsiusButton.classList.toggle("active", weatherUnit === "celsius");
  weatherFahrenheitButton.classList.toggle("active", weatherUnit === "fahrenheit");

  const hourly = document.getElementById("weather-hourly");
  const nextHours = forecast.hourly.time.slice(currentHourIndex, currentHourIndex + 12);
  hourly.innerHTML = nextHours.map((time, offset) => {
    const index = currentHourIndex + offset;
    const description = getWeatherDescription(forecast.hourly.weather_code[index], forecast.hourly.is_day[index] === 1);
    const rain = forecast.hourly.precipitation_probability[index] ?? 0;
    return `<div class="weather-hour"><small>${formatWeatherTime(time)}</small><span>${description[1]}</span><strong>${displayTemperature(forecast.hourly.temperature_2m[index])}</strong><small>${rain}% rain</small></div>`;
  }).join("");

  const daily = document.getElementById("weather-daily");
  daily.innerHTML = forecast.daily.time.map((time, index) => {
    const description = getWeatherDescription(forecast.daily.weather_code[index]);
    const day = new Date(`${time}T12:00:00`).toLocaleDateString([], { weekday: "short" });
    const rain = forecast.daily.precipitation_probability_max[index] ?? 0;
    return `<div class="weather-day"><strong>${day}</strong><span>${description[1]}</span><small>${displayTemperature(forecast.daily.temperature_2m_max[index])} / ${displayTemperature(forecast.daily.temperature_2m_min[index])}</small><small>${rain}% rain</small></div>`;
  }).join("");
}

async function loadWeatherByCoordinates(latitude, longitude, location) {
  setWeatherStatus("Loading forecast...");
  const params = new URLSearchParams({
    latitude,
    longitude,
    timezone: "auto",
    forecast_days: "7",
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,visibility",
    hourly: "temperature_2m,precipitation_probability,weather_code,is_day",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset",
  });

  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);

  if (!response.ok) {
    throw new Error("Forecast unavailable");
  }

  weatherData = { location, forecast: await response.json() };
  renderWeather();
  setWeatherStatus("");
}

async function searchWeather(city) {
  setWeatherStatus("Finding location...");

  try {
    const geocodeResponse = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`);
    const geocodeData = await geocodeResponse.json();

    if (!geocodeResponse.ok || !geocodeData.results?.length) {
      throw new Error("City not found");
    }

    const result = geocodeData.results[0];
    await loadWeatherByCoordinates(result.latitude, result.longitude, result);
    weatherCityInput.value = result.name;
  } catch (error) {
    setWeatherStatus(error.message || "Unable to load weather", true);
  }
}

function loadWeatherFromLocation() {
  if (!navigator.geolocation) {
    setWeatherStatus("Location is not supported by this browser", true);
    return;
  }

  setWeatherStatus("Requesting your location...");
  navigator.geolocation.getCurrentPosition(
    async ({ coords }) => {
      try {
        await loadWeatherByCoordinates(coords.latitude, coords.longitude, { name: "My location", country_code: "" });
      } catch (error) {
        setWeatherStatus("Unable to load your forecast", true);
      }
    },
    () => setWeatherStatus("Location permission was not granted", true),
  );
}

weatherSearchForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  searchWeather(weatherCityInput.value.trim());
});

weatherLocationButton?.addEventListener("click", loadWeatherFromLocation);
weatherCelsiusButton?.addEventListener("click", () => {
  weatherUnit = "celsius";
  renderWeather();
});
weatherFahrenheitButton?.addEventListener("click", () => {
  weatherUnit = "fahrenheit";
  renderWeather();
});

function clearCalculator() {
  currentValue = "0";
  storedValue = null;
  pendingOperator = null;
  waitingForSecondOperand = false;
  updateDisplay();
}

function deleteLastDigit() {
  if (currentValue === "Error") {
    currentValue = "0";
  } else if (currentValue.length <= 1) {
    currentValue = "0";
  } else {
    currentValue = currentValue.slice(0, -1);
  }

  updateDisplay();
}

function applyOperation(left, right, operator) {
  switch (operator) {
    case "+":
      return formatNumber(left + right);
    case "-":
      return formatNumber(left - right);
    case "*":
      return formatNumber(left * right);
    case "/":
      return right === 0 ? "Error" : formatNumber(left / right);
    case "%":
      return formatNumber(left % right);
    default:
      return formatNumber(right);
  }
}

function setOperator(operator) {
  if (currentValue === "Error") {
    return;
  }

  if (waitingForSecondOperand) {
    pendingOperator = operator;
    updateDisplay();
    return;
  }

  if (pendingOperator && storedValue !== null) {
    const result = applyOperation(
      storedValue,
      Number(currentValue),
      pendingOperator,
    );

    if (result === "Error") {
      currentValue = "Error";
      storedValue = null;
      pendingOperator = null;
      waitingForSecondOperand = false;
      updateDisplay();
      return;
    }

    currentValue = result;
    storedValue = Number(result);
    pendingOperator = operator;
    waitingForSecondOperand = true;
    updateDisplay();
    return;
  }

  storedValue = Number(currentValue);
  pendingOperator = operator;
  waitingForSecondOperand = true;
  updateDisplay();
}

function calculate() {
  if (storedValue === null || pendingOperator === null) {
    return;
  }

  const expression = `${storedValue} ${pendingOperator} ${currentValue}`;
  const nextValue = Number(currentValue);
  const result = applyOperation(storedValue, nextValue, pendingOperator);

  currentValue = result;
  storedValue = null;
  pendingOperator = null;
  waitingForSecondOperand = false;
  calcDisplay.textContent = `${expression} = ${result}`;
}

function appendDigit(value) {
  if (currentValue === "Error") {
    currentValue = "0";
  }

  if (waitingForSecondOperand) {
    currentValue = value === "." ? "0." : value;
    waitingForSecondOperand = false;
    updateDisplay();
    return;
  }

  if (value === ".") {
    if (currentValue.includes(".")) {
      return;
    }

    if (currentValue === "0") {
      currentValue = "0.";
    } else {
      currentValue += value;
    }
  } else if (currentValue === "0") {
    currentValue = value;
  } else {
    currentValue += value;
  }

  updateDisplay();
}

function toggleSign() {
  if (currentValue === "Error") {
    return;
  }

  currentValue = currentValue.startsWith("-")
    ? currentValue.slice(1)
    : `-${currentValue}`;

  if (currentValue === "-") {
    currentValue = "-0";
  }

  updateDisplay();
}

function squareCurrentValue() {
  if (currentValue === "Error") {
    return;
  }

  const result = formatNumber(Number(currentValue) ** 2);
  currentValue = result;
  updateDisplay();
}

function sqrtCurrentValue() {
  if (currentValue === "Error") {
    return;
  }

  const value = Number(currentValue);
  currentValue = value < 0 ? "Error" : formatNumber(Math.sqrt(value));
  updateDisplay();
}

function handleCalculatorInput(value) {
  if (value === "C") {
    clearCalculator();
    return;
  }

  if (value === "del") {
    deleteLastDigit();
    return;
  }

  if (value === "neg") {
    toggleSign();
    return;
  }

  if (value === "square") {
    squareCurrentValue();
    return;
  }

  if (value === "sqrt") {
    sqrtCurrentValue();
    return;
  }

  if (["+", "-", "*", "/", "%"].includes(value)) {
    setOperator(value);
    return;
  }

  if (value === "=") {
    calculate();
    return;
  }

  if (/^[0-9]$/.test(value) || value === ".") {
    appendDigit(value);
  }
}

if (calculatorButtons.length > 0) {
  calculatorButtons.forEach((button) => {
    button.addEventListener("click", () => {
      handleCalculatorInput(button.dataset.value);
    });
  });
}

document.addEventListener("keydown", (event) => {
  const target = event.target;
  const activeElement = document.activeElement;
  const calculatorIsOpen =
    projectModal &&
    projectModal.classList.contains("active") &&
    calculatorPanel &&
    calculatorPanel.classList.contains("active");

  const isTypingField =
    (target instanceof HTMLElement &&
      (target.matches("input, textarea") || target.isContentEditable)) ||
    (activeElement instanceof HTMLElement &&
      (activeElement.matches("input, textarea") || activeElement.isContentEditable));

  if (!calculatorIsOpen || isTypingField) {
    return;
  }

  const key = event.key;

  if (/^[0-9]$/.test(key) || key === ".") {
    event.preventDefault();
    handleCalculatorInput(key);
    return;
  }

  if (key === "Enter" || key === "=") {
    event.preventDefault();
    handleCalculatorInput("=");
    return;
  }

  if (key === "Backspace") {
    event.preventDefault();
    handleCalculatorInput("del");
    return;
  }

  if (key === "Escape") {
    event.preventDefault();
    handleCalculatorInput("C");
    return;
  }

  if (["+", "-", "*", "/", "%"].includes(key)) {
    event.preventDefault();
    handleCalculatorInput(key);
  }
});

function loadTodoTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(todoStorageKey) || "[]");

    if (Array.isArray(saved)) {
      todoTasks = saved.filter(
        (task) => task && typeof task.text === "string" && typeof task.completed === "boolean",
      );
    }
  } catch (error) {
    todoTasks = [];
  }
}

function saveTodoTasks() {
  localStorage.setItem(todoStorageKey, JSON.stringify(todoTasks));
}

function loadTodoHistory() {
  try {
    const saved = JSON.parse(localStorage.getItem(todoHistoryKey) || "[]");

    if (Array.isArray(saved)) {
      todoHistory = saved.filter(
        (item) => item && typeof item.text === "string" && typeof item.completedAt === "number",
      );
    }
  } catch (error) {
    todoHistory = [];
  }
}

function saveTodoHistory() {
  localStorage.setItem(todoHistoryKey, JSON.stringify(todoHistory));
}

function getVisibleTasks() {
  if (activeTodoFilter === "active") {
    return todoTasks.filter((task) => !task.completed);
  }

  if (activeTodoFilter === "completed") {
    return todoTasks.filter((task) => task.completed);
  }

  if (activeTodoFilter === "history") {
    return todoHistory;
  }

  return todoTasks;
}

function renderTodoTasks() {
  if (!todoList) {
    return;
  }

  const visibleTasks = getVisibleTasks();
  todoList.innerHTML = "";

  if (visibleTasks.length === 0) {
    const emptyState = document.createElement("li");
    emptyState.className = "todo-empty";
    emptyState.textContent = "No tasks in this view.";
    todoList.appendChild(emptyState);
  } else if (activeTodoFilter === "history") {
    visibleTasks.forEach((item) => {
      const historyItem = document.createElement("li");
      historyItem.className = "todo-history-item";

      const taskText = document.createElement("span");
      taskText.className = "todo-history-task";
      taskText.textContent = item.text;

      const dateSpan = document.createElement("span");
      dateSpan.className = "todo-history-date";
      const completedDate = new Date(item.completedAt);
      dateSpan.textContent = completedDate.toLocaleDateString() + " " + completedDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

      historyItem.appendChild(taskText);
      historyItem.appendChild(dateSpan);
      todoList.appendChild(historyItem);
    });
  } else {
    visibleTasks.forEach((task) => {
      const item = document.createElement("li");
      item.className = `todo-item ${task.completed ? "completed" : ""}`;
      item.draggable = true;
      item.dataset.taskId = String(task.id);
      item.classList.toggle("dragging", draggedTaskId === task.id);

      const checkButton = document.createElement("button");
      checkButton.type = "button";
      checkButton.className = "todo-check";
      checkButton.setAttribute(
        "aria-label",
        task.completed ? "Mark task as active" : "Mark task as complete",
      );
      checkButton.dataset.id = String(task.id);
      checkButton.dataset.action = "toggle";

      const text = document.createElement("span");
      text.className = "todo-text";
      text.textContent = task.text;

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "todo-delete";
      deleteButton.setAttribute("aria-label", "Delete task");
      deleteButton.dataset.id = String(task.id);
      deleteButton.dataset.action = "delete";
      deleteButton.textContent = "×";

      item.appendChild(checkButton);
      item.appendChild(text);
      item.appendChild(deleteButton);
      todoList.appendChild(item);
    });
  }

  const activeCount = todoTasks.filter((task) => !task.completed).length;

  if (todoCount) {
    todoCount.textContent = `${activeCount} task${activeCount === 1 ? "" : "s"} left`;
  }

  if (todoStatus) {
    todoStatus.textContent = `${activeCount} active`;
  }

  if (clearHistoryButton) {
    clearHistoryButton.classList.toggle("visible", activeTodoFilter === "history" && todoHistory.length > 0);
  }

  filterButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.filter === activeTodoFilter);
  });
}

function reorderTodoTasks(fromId, toId) {
  if (fromId === toId) {
    return;
  }

  const fromIndex = todoTasks.findIndex((task) => task.id === fromId);
  const toIndex = todoTasks.findIndex((task) => task.id === toId);

  if (fromIndex === -1 || toIndex === -1) {
    return;
  }

  const [movedTask] = todoTasks.splice(fromIndex, 1);
  todoTasks.splice(toIndex, 0, movedTask);

  saveTodoTasks();
  renderTodoTasks();
}

function addTodoTask(value) {
  const text = value.trim();

  if (!text) {
    return;
  }

  todoTasks.unshift({
    id: Date.now() + Math.random(),
    text,
    completed: false,
  });

  saveTodoTasks();
  renderTodoTasks();
}

function toggleTodoTask(taskId) {
  const taskIndex = todoTasks.findIndex((task) => task.id === taskId);

  if (taskIndex === -1) {
    return;
  }

  const task = todoTasks[taskIndex];

  if (!task.completed) {
    todoHistory.unshift({
      text: task.text,
      completedAt: Date.now(),
    });

    saveTodoHistory();
    todoTasks.splice(taskIndex, 1);
  } else {
    todoTasks[taskIndex] = { ...task, completed: false };
  }

  saveTodoTasks();
  renderTodoTasks();
}

function deleteTodoTask(taskId) {
  todoTasks = todoTasks.filter((task) => task.id !== taskId);
  saveTodoTasks();
  renderTodoTasks();
}

if (todoForm && todoInput) {
  todoForm.addEventListener("submit", (event) => {
    event.preventDefault();
    addTodoTask(todoInput.value);
    todoInput.value = "";
    todoInput.focus();
  });
}

if (todoList) {
  todoList.addEventListener("click", (event) => {
    const target = event.target;

    if (!(target instanceof HTMLElement)) {
      return;
    }

    const taskId = Number(target.dataset.id);
    const action = target.dataset.action;

    if (Number.isNaN(taskId) || !action) {
      return;
    }

    if (action === "toggle") {
      toggleTodoTask(taskId);
    }

    if (action === "delete") {
      deleteTodoTask(taskId);
    }
  });

  todoList.addEventListener("dragstart", (event) => {
    const target = event.target instanceof HTMLElement ? event.target.closest(".todo-item") : null;

    if (!target) {
      return;
    }

    draggedTaskId = Number(target.dataset.taskId);
    target.classList.add("dragging");
    event.dataTransfer?.setData("text/plain", String(draggedTaskId));
    event.dataTransfer.effectAllowed = "move";
  });

  todoList.addEventListener("dragover", (event) => {
    const target = event.target instanceof HTMLElement ? event.target.closest(".todo-item") : null;

    if (!target) {
      return;
    }

    event.preventDefault();
    target.classList.add("drag-over");
  });

  todoList.addEventListener("dragleave", (event) => {
    const target = event.target instanceof HTMLElement ? event.target.closest(".todo-item") : null;

    if (target) {
      target.classList.remove("drag-over");
    }
  });

  todoList.addEventListener("drop", (event) => {
    const target = event.target instanceof HTMLElement ? event.target.closest(".todo-item") : null;

    if (!target || draggedTaskId === null) {
      return;
    }

    event.preventDefault();

    const targetTaskId = Number(target.dataset.taskId);
    reorderTodoTasks(draggedTaskId, targetTaskId);
    target.classList.remove("drag-over");
  });

  todoList.addEventListener("dragend", () => {
    draggedTaskId = null;
    todoList.querySelectorAll(".todo-item").forEach((item) => {
      item.classList.remove("dragging", "drag-over");
    });
  });
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeTodoFilter = button.dataset.filter || "all";
    renderTodoTasks();
  });
});

if (clearCompletedButton) {
  clearCompletedButton.addEventListener("click", () => {
    todoTasks = todoTasks.filter((task) => !task.completed);
    saveTodoTasks();
    renderTodoTasks();
  });
}

if (clearHistoryButton) {
  clearHistoryButton.addEventListener("click", () => {
    todoHistory = [];
    saveTodoHistory();
    renderTodoTasks();
  });
}

function openProjectModal(projectName) {
  if (!projectModal) {
    return;
  }

  lastFocusedElement = document.activeElement;
  projectModal.classList.add("active");
  projectModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");

  projectPanels.forEach((panel) => {
    const isActive = panel.id === `${projectName}-panel`;
    panel.classList.toggle("active", isActive);
    panel.setAttribute("aria-hidden", String(!isActive));
  });

  if (projectName === "todo" && todoInput) {
    setTimeout(() => todoInput.focus(), 50);
  }

  if (projectName === "weather" && weatherCityInput) {
    setTimeout(() => weatherCityInput.focus(), 50);
  }
}

function closeProjectModal() {
  if (!projectModal) {
    return;
  }

  projectModal.classList.remove("active");
  projectModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");

  projectPanels.forEach((panel) => {
    panel.classList.remove("active");
    panel.setAttribute("aria-hidden", "true");
  });

  if (lastFocusedElement instanceof HTMLElement) {
    lastFocusedElement.focus();
  }
}

projectCards.forEach((card) => {
  const openModal = () => {
    const projectName = card.dataset.project;

    if (projectName === "weather" || projectName === "pennywise") {
      window.location.href = `${projectName}/index.html`;
      return;
    }

    if (projectName === "calculator" || projectName === "todo") {
      openProjectModal(projectName);
    }
  };

  card.addEventListener("click", openModal);
  card.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openModal();
    }
  });

  const arrowButton = card.querySelector(".project-arrow");

  if (arrowButton) {
    arrowButton.addEventListener("click", (event) => {
      event.stopPropagation();
      openModal();
    });
  }
});

modalCloses.forEach((closeButton) => {
  closeButton.addEventListener("click", closeProjectModal);
});

if (projectModal) {
  projectModal.addEventListener("click", (event) => {
    if (
      event.target instanceof HTMLElement &&
      event.target.dataset.close === "true"
    ) {
      closeProjectModal();
    }
  });
}

document.addEventListener("keydown", (event) => {
  const target = event.target;
  const activeElement = document.activeElement;
  const calculatorIsOpen =
    projectModal &&
    projectModal.classList.contains("active") &&
    calculatorPanel &&
    calculatorPanel.classList.contains("active");

  const isTypingField =
    (target instanceof HTMLElement &&
      (target.matches("input, textarea") || target.isContentEditable)) ||
    (activeElement instanceof HTMLElement &&
      (activeElement.matches("input, textarea") || activeElement.isContentEditable));

  if (!calculatorIsOpen || isTypingField) {
    return;
  }

  const key = event.key;

  if (/^[0-9]$/.test(key) || key === ".") {
    event.preventDefault();
    handleCalculatorInput(key);
    return;
  }

  if (key === "Enter" || key === "=") {
    event.preventDefault();
    handleCalculatorInput("=");
    return;
  }

  if (key === "Backspace") {
    event.preventDefault();
    handleCalculatorInput("del");
    return;
  }

  if (key === "Escape") {
    event.preventDefault();
    handleCalculatorInput("C");
    return;
  }

  if (["+", "-", "*", "/", "%"].includes(key)) {
    event.preventDefault();
    handleCalculatorInput(key);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && projectModal && projectModal.classList.contains("active")) {
    closeProjectModal();
  }
});

loadTodoTasks();
loadTodoHistory();
renderTodoTasks();
updateDisplay();
