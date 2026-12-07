import {
  addTask,
  advanceTask,
  deleteTask,
  filterByStatus,
  type Task,
  type TaskStatus,
} from "./model.js";

type TaskFilter = TaskStatus | "all";

const titleInput = document.querySelector("#title") as HTMLInputElement;
const statusSelect = document.querySelector("#status") as HTMLSelectElement;
const addButton = document.querySelector("#add") as HTMLButtonElement;
const taskForm = document.querySelector("#task-form") as HTMLFormElement;
const taskList = document.querySelector("#list") as HTMLUListElement;
const chips = document.querySelector("#chips") as HTMLElement;
const summary = document.querySelector("#summary") as HTMLElement;

const statuses: TaskStatus[] = ["todo", "in-progress", "done"];
const statusLabels: Record<TaskStatus, string> = {
  todo: "To do",
  "in-progress": "In progress",
  done: "Done",
};

let tasks: Task[] = [];
let filter: TaskFilter = "all";

function createButton(
  label: string,
  className: string,
  onClick: () => void,
): HTMLButtonElement {
  const button = document.createElement("button") as HTMLButtonElement;
  button.type = "button";
  button.className = className;
  button.textContent = label;
  button.addEventListener("click", onClick);
  return button;
}

function renderFilters(): void {
  chips.replaceChildren();

  const allChip = createButton("All", "chip", () => {
    filter = "all";
    render();
  });
  allChip.setAttribute("aria-pressed", String(filter === "all"));
  const allCount = document.createElement("span");
  allCount.className = "chip-count";
  allCount.textContent = String(tasks.length);
  allChip.append(allCount);
  chips.append(allChip);

  for (const status of statuses) {
    const count = filterByStatus(tasks, status).length;
    const chip = createButton(statusLabels[status], "chip", () => {
      filter = status;
      render();
    });
    chip.setAttribute("aria-pressed", String(filter === status));

    const countLabel = document.createElement("span");
    countLabel.className = "chip-count";
    countLabel.textContent = String(count);
    chip.append(countLabel);
    chips.append(chip);
  }
}

function createTaskRow(task: Task): HTMLLIElement {
  const row = document.createElement("li") as HTMLLIElement;
  row.className = "task-row";
  row.dataset.status = task.status;

  const copy = document.createElement("div");
  copy.className = "task-copy";

  const title = document.createElement("div");
  title.className = "task-title";
  title.textContent = task.title;

  const badge = document.createElement("span");
  badge.className = "status-badge";
  badge.textContent = statusLabels[task.status];
  copy.append(title, badge);

  const actions = document.createElement("div");
  actions.className = "task-actions";
  const advanceLabel =
    task.status === "todo"
      ? "Start"
      : task.status === "in-progress"
        ? "Complete"
        : "Completed";
  const advanceButton = createButton(advanceLabel, "task-action", () => {
    tasks = advanceTask(tasks, task.id);
    render();
  });
  advanceButton.setAttribute(
    "aria-label",
    `${task.status === "done" ? "Task complete" : "Advance task"}: ${task.title}`,
  );
  advanceButton.disabled = task.status === "done";

  const deleteButton = createButton("Delete", "task-action delete", () => {
    tasks = deleteTask(tasks, task.id);
    render();
  });
  deleteButton.setAttribute("aria-label", `Delete task: ${task.title}`);

  actions.append(advanceButton, deleteButton);
  row.append(copy, actions);
  return row;
}

function render(): void {
  const todoCount = filterByStatus(tasks, "todo").length;
  const inProgressCount = filterByStatus(tasks, "in-progress").length;
  const doneCount = filterByStatus(tasks, "done").length;

  summary.textContent = `${tasks.length} ${tasks.length === 1 ? "task" : "tasks"} · ${todoCount} to do · ${inProgressCount} in progress · ${doneCount} done`;
  renderFilters();

  const visibleTasks =
    filter === "all" ? tasks : filterByStatus(tasks, filter);
  taskList.replaceChildren();

  if (visibleTasks.length === 0) {
    const emptyState = document.createElement("li");
    emptyState.className = "empty-state";
    emptyState.textContent =
      tasks.length === 0
        ? "Your board is clear. Add a task above to get started."
        : `No ${
            filter === "all" ? "matching" : statusLabels[filter].toLowerCase()
          } tasks right now.`;
    taskList.append(emptyState);
    return;
  }

  for (const task of visibleTasks) {
    taskList.append(createTaskRow(task));
  }
}

titleInput.addEventListener("input", () => {
  addButton.disabled = titleInput.value.trim().length === 0;
});

taskForm.addEventListener("submit", (event: SubmitEvent) => {
  event.preventDefault();
  const selectedStatus = statusSelect.value;
  if (
    selectedStatus !== "todo" &&
    selectedStatus !== "in-progress" &&
    selectedStatus !== "done"
  ) {
    throw new Error(`Unknown task status: ${selectedStatus}`);
  }

  tasks = addTask(tasks, titleInput.value, selectedStatus);
  titleInput.value = "";
  addButton.disabled = true;
  render();
  titleInput.focus();
});

addButton.disabled = true;
render();
