let defaultTasks=[
    {
        id:1,
        title:"Create Navbar",
        description:"Build a responive navbar with logo and links",
        date:"2026-12-10",
        priority:"High Priority",
        category:"HTML",
        status:"todo"
    },
    {
        id:2,
        title:"Implement a Dark Mode",
        description:"Add dark/light mode toggle using JavaScript",
        date:"2026-11-29",
        priority:"High Priority",
        category:"JavaScript",
        status:"doing"
    },
    {
        id:3,
        title:"Style the Website",
        description:"Apply modern styles using CSS",
        date:"2026-12-11",
        priority:"Low Priority",
        category:"CSS",
        status:"done"
    }
];
let savedTasks = localStorage.getItem("tasks");
let tasks = savedTasks ? JSON.parse(savedTasks) : defaultTasks;
let columns = document.querySelectorAll(".column");
columns.forEach(column => {
    column.addEventListener("dragover", function(event) {
        event.preventDefault();
        column.classList.add("drag-over");
    });
    column.addEventListener("dragleave", function() {
        column.classList.remove("drag-over");
    });
    column.addEventListener("drop", function(event) {
    event.preventDefault();
    let taskId = Number(event.dataTransfer.getData("text/plain"));
    let task = tasks.find(task => task.id === taskId);
    if (task) {
        task.status = column.dataset.status;
        saveTasks();
        render();
    }
        column.classList.remove("drag-over");
    });
});
let board = document.querySelector(".board");
let taskForm = document.getElementById("taskForm");
let titleInput = document.getElementById("taskTitle");
let descriptionInput = document.getElementById("taskDescription");
let dateInput = document.getElementById("taskDueDate");
let priorityInput = document.getElementById("taskPriority");
let categoryInput = document.getElementById("taskCategory");
let importTasksBtn = document.getElementById("importtaskbtn");
let searchInput = document.getElementById("searchInput");
function render(){
    columns.forEach(column => {
        let filteredTasks = tasks.filter(task => {
            return task.status === column.dataset.status &&
            task.title.toLowerCase().includes(searchInput.value.toLowerCase());
        });
        let taskList = column.querySelector(".task-list");
        taskList.innerHTML="";
        filteredTasks.forEach(task => {
            let card = document.createElement("div");
            card.setAttribute("draggable","true");
            card.addEventListener("dragstart", function(event) {
                event.dataTransfer.setData("text/plain", task.id);
            });
            card.className = "task-card";
            card.dataset.id = task.id; 
            let priorityClass = task.priority.split(" ")[0].toLowerCase();
            let categoryClass = task.category.toLowerCase();
            card.innerHTML = `<h3>${task.title}</h3>
            <p class="task-description">${task.description}</p>
            <p class="task-date">Due: ${task.date}</p>
            <span class="priority ${priorityClass}">${task.priority}</span>
            <span class="category ${categoryClass}">${task.category}</span>
            <div class="task-actions">
                <button class="move-left">Move Left</button>
                <button class="move-right">Move Right</button>
                <button class="delete-task">Delete</button>
            </div>`;
            taskList.appendChild(card);
        });
        column.querySelector(".task-count").textContent = filteredTasks.length;
    });
}
taskForm.addEventListener("submit", function(event) {
    event.preventDefault();
    let title = titleInput.value.trim();
    if (title === "") {
        alert("Please enter a task title");
        return;
    }
    let newTask = {
    id: Date.now(),
    title: title,
    description: descriptionInput.value,
    date:dateInput.value,
    priority: priorityInput.value,
    category:categoryInput.value,
    status: "todo"
    };
    tasks.push(newTask);
    saveTasks();
    render();
    taskForm.reset();
});
board.addEventListener("click", function(event) {
    let button = event.target;
    if (button.classList.contains("delete-task")) {
        let card = button.closest(".task-card");
        let id = Number(card.dataset.id);
        if (confirm("Are you sure you want to delete this task?")) {
            tasks = tasks.filter(task => task.id !== id);
            saveTasks();
            render();
        }
    }
    if (button.classList.contains("move-right")) {
        let card = button.closest(".task-card");
        let id = Number(card.dataset.id);
        let task = tasks.find(task => task.id === id);
        let statuses = ["todo", "doing", "done"];
        let currentIndex = statuses.indexOf(task.status);
        if (currentIndex < statuses.length - 1) {
            task.status = statuses[currentIndex + 1];
            saveTasks();
            render();
        }
    }
    if (button.classList.contains("move-left")) {
        let card = button.closest(".task-card");
        let id = Number(card.dataset.id);
        let task = tasks.find(task => task.id === id);
        let statuses = ["todo", "doing", "done"];
        let currentIndex = statuses.indexOf(task.status);
        if (currentIndex > 0) {
            task.status = statuses[currentIndex - 1];
            saveTasks();
            render();
        }
    }
});
render();
function saveTasks(){
    localStorage.setItem("tasks",JSON.stringify(tasks))
}
async function importTasks() {
    importTasksBtn.textContent = "Importing...";
    importTasksBtn.disabled = true;
    try {
        let response = await fetch("https://jsonplaceholder.typicode.com/todos?_limit=5");
        if (!response.ok) {
            throw new Error("Failed to fetch tasks");
        }
        let apiTasks = await response.json();
        let newTasks = apiTasks.map(item => {
            return {
                id: Date.now() + item.id,
                title: item.title,
                description: "Imported sample task",
                date: "2027-01-11",
                priority: "Medium Priority",
                category: "JavaScript",
                status: item.completed ? "done" : "todo"
            };
        });
        tasks.push(...newTasks);
        saveTasks();
        render();

    } catch (error) {
        alert("Unable to import tasks. Please try again.");
    }
    finally {
        importTasksBtn.textContent = "Import Sample Tasks";
        importTasksBtn.disabled = false;
    }
}
importTasksBtn.addEventListener("click", importTasks);
searchInput.addEventListener("input", function() {
    render();
});