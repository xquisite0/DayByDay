class DayByDayApp {
    constructor() {
        this.tasks = this.loadTasks();
        this.taskIdCounter = this.getNextTaskId();
        this.editingTaskId = null;
        
        this.initializeElements();
        this.bindEvents();
        this.updateCurrentDate();
        this.renderTasks();
    }

    initializeElements() {
        this.newTaskInput = document.getElementById('new-task-input');
        this.addTaskBtn = document.getElementById('add-task-btn');
        this.taskList = document.getElementById('task-list');
        this.taskCounter = document.getElementById('task-counter');
        this.emptyState = document.getElementById('empty-state');
        this.currentDate = document.getElementById('current-date');
    }

    bindEvents() {
        this.addTaskBtn.addEventListener('click', () => this.addTask());
        this.newTaskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTask();
        });
    }

    updateCurrentDate() {
        const today = new Date();
        const options = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        };
        this.currentDate.textContent = today.toLocaleDateString('en-US', options);
    }

    addTask() {
        const taskText = this.newTaskInput.value.trim();
        if (!taskText) return;

        const task = {
            id: this.taskIdCounter++,
            text: taskText,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.tasks.push(task);
        this.saveTasks();
        this.renderTasks();
        this.newTaskInput.value = '';
    }

    toggleTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.renderTasks();
        }
    }

    deleteTask(taskId) {
        this.tasks = this.tasks.filter(t => t.id !== taskId);
        this.saveTasks();
        this.renderTasks();
    }

    startEditTask(taskId) {
        this.editingTaskId = taskId;
        this.renderTasks();
    }

    saveEditTask(taskId, newText) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task && newText.trim()) {
            task.text = newText.trim();
            this.editingTaskId = null;
            this.saveTasks();
            this.renderTasks();
        }
    }

    cancelEditTask() {
        this.editingTaskId = null;
        this.renderTasks();
    }

    renderTasks() {
        this.taskList.innerHTML = '';
        
        if (this.tasks.length === 0) {
            this.emptyState.style.display = 'block';
            this.updateTaskCounter();
            return;
        }

        this.emptyState.style.display = 'none';

        this.tasks.forEach(task => {
            const taskElement = this.createTaskElement(task);
            this.taskList.appendChild(taskElement);
        });

        this.updateTaskCounter();
    }

    createTaskElement(task) {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;

        const checkbox = document.createElement('div');
        checkbox.className = `task-checkbox ${task.completed ? 'checked' : ''}`;
        checkbox.addEventListener('click', () => this.toggleTask(task.id));

        const content = document.createElement('div');
        content.className = 'task-content';

        const taskText = document.createElement('div');
        taskText.className = `task-text ${task.completed ? 'completed' : ''}`;

        if (this.editingTaskId === task.id) {
            const input = document.createElement('input');
            input.type = 'text';
            input.value = task.text;
            input.className = 'task-text editing';
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.saveEditTask(task.id, input.value);
                } else if (e.key === 'Escape') {
                    this.cancelEditTask();
                }
            });
            input.addEventListener('blur', () => {
                this.saveEditTask(task.id, input.value);
            });

            content.appendChild(input);
            
            setTimeout(() => {
                input.focus();
                input.setSelectionRange(input.value.length, input.value.length);
            }, 10);
        } else {
            taskText.textContent = task.text;
            taskText.addEventListener('dblclick', () => this.startEditTask(task.id));
            content.appendChild(taskText);
        }

        const actions = document.createElement('div');
        actions.className = 'task-actions';

        if (this.editingTaskId === task.id) {
            const saveBtn = document.createElement('button');
            saveBtn.textContent = 'Save';
            saveBtn.className = 'task-btn save-btn';
            saveBtn.addEventListener('click', () => {
                const input = content.querySelector('input');
                this.saveEditTask(task.id, input.value);
            });

            const cancelBtn = document.createElement('button');
            cancelBtn.textContent = 'Cancel';
            cancelBtn.className = 'task-btn cancel-btn';
            cancelBtn.addEventListener('click', () => this.cancelEditTask());

            actions.appendChild(saveBtn);
            actions.appendChild(cancelBtn);
        } else {
            const editBtn = document.createElement('button');
            editBtn.textContent = 'Edit';
            editBtn.className = 'task-btn edit-btn';
            editBtn.addEventListener('click', () => this.startEditTask(task.id));

            const deleteBtn = document.createElement('button');
            deleteBtn.textContent = 'Delete';
            deleteBtn.className = 'task-btn delete-btn';
            deleteBtn.addEventListener('click', () => {
                if (confirm('Are you sure you want to delete this task?')) {
                    this.deleteTask(task.id);
                }
            });

            actions.appendChild(editBtn);
            actions.appendChild(deleteBtn);
        }

        li.appendChild(checkbox);
        li.appendChild(content);
        li.appendChild(actions);

        return li;
    }

    updateTaskCounter() {
        const totalTasks = this.tasks.length;
        const completedTasks = this.tasks.filter(t => t.completed).length;
        
        if (totalTasks === 0) {
            this.taskCounter.textContent = '0 tasks';
        } else {
            this.taskCounter.textContent = `${completedTasks}/${totalTasks} completed`;
        }
    }

    saveTasks() {
        localStorage.setItem('dayByDayTasks', JSON.stringify(this.tasks));
        localStorage.setItem('dayByDayTaskIdCounter', this.taskIdCounter.toString());
    }

    loadTasks() {
        const saved = localStorage.getItem('dayByDayTasks');
        return saved ? JSON.parse(saved) : [];
    }

    getNextTaskId() {
        const saved = localStorage.getItem('dayByDayTaskIdCounter');
        return saved ? parseInt(saved) : 1;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new DayByDayApp();
});