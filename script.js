console.log("Schedule Builder script loaded");

// Storage keys
const STORAGE_KEY_EVENTS = "akshath_calendar_events_v1";
const STORAGE_KEY_APP = "akshath_calendar_app_v1";

// Helper: switch visible step
function showStep(id) {
  const steps = document.querySelectorAll(".step");
  steps.forEach((s) => s.classList.remove("step-active"));

  const target = document.getElementById(id);
  if (target) {
    target.classList.add("step-active");
  }
}

// App state in memory
const appState = {
  displayName: null,
  email: null,
  theme: "light",
  onboardingCompleted: false,
};

// Apply theme to <body> by toggling CSS classes
function applyTheme(themeKey) {
  const body = document.body;
  const validThemes = [
    "light",
    "dark",
    "midnight",
    "forest",
    "sunset",
    "pink",
    "beach",
    "silver",
  ];

  validThemes.forEach((t) => {
    body.classList.remove(`theme-${t}`);
  });

  if (validThemes.includes(themeKey)) {
    body.classList.add(`theme-${themeKey}`);
  } else {
    body.classList.add("theme-light");
    themeKey = "light";
  }

  console.log("Applied theme class on body:", `theme-${themeKey}`);
}

/* ---------- WEEK + EVENTS DATA (your base schedule) ---------- */

const days = [
  { key: "mon", label: "Mon", dateLabel: "Dec 1" },
  { key: "tue", label: "Tue", dateLabel: "Dec 2" },
  { key: "wed", label: "Wed", dateLabel: "Dec 3" },
  { key: "thu", label: "Thu", dateLabel: "Dec 4" },
  { key: "fri", label: "Fri", dateLabel: "Dec 5" },
  { key: "sat", label: "Sat", dateLabel: "Dec 6" },
  { key: "sun", label: "Sun", dateLabel: "Dec 7" },
];

