export type TaskStatus = "todo" | "in-progress" | "done";

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
}

export function addTask(
  tasks: Task[],
  title: string,
  status: TaskStatus = "todo",
): Task[] {
  const cleanTitle = title.trim();
  if (cleanTitle.length === 0) {
    return tasks;
  }

  let nextId = tasks.length + 1;
  let id = `task-${nextId}`;
  while (tasks.some((task) => task.id === id)) {
    nextId += 1;
    id = `task-${nextId}`;
  }

  return [...tasks, { id, title: cleanTitle, status }];
}

export function advanceTask(tasks: Task[], id: string): Task[] {
  return tasks.map((task) => {
    if (task.id !== id || task.status === "done") {
      return task;
    }

    return {
      ...task,
      status: task.status === "todo" ? "in-progress" : "done",
    };
  });
}

export function deleteTask(tasks: Task[], id: string): Task[] {
  return tasks.filter((task) => task.id !== id);
}

export function filterByStatus(tasks: Task[], status: TaskStatus): Task[] {
  return tasks.filter((task) => task.status === status);
}
