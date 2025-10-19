const taskInput = document.getElementById("task-input");
const addTaskBtn = document.getElementById("add-task");
const taskList = document.getElementById("task-list");
const themeToggle = document.getElementById("theme-toggle");
const prioritySelect = document.getElementById("priority-select");
const filterBtns = document.querySelectorAll(".filter-btn");
const progressBar = document.getElementById("progress-bar");
const completeAllBtn = document.getElementById("complete-all");
const clearCompletedBtn = document.getElementById("clear-completed");

let tasks = [];

// Load tasks
if (localStorage.getItem("tasks")) {
    tasks = JSON.parse(localStorage.getItem("tasks"));
    renderTasks();
    updateProgress();
}

// Add task
addTaskBtn.addEventListener("click", () => {
    const text = taskInput.value.trim();
    const priority = prioritySelect.value;
    if (!text) return;

    const task = { text, completed: false, priority };
    tasks.push(task);
    saveTasks();
    renderTasks();
    updateProgress();
    taskInput.value = "";
});

// Enter key
taskInput.addEventListener("keyup", e => {
    if (e.key === "Enter") addTaskBtn.click();
});

// Dark mode toggle
themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    themeToggle.textContent = document.body.classList.contains("dark") ? "☀️" : "🌙";
});

// Filter buttons
filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
        filterBtns.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        renderTasks();
    });
});

// Completed buttons
completeAllBtn.addEventListener("click", () => {
    tasks.forEach(t => t.completed = true);
    saveTasks();
    renderTasks();
    updateProgress();
});

clearCompletedBtn.addEventListener("click", () => {
    tasks = tasks.filter(t => !t.completed);
    saveTasks();
    renderTasks();
    updateProgress();
});

// Render tasks
function renderTasks() {
    const filter = document.querySelector(".filter-btn.active").dataset.filter;
    taskList.innerHTML = "";

    tasks.forEach(task => {
        if (filter === "active" && task.completed) return;
        if (filter === "completed" && !task.completed) return;
        if (filter === "high" && task.priority !== "high") return;

        const li = document.createElement("li");
        li.className = "task-item";
        if (task.completed) li.classList.add("completed");

        const span = document.createElement("span");
        span.textContent = task.text;
        span.classList.add(`priority-${task.priority}`);
        span.addEventListener("click", () => {
            task.completed = !task.completed;
            saveTasks();
            renderTasks();
            updateProgress();
        });

        const delBtn = document.createElement("button");
        delBtn.textContent = "Delete";
        delBtn.addEventListener("click", () => {
            tasks = tasks.filter(t => t !== task);
            saveTasks();
            renderTasks();
            updateProgress();
        });

        li.appendChild(span);
        li.appendChild(delBtn);
        taskList.appendChild(li);
    });
}

// Update progress bar
function updateProgress() {
    if (tasks.length === 0) {
        progressBar.style.width = "0%";
        return;
    }
    const completed = tasks.filter(t => t.completed).length;
    progressBar.style.width = `${(completed / tasks.length) * 100}%`;
}

// Save to localStorage
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Drag-and-drop
Sortable.create(taskList, {
    animation: 150,
    onEnd: () => {
        const newOrder = [];
        taskList.querySelectorAll(".task-item span").forEach(span => {
            const t = tasks.find(task => task.text === span.textContent);
            if (t) newOrder.push(t);
        });
        tasks = newOrder;
        saveTasks();
    }
});