const seedEvents = [
  // MONDAY
  { day: "mon", start: "06:30", end: "07:00", title: "Home workout", cat: "sports" },
  { day: "mon", start: "07:00", end: "07:50", title: "Breakfast / get ready", cat: "break" },
  { day: "mon", start: "07:50", end: "08:20", title: "Commute", cat: "break" },
  { day: "mon", start: "08:30", end: "15:15", title: "School", cat: "school" },
  { day: "mon", start: "15:15", end: "16:30", title: "Robotics club", cat: "club" },
  { day: "mon", start: "16:30", end: "17:00", title: "Commute home", cat: "break" },
  { day: "mon", start: "17:00", end: "17:15", title: "Snack / short break", cat: "break" },
  { day: "mon", start: "17:15", end: "18:30", title: "Signature homework", cat: "homework" },
  { day: "mon", start: "18:30", end: "19:00", title: "Dinner", cat: "break" },
  { day: "mon", start: "19:00", end: "20:30", title: "AoPS Number Theory", cat: "aops-math" },
  { day: "mon", start: "20:30", end: "21:15", title: "Free / relax", cat: "break" },

  // TUESDAY
  { day: "tue", start: "06:30", end: "07:00", title: "Home workout", cat: "sports" },
  { day: "tue", start: "07:00", end: "07:50", title: "Breakfast / get ready", cat: "break" },
  { day: "tue", start: "07:50", end: "08:20", title: "Commute", cat: "break" },
  { day: "tue", start: "08:30", end: "15:15", title: "School", cat: "school" },
  { day: "tue", start: "15:15", end: "16:15", title: "Business club", cat: "club" },
  { day: "tue", start: "16:15", end: "16:45", title: "Commute", cat: "break" },
  { day: "tue", start: "16:45", end: "17:00", title: "Snack / mini break", cat: "break" },
  { day: "tue", start: "17:00", end: "18:00", title: "Signature homework", cat: "homework" },
  { day: "tue", start: "18:00", end: "18:25", title: "Dinner", cat: "break" },
  { day: "tue", start: "18:30", end: "20:00", title: "AoPS Intro to Python (class)", cat: "aops-code" },
  { day: "tue", start: "20:00", end: "20:45", title: "AoPS Number Theory", cat: "aops-math" },
  { day: "tue", start: "20:45", end: "21:15", title: "Wind down", cat: "break" },

  // WEDNESDAY
  { day: "wed", start: "06:30", end: "07:00", title: "Home workout", cat: "sports" },
  { day: "wed", start: "07:00", end: "07:50", title: "Breakfast / get ready", cat: "break" },
  { day: "wed", start: "07:50", end: "08:20", title: "Commute", cat: "break" },
  { day: "wed", start: "08:30", end: "15:15", title: "School", cat: "school" },
  { day: "wed", start: "15:15", end: "15:45", title: "Travel to tennis", cat: "break" },
  { day: "wed", start: "16:00", end: "18:00", title: "Tennis", cat: "sports" },
  { day: "wed", start: "18:00", end: "18:30", title: "Travel home", cat: "break" },
  { day: "wed", start: "18:30", end: "19:00", title: "Shower + dinner", cat: "break" },
  { day: "wed", start: "19:00", end: "20:15", title: "Signature homework", cat: "homework" },
  { day: "wed", start: "20:15", end: "21:00", title: "AoPS Number Theory", cat: "aops-math" },

  // THURSDAY
  { day: "thu", start: "06:30", end: "07:00", title: "Home workout", cat: "sports" },
  { day: "thu", start: "07:00", end: "07:50", title: "Breakfast / get ready", cat: "break" },
  { day: "thu", start: "07:50", end: "08:20", title: "Commute", cat: "break" },
  { day: "thu", start: "08:30", end: "15:15", title: "School", cat: "school" },
  { day: "thu", start: "15:15", end: "15:45", title: "Travel to tennis", cat: "break" },
  { day: "thu", start: "16:00", end: "18:00", title: "Tennis", cat: "sports" },
  { day: "thu", start: "18:00", end: "18:30", title: "Travel home", cat: "break" },
  { day: "thu", start: "18:30", end: "19:00", title: "Shower + dinner", cat: "break" },
  { day: "thu", start: "19:00", end: "20:00", title: "AoPS Number Theory", cat: "aops-math" },
  { day: "thu", start: "20:00", end: "21:00", title: "AoPS Python practice", cat: "aops-code" },

  // FRIDAY
  { day: "fri", start: "06:30", end: "07:00", title: "Home workout", cat: "sports" },
  { day: "fri", start: "07:00", end: "07:50", title: "Breakfast / get ready", cat: "break" },
  { day: "fri", start: "07:50", end: "08:20", title: "Commute", cat: "break" },
  { day: "fri", start: "08:30", end: "15:15", title: "School", cat: "school" },
  { day: "fri", start: "15:15", end: "15:45", title: "Commute home", cat: "break" },
  { day: "fri", start: "15:45", end: "17:00", title: "Signature homework", cat: "homework" },
  { day: "fri", start: "17:00", end: "17:30", title: "Break / dinner", cat: "break" },
  { day: "fri", start: "17:30", end: "19:30", title: "AoPS Number Theory (deep block)", cat: "aops-math" },
  { day: "fri", start: "19:30", end: "20:30", title: "Science Fair / ROBOTC", cat: "sci-robot" },
  { day: "fri", start: "20:30", end: "21:15", title: "Free time", cat: "break" },

  // SATURDAY
  { day: "sat", start: "09:00", end: "11:00", title: "AoPS Number Theory", cat: "aops-math" },
  { day: "sat", start: "11:00", end: "12:00", title: "Break / relax", cat: "break" },
  { day: "sat", start: "12:00", end: "13:00", title: "School homework / reading", cat: "homework" },
  { day: "sat", start: "13:00", end: "14:00", title: "Free / lunch", cat: "break" },
  { day: "sat", start: "14:00", end: "15:30", title: "AoPS Number Theory problems", cat: "aops-math" },
  { day: "sat", start: "15:30", end: "16:00", title: "Break", cat: "break" },
  { day: "sat", start: "16:00", end: "17:00", title: "Science Fair / ROBOTC", cat: "sci-robot" },

  // SUNDAY
  { day: "sun", start: "09:00", end: "10:30", title: "Plan week + homework", cat: "homework" },
  { day: "sun", start: "10:30", end: "12:00", title: "AoPS Number Theory review", cat: "aops-math" },
  { day: "sun", start: "12:00", end: "14:00", title: "Family / lunch / chill", cat: "break" },
  { day: "sun", start: "14:00", end: "15:00", title: "AoPS Number Theory (mock style)", cat: "aops-math" },
  { day: "sun", start: "15:00", end: "16:00", title: "Break", cat: "break" },
  { day: "sun", start: "16:00", end: "17:00", title: "Python practice or SciFair/ROBOTC", cat: "aops-code" },
];

