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
        this.taskList = document.getElementById('task-list');
        this.emptyState = document.getElementById('empty-state');
        this.currentDate = document.getElementById('current-date');
    }

    bindEvents() {
        this.newTaskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTask();
        });
    }

    updateCurrentDate() {
        const today = new Date();
        const options = { 
            month: 'long', 
            day: 'numeric',
            year: 'numeric'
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
            return;
        }

        this.emptyState.style.display = 'none';

        this.tasks.forEach(task => {
            const taskElement = this.createTaskElement(task);
            this.taskList.appendChild(taskElement);
        });
    }

    createTaskElement(task) {
        const div = document.createElement('div');
        div.className = `task-line ${task.completed ? 'completed' : ''}`;

        const bullet = document.createElement('div');
        bullet.className = `task-bullet ${task.completed ? 'completed' : ''}`;
        bullet.textContent = task.completed ? '✓' : '○';
        bullet.addEventListener('click', () => this.toggleTask(task.id));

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

            div.appendChild(bullet);
            div.appendChild(input);
            
            setTimeout(() => {
                input.focus();
                input.setSelectionRange(input.value.length, input.value.length);
            }, 10);
        } else {
            taskText.textContent = task.text;
            taskText.addEventListener('dblclick', () => this.startEditTask(task.id));

            const actions = document.createElement('div');
            actions.className = 'task-actions';

            const editBtn = document.createElement('button');
            editBtn.textContent = 'edit';
            editBtn.className = 'task-btn edit-btn';
            editBtn.addEventListener('click', () => this.startEditTask(task.id));

            const deleteBtn = document.createElement('button');
            deleteBtn.textContent = 'delete';
            deleteBtn.className = 'task-btn delete-btn';
            deleteBtn.addEventListener('click', () => this.deleteTask(task.id));

            actions.appendChild(editBtn);
            actions.appendChild(deleteBtn);

            div.appendChild(bullet);
            div.appendChild(taskText);
            div.appendChild(actions);
        }

        return div;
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