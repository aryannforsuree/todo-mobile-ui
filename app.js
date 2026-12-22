const STORAGE_KEY = "todo_mobile_ui_tasks_v1";

const DEFAULT_TASKS = [
  { id: "1", title: "Finish Module 02 UI polish", category: "App Dev", done: false },
  { id: "2", title: "Revise C pointers & loops", category: "Study", done: false },
  { id: "3", title: "Submit Codomax deliverables", category: "Personal", done: false }
];

let state = {
  tasks: loadTasks(),
  filter: "All",
  screen: "home"
};

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [...DEFAULT_TASKS];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...DEFAULT_TASKS];
  } catch {
    return [...DEFAULT_TASKS];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.tasks));
  } catch {
    // Ignore storage quota errors in restricted webviews
  }
}

function setScreen(screenName) {
  state.screen = screenName;
  const homeScreen = document.querySelector('[data-screen="home"], #home-screen, .home-screen');
  const addScreen = document.querySelector('[data-screen="add"], #add-screen, .add-screen');

  if (homeScreen) homeScreen.hidden = screenName !== "home";
  if (addScreen) addScreen.hidden = screenName !== "add";

  if (screenName === "add") {
    const input = document.querySelector("#task-title, [name='title'], input[type='text']");
    if (input) input.focus();
  }
}

function setFilter(category) {
  state.filter = category;
  document.querySelectorAll("[data-filter], .filter-chip").forEach((chip) => {
    const chipValue = chip.dataset.filter || chip.textContent.trim();
    chip.classList.toggle("is-active", chipValue === category);
    chip.setAttribute("aria-pressed", String(chipValue === category));
  });
  renderTasks();
}

function showError(message) {
  const errEl = document.querySelector("#form-error, .form-error, [data-error]");
  if (errEl) {
    errEl.textContent = message;
    errEl.hidden = !message;
  }
}

function addTask(title, category) {
  const trimmed = (title || "").trim();
  if (trimmed.length < 3) {
    showError("Enter at least 3 characters for the task title.");
    return false;
  }

  const allowed = ["Study", "App Dev", "Personal"];
  const safeCategory = allowed.includes(category) ? category : "Personal";

  state.tasks.unshift({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: trimmed,
    category: safeCategory,
    done: false
  });

  saveTasks();
  showError("");
  renderTasks();
  return true;
}

function toggleTask(id) {
  state.tasks = state.tasks.map((task) =>
    task.id === id ? { ...task, done: !task.done } : task
  );
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  state.tasks = state.tasks.filter((task) => task.id !== id);
  saveTasks();
  renderTasks();
}

function renderTasks() {
  const listEl = document.querySelector("#task-list, [data-task-list], .task-list");
  if (!listEl) return;

  const visible =
    state.filter === "All"
      ? state.tasks
      : state.tasks.filter((t) => t.category === state.filter);

  listEl.innerHTML = "";

  if (visible.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty-state";
    empty.textContent = `No tasks in ${state.filter}.`;
    listEl.appendChild(empty);
    return;
  }

  visible.forEach((task) => {
    const item = document.createElement("li");
    item.className = `task-card${task.done ? " is-done" : ""}`;
    item.dataset.id = task.id;

    const left = document.createElement("label");
    left.className = "task-main";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.addEventListener("change", () => toggleTask(task.id));

    const textWrap = document.createElement("span");
    textWrap.className = "task-content";

    const titleEl = document.createElement("span");
    titleEl.className = "task-title";
    titleEl.textContent = task.title;

    const badge = document.createElement("span");
    badge.className = "task-badge";
    badge.textContent = task.category;

    textWrap.append(titleEl, badge);
    left.append(checkbox, textWrap);

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "delete-btn";
    delBtn.setAttribute("aria-label", `Delete ${task.title}`);
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", () => deleteTask(task.id));

    item.append(left, delBtn);
    listEl.appendChild(item);
  });
}

function bindEvents() {
  document.querySelectorAll("[data-nav]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.nav;
      if (target === "add" || target === "home") setScreen(target);
    });
  });

  document.querySelectorAll("[data-filter], .filter-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const value = chip.dataset.filter || chip.textContent.trim();
      setFilter(value);
    });
  });

  const form = document.querySelector("#add-task-form, [data-task-form], form");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const titleInput = form.querySelector("#task-title, [name='title'], input[type='text']");
      const catInput = form.querySelector("#task-category, [name='category'], select");
      const title = titleInput ? titleInput.value : "";
      const category = catInput ? catInput.value : "Personal";

      if (addTask(title, category)) {
        if (titleInput) titleInput.value = "";
        setScreen("home");
      }
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  bindEvents();
  setFilter(state.filter);
  setScreen(state.screen);
});