// Make base events with IDs
function withIds(raw) {
  return raw.map((evt, index) => ({
    ...evt,
    id: index + 1,
  }));
}

const baseEvents = withIds(seedEvents);

// Mutable current events
let currentEvents = [...baseEvents];

// Delete mode
let deleteMode = false;

/* ---------- TIME FORMAT HELPERS ---------- */

function to12Hour(timeStr) {
  const [hStr, mStr] = timeStr.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  const suffix = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  const minute = m.toString().padStart(2, "0");
  return `${hour12}:${minute} ${suffix}`;
}

/* ---------- STORAGE HELPERS ---------- */

function saveEventsToStorage() {
  try {
    localStorage.setItem(STORAGE_KEY_EVENTS, JSON.stringify(currentEvents));
  } catch (err) {
    console.error("Error saving events to storage:", err);
  }
}

function saveAppStateToStorage() {
  try {
    localStorage.setItem(STORAGE_KEY_APP, JSON.stringify(appState));
  } catch (err) {
    console.error("Error saving appState to storage:", err);
  }
}

function loadFromStorage() {
  try {
    const eventsJson = localStorage.getItem(STORAGE_KEY_EVENTS);
    if (eventsJson) {
      const arr = JSON.parse(eventsJson);
      if (Array.isArray(arr)) {
        currentEvents = arr.map((evt, index) => ({
          ...evt,
          id: evt.id ?? index + 1,
        }));
      }
    }

    const appJson = localStorage.getItem(STORAGE_KEY_APP);
    if (appJson) {
      const stored = JSON.parse(appJson);
      Object.assign(appState, stored);
    }
  } catch (err) {
    console.error("Error loading from storage:", err);
    currentEvents = [...baseEvents];
  }

  // If nothing in storage, fall back to base
  if (!currentEvents || !currentEvents.length) {
    currentEvents = [...baseEvents];
  }
}

/* ---------- RENDER CALENDAR ---------- */

function renderWeekFromEvents(events) {
  const columns = document.querySelectorAll(".calendar-day-column");
  if (!columns.length) {
    console.warn("No calendar columns found");
    return;
  }

  days.forEach((day) => {
    const column = Array.from(columns).find(
      (col) => col.getAttribute("data-day") === day.key
    );
    if (!column) return;

    const inner = column.querySelector(".calendar-day-inner");
    if (!inner) return;

    const dayEvents = events
      .filter((e) => e.day === day.key)
      .sort((a, b) => (a.start > b.start ? 1 : -1));

    inner.innerHTML = "";

    dayEvents.forEach((evt) => {
      const card = document.createElement("div");
      card.className = `event-card event-${evt.cat}`;
      card.dataset.eventId = String(evt.id);

      const timeDiv = document.createElement("div");
      timeDiv.className = "event-time";
      timeDiv.textContent = `${to12Hour(evt.start)}–${to12Hour(evt.end)}`;

      const titleDiv = document.createElement("div");
      titleDiv.className = "event-title";
      titleDiv.textContent = evt.title;

      card.appendChild(timeDiv);
      card.appendChild(titleDiv);

      // Delete behavior when delete mode is on
      card.addEventListener("mouseenter", () => {
        if (deleteMode) {
          card.classList.add("delete-hover");
        }
      });

      card.addEventListener("mouseleave", () => {
        card.classList.remove("delete-hover");
      });

      card.addEventListener("click", () => {
        if (!deleteMode) return;
        const idStr = card.dataset.eventId;
        const idNum = Number(idStr);
        if (!idNum) return;

        if (!confirm("Remove this event?")) return;

        currentEvents = currentEvents.filter((e) => e.id !== idNum);
        saveEventsToStorage();
        renderWeekFromEvents(currentEvents);
      });

      inner.appendChild(card);
    });
  });
}

/* ---------- MAIN INIT ---------- */

