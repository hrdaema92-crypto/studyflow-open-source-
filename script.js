const STORAGE_KEY = "studyflow-tasks-v1";
let tasks = loadTasks();
let currentFilter = "all";

const form = document.querySelector("#task-form");
const input = document.querySelector("#task-input");
const priority = document.querySelector("#priority");
const list = document.querySelector("#task-list");
const empty = document.querySelector("#empty");

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function render() {
  const completed = tasks.filter(task => task.done).length;
  const total = tasks.length;
  const percent = total ? Math.round(completed / total * 100) : 0;

  document.querySelector("#total").textContent = total;
  document.querySelector("#completed").textContent = completed;
  document.querySelector("#percent").textContent = `${percent}%`;
  document.querySelector("#progress-label").textContent = `${completed} of ${total} completed`;
  document.querySelector("#progress-bar").style.width = `${percent}%`;
  document.querySelector("#task-count").textContent = `${total} ${total === 1 ? "task" : "tasks"}`;

  const visible = tasks.filter(task =>
    currentFilter === "all" ||
    (currentFilter === "active" && !task.done) ||
    (currentFilter === "done" && task.done)
  );

  list.replaceChildren();
  empty.hidden = visible.length > 0;
  empty.textContent = total === 0
    ? "No tasks here yet. Add one to get started ✨"
    : "No tasks match this filter.";

  visible.forEach(task => {
    const item = document.createElement("li");
    item.className = `task${task.done ? " done" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.setAttribute("aria-label", `Mark ${task.name} as ${task.done ? "not completed" : "completed"}`);
    checkbox.addEventListener("change", () => {
      task.done = checkbox.checked;
      saveTasks();
      render();
    });

    const name = document.createElement("span");
    name.className = "task-name";
    name.textContent = task.name;

    const tag = document.createElement("span");
    tag.className = `priority ${task.priority}`;
    tag.textContent = task.priority;

    const remove = document.createElement("button");
    remove.className = "delete";
    remove.type = "button";
    remove.textContent = "×";
    remove.setAttribute("aria-label", `Delete ${task.name}`);
    remove.addEventListener("click", () => {
      tasks = tasks.filter(entry => entry.id !== task.id);
      saveTasks();
      render();
    });

    item.append(checkbox, name, tag, remove);
    list.append(item);
  });
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const name = input.value.trim();
  if (!name) return;
  tasks.unshift({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    name,
    priority: priority.value,
    done: false
  });
  saveTasks();
  input.value = "";
  priority.value = "Normal";
  render();
  input.focus();
});

document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    document.querySelectorAll(".filter").forEach(item => item.classList.toggle("active", item === button));
    render();
  });
});

document.querySelector("#today").textContent = new Intl.DateTimeFormat("en", {
  weekday: "long", month: "long", day: "numeric"
}).format(new Date());

render();
