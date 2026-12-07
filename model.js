export function addTask(tasks, title, status = "todo") {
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
export function advanceTask(tasks, id) {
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
export function deleteTask(tasks, id) {
    return tasks.filter((task) => task.id !== id);
}
export function filterByStatus(tasks, status) {
    return tasks.filter((task) => task.status === status);
}
