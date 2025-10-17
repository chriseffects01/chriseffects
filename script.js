"use strict";

const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTask");
const taskList = document.getElementById("taskList");
let draggedIndex = null;
const undoPopup = document.getElementById("undoPopup");
const undoBtn = document.getElementById("undoBtn");
let lastDeletedTask = null;
let lastDeletedIndex = null;

//Load from local storage
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

function renderTasks() {
  // const sortedTasks=
  taskList.innerHTML = "";
  tasks.forEach((task, index) => {
    const li = document.createElement("li");
    li.textContent = task;
    li.addEventListener("dragstart", () => {
      draggedIndex = index;
    });

    li.addEventListener("dragover", (e) => {
      e.preventDefault(); //allow dropping
    });

    li.addEventListener("drop", () => {
      if (draggedIndex === null || draggedIndex === index) return;
      const draggedItem = tasks.splice(draggedIndex, 1)[0];
      tasks.splice(index, 0, draggedItem);

      localStorage.setItem("tasks", JSON.stringify(tasks));
      renderTasks();
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.onclick = () => {
      lastDeletedTask = tasks[index];
      lastDeletedIndex = index;
      tasks.splice(index, 1);
      localStorage.setItem("tasks", JSON.stringify(tasks));
      renderTasks();
      showUndoPopup();
    };

    li.appendChild(deleteBtn);
    taskList.appendChild(li);
    li.setAttribute("draggable", true);

    li.addEventListener("dragstart", () => {
      draggedIndex = index;
      li.classList.add("dragging");
    });

    li.addEventListener("dragEnd", () => {
      li.classList.remove("dragging");
    });

    const checkBox = document.createElement("input");
    checkBox.type = "checkbox";
    checkBox.classList.add("task-checkbox");
    checkBox.checked = task.completed;

    // checkBox.addEventListener("change", () => {
    //   task.completed = checkBox.checked;
    //   localStorage.setItem("tasks", JSON.stringify(tasks));
    //   renderTasks();
    // });

    const tooltip = document.createElement("span");
    tooltip.classList.add("tooltip");
    tooltip.textContent = "Tick✔";
    // tooltip.style.lastChild.color = "green";

    li.prepend(checkBox);
    li.appendChild(tooltip);
  });
}

addTaskBtn.addEventListener("click", () => {
  const task = taskInput.value.trim();
  if (task !== "") {
    tasks.push(task);
    localStorage.setItem("tasks", JSON.stringify(tasks));
    taskInput.value = "";
    renderTasks();
  }

  if (task === "") {
    showErrorBanner();
    return;
  }
});

function showUndoPopup() {
  undoPopup.classList.add("show");
  setTimeout(() => {
    undoPopup.classList.remove("show");
    lastDeletedTask = null;
    lastDeletedIndex = null;
  }, 5000);
}

undoBtn.addEventListener("click", () => {
  if (lastDeletedTask !== null) {
    tasks.splice(lastDeletedIndex, 0, lastDeletedTask);
    localStorage.getItem("tasks", JSON.stringify(tasks));
    renderTasks();
    lastDeletedTask = null;
    lastDeletedIndex = null;
    undoPopup.classList.remove("show");
  }
});

const errorBanner = document.getElementById("errorBanner");

function showErrorBanner() {
  errorBanner.classList.add("show");
  setTimeout(() => {
    errorBanner.classList.remove("show");
  }, 3000);
}

const themeToggle = document.getElementById("themeToggle");

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");

  const isDark = document.body.classList.contains("dark-mode");
  themeToggle.textContent = isDark ? "🌞 Light Mode" : "🌙 Dark Mode";
  localStorage.setItem("theme", isDark ? "dark" : "light");
});

if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark-mode");
  themeToggle.textContent = "Light Mode";
}

renderTasks();