document.addEventListener("DOMContentLoaded", () => {
  console.log("DOM fully loaded");

  // Load from localStorage (if any)
  loadFromStorage();

  // Apply saved theme or default
  applyTheme(appState.theme);

  // Prefill account form if we have data
  const nameInput = document.getElementById("display-name");
  const emailInput = document.getElementById("email");
  if (nameInput && appState.displayName) {
    nameInput.value = appState.displayName;
  }
  if (emailInput && appState.email) {
    emailInput.value = appState.email;
  }

  // STEP 1 → STEP 2
  const btnToStep2 = document.getElementById("btn-to-step-2");
  if (btnToStep2) {
    btnToStep2.addEventListener("click", () => {
      showStep("step-2");
    });
  }

  // STEP 2: account form
  const accountForm = document.getElementById("account-form");
  if (accountForm) {
    accountForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const nameInput = document.getElementById("display-name");
      const emailInput = document.getElementById("email");

      appState.displayName = nameInput.value.trim();
      appState.email = emailInput.value.trim() || null;

      saveAppStateToStorage();
      console.log("Account saved:", appState);
      showStep("step-3");
    });
  }

  // STEP 2 → STEP 1 (Back)
  const backTo1 = document.getElementById("back-to-1");
  if (backTo1) {
    backTo1.addEventListener("click", () => {
      showStep("step-1");
    });
  }

  // THEME SELECTION
  const themeButtons = document.querySelectorAll(".theme-option");

  themeButtons.forEach((btn) => {
    const key = btn.getAttribute("data-theme");
    if (key === appState.theme) {
      btn.classList.add("selected");
    }
  });

  themeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const chosenTheme = btn.getAttribute("data-theme");

      themeButtons.forEach((b) => b.classList.remove("selected"));
      btn.classList.add("selected");

      appState.theme = chosenTheme;
      applyTheme(chosenTheme);
      saveAppStateToStorage();

      console.log("Theme chosen:", chosenTheme, "App state:", appState);
    });
  });

  // STEP 3 → STEP 2 (Back)
  const backTo2 = document.getElementById("back-to-2");
  if (backTo2) {
    backTo2.addEventListener("click", () => {
      showStep("step-2");
    });
  }

  // STEP 3 → STEP 4
  const toStep4 = document.getElementById("to-step-4");
  if (toStep4) {
    toStep4.addEventListener("click", () => {
      appState.onboardingCompleted = true;
      saveAppStateToStorage();
      showStep("step-4");
    });
  }

  // STEP 4 → STEP 3 (Back)
  const backTo3 = document.getElementById("back-to-3");
  if (backTo3) {
    backTo3.addEventListener("click", () => {
      showStep("step-3");
    });
  }

  // 🔹 Add-event form behavior
  const addEventForm = document.getElementById("add-event-form");
  if (addEventForm) {
    addEventForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const day = document.getElementById("event-day").value;
      const start = document.getElementById("event-start").value;
      const end = document.getElementById("event-end").value;
      const title = document.getElementById("event-title").value.trim();
      const cat = document.getElementById("event-cat").value;

      if (!day || !start || !end || !title || !cat) {
        alert("Please fill out all fields.");
        return;
      }

      if (start >= end) {
        alert("End time must be after start time.");
        return;
      }

      const maxId = currentEvents.reduce(
        (max, e) => (e.id && e.id > max ? e.id : max),
        0
      );
      const newEvent = {
        day,
        start,
        end,
        title,
        cat,
        id: maxId + 1,
      };

      currentEvents.push(newEvent);
      saveEventsToStorage();
      renderWeekFromEvents(currentEvents);

      addEventForm.reset();
      document.getElementById("event-day").value = day; // keep same day
    });
  }

  // 🔹 Delete mode toggle
  const toggleDeleteBtn = document.getElementById("toggle-delete-mode");
  if (toggleDeleteBtn) {
    toggleDeleteBtn.addEventListener("click", () => {
      deleteMode = !deleteMode;
      if (deleteMode) {
        toggleDeleteBtn.textContent = "Delete mode: ON (click events to remove)";
        toggleDeleteBtn.classList.add("btn-delete-on");
      } else {
        toggleDeleteBtn.textContent = "Delete mode: Off";
        toggleDeleteBtn.classList.remove("btn-delete-on");
      }
    });
  }

  // 🔹 Reset to base schedule
  const resetBtn = document.getElementById("reset-events");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      if (!confirm("Reset to the original schedule? This removes your custom events.")) {
        return;
      }
      currentEvents = [...baseEvents];
      saveEventsToStorage();
      renderWeekFromEvents(currentEvents);
    });
  }

  // 🔹 If onboarding was completed before, jump straight to calendar
  if (appState.onboardingCompleted) {
    showStep("step-4");
  } else {
    // Otherwise, start on step 1 (default HTML state)
    showStep("step-1");
  }

  // Initial render
  renderWeekFromEvents(currentEvents);
});
