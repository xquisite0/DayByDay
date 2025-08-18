class DayByDayApp {
    constructor() {
        this.tasks = this.loadTasks();
        this.taskIdCounter = this.getNextTaskId();
        this.editingTaskId = null;
        
        this.habits = this.loadHabits();
        this.habitIdCounter = this.getNextHabitId();
        this.editingHabitId = null;
        this.currentView = 'tasks';
        this.selectedDate = new Date();
        
        this.initializeElements();
        this.bindEvents();
        this.updateCurrentDate();
        this.renderCurrentView();
    }

    initializeElements() {
        this.newTaskInput = document.getElementById('new-task-input');
        this.taskList = document.getElementById('task-list');
        this.emptyState = document.getElementById('empty-state');
        this.currentDate = document.getElementById('current-date');
        this.notebookTitle = document.querySelector('.notebook-title');
        this.addLine = document.querySelector('.add-line');
        this.notebookContent = document.querySelector('.notebook-content');
        this.prevDateBtn = document.getElementById('prev-date');
        this.nextDateBtn = document.getElementById('next-date');
        this.exportBtn = document.getElementById('export-btn');
        this.importBtn = document.getElementById('import-btn');
        this.importInput = document.getElementById('import-input');
    }

    bindEvents() {
        this.newTaskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                if (this.currentView === 'tasks') {
                    this.addTask();
                } else {
                    this.addHabit();
                }
            }
        });
        
        this.notebookTitle.addEventListener('click', () => this.toggleView());
        this.prevDateBtn.addEventListener('click', () => this.navigateDate(-1));
        this.nextDateBtn.addEventListener('click', () => this.navigateDate(1));
        this.exportBtn.addEventListener('click', () => this.exportData());
        this.importBtn.addEventListener('click', () => this.importInput.click());
        this.importInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                this.importData(e.target.files[0]);
                e.target.value = '';
            }
        });
    }

    updateCurrentDate() {
        const options = { 
            month: 'long', 
            day: 'numeric',
            year: 'numeric'
        };
        this.currentDate.textContent = this.selectedDate.toLocaleDateString('en-US', options);
        
        const today = new Date();
        const isToday = this.selectedDate.toDateString() === today.toDateString();
        this.nextDateBtn.disabled = isToday;
    }

    navigateDate(direction) {
        const newDate = new Date(this.selectedDate);
        newDate.setDate(newDate.getDate() + direction);
        this.selectedDate = newDate;
        this.updateCurrentDate();
        this.renderCurrentView();
    }

    addTask() {
        const today = new Date();
        const isToday = this.selectedDate.toDateString() === today.toDateString();
        if (!isToday) return;
        
        const taskText = this.newTaskInput.value.trim();
        if (!taskText) return;

        const task = {
            id: this.taskIdCounter++,
            text: taskText,
            completed: false,
            createdAt: new Date().toISOString(),
            date: new Date().toDateString()
        };

        this.tasks.push(task);
        this.saveTasks();
        this.renderTasks();
        this.newTaskInput.value = '';
    }

    toggleTask(taskId) {
        const today = new Date();
        const isToday = this.selectedDate.toDateString() === today.toDateString();
        if (!isToday) return;
        
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.renderTasks();
        }
    }

    deleteTask(taskId) {
        const today = new Date();
        const isToday = this.selectedDate.toDateString() === today.toDateString();
        if (!isToday) return;
        
        this.tasks = this.tasks.filter(t => t.id !== taskId);
        this.saveTasks();
        this.renderTasks();
    }

    startEditTask(taskId) {
        const today = new Date();
        const isToday = this.selectedDate.toDateString() === today.toDateString();
        if (!isToday) return;
        
        this.editingTaskId = taskId;
        this.renderTasks();
    }

    saveEditTask(taskId, newText) {
        const today = new Date();
        const isToday = this.selectedDate.toDateString() === today.toDateString();
        if (!isToday) return;
        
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
        
        const selectedDateStr = this.selectedDate.toDateString();
        const selectedDateTasks = this.tasks.filter(task => {
            return task.date === selectedDateStr || (!task.date && new Date(task.createdAt).toDateString() === selectedDateStr);
        });
        
        if (selectedDateTasks.length === 0) {
            this.emptyState.style.display = 'block';
            return;
        }

        this.emptyState.style.display = 'none';

        selectedDateTasks.forEach(task => {
            const taskElement = this.createTaskElement(task);
            this.taskList.appendChild(taskElement);
        });
    }

    toggleView() {
        this.currentView = this.currentView === 'tasks' ? 'habits' : 'tasks';
        this.renderCurrentView();
    }

    renderCurrentView() {
        if (this.currentView === 'tasks') {
            this.renderTasksView();
        } else {
            this.renderHabitsView();
        }
    }

    renderTasksView() {
        const today = new Date();
        const isToday = this.selectedDate.toDateString() === today.toDateString();
        
        if (isToday) {
            this.notebookTitle.textContent = 'Today';
            this.newTaskInput.placeholder = 'add task...';
        } else {
            this.notebookTitle.textContent = 'Tasks (read-only)';
            this.newTaskInput.placeholder = 'viewing past date...';
        }
        
        this.renderTasks();
    }

    renderHabitsView() {
        const today = new Date();
        const isToday = this.selectedDate.toDateString() === today.toDateString();
        
        if (isToday) {
            this.notebookTitle.textContent = 'Habits';
            this.newTaskInput.placeholder = 'add habit...';
        } else {
            this.notebookTitle.textContent = 'Habits (read-only)';
            this.newTaskInput.placeholder = 'viewing past date...';
        }
        
        this.renderHabits();
    }

    addHabit() {
        const today = new Date();
        const isToday = this.selectedDate.toDateString() === today.toDateString();
        if (!isToday) return;
        
        const habitText = this.newTaskInput.value.trim();
        if (!habitText) return;

        const habit = {
            id: this.habitIdCounter++,
            name: habitText,
            createdAt: new Date().toISOString(),
            entries: []
        };

        this.habits.push(habit);
        this.saveHabits();
        this.renderHabits();
        this.newTaskInput.value = '';
    }

    deleteHabit(habitId) {
        this.habits = this.habits.filter(h => h.id !== habitId);
        this.saveHabits();
        this.renderHabits();
    }

    startEditHabit(habitId) {
        this.editingHabitId = habitId;
        this.renderHabits();
    }

    saveEditHabit(habitId, newName) {
        const habit = this.habits.find(h => h.id === habitId);
        if (habit && newName.trim()) {
            habit.name = newName.trim();
            this.editingHabitId = null;
            this.saveHabits();
            this.renderHabits();
        }
    }

    cancelEditHabit() {
        this.editingHabitId = null;
        this.renderHabits();
    }

    toggleHabitForToday(habitId, completed, notes = '') {
        const today = new Date();
        const isToday = this.selectedDate.toDateString() === today.toDateString();
        if (!isToday) return;
        
        const habit = this.habits.find(h => h.id === habitId);
        if (!habit) return;

        const selectedDateStr = this.selectedDate.toDateString();
        const existingEntry = habit.entries.find(e => new Date(e.date).toDateString() === selectedDateStr);
        
        if (existingEntry) {
            existingEntry.completed = completed;
            existingEntry.notes = notes;
        } else {
            habit.entries.push({
                date: this.selectedDate.toISOString(),
                completed: completed,
                notes: notes
            });
        }
        
        this.saveHabits();
        this.renderHabits();
    }

    updateHabitNotes(habitId, notes) {
        const today = new Date();
        const isToday = this.selectedDate.toDateString() === today.toDateString();
        if (!isToday) return;
        
        const habit = this.habits.find(h => h.id === habitId);
        if (!habit) return;

        const selectedDateStr = this.selectedDate.toDateString();
        const existingEntry = habit.entries.find(e => new Date(e.date).toDateString() === selectedDateStr);
        
        if (existingEntry) {
            existingEntry.notes = notes;
        } else {
            habit.entries.push({
                date: this.selectedDate.toISOString(),
                completed: false,
                notes: notes
            });
        }
        
        this.saveHabits();
    }

    getHabitStatusForToday(habit) {
        const selectedDateStr = this.selectedDate.toDateString();
        const selectedEntry = habit.entries.find(e => new Date(e.date).toDateString() === selectedDateStr);
        return selectedEntry || { completed: false, notes: '' };
    }

    renderHabits() {
        this.taskList.innerHTML = '';
        
        if (this.habits.length === 0) {
            this.emptyState.style.display = 'block';
            return;
        }

        this.emptyState.style.display = 'none';

        this.habits.forEach(habit => {
            const habitElement = this.createHabitElement(habit);
            this.taskList.appendChild(habitElement);
        });
    }

    createHabitElement(habit) {
        const div = document.createElement('div');
        div.className = 'task-line habit-line';

        const todayStatus = this.getHabitStatusForToday(habit);
        const today = new Date();
        const isToday = this.selectedDate.toDateString() === today.toDateString();
        
        const bullet = document.createElement('div');
        bullet.className = `task-bullet ${todayStatus.completed ? 'completed' : ''}`;
        bullet.textContent = todayStatus.completed ? '✓' : '○';
        
        if (isToday) {
            bullet.addEventListener('click', () => {
                this.toggleHabitForToday(habit.id, !todayStatus.completed, todayStatus.notes);
            });
        } else {
            bullet.style.cursor = 'default';
            bullet.style.opacity = '0.7';
        }

        const habitContent = document.createElement('div');
        habitContent.className = 'habit-content';

        if (this.editingHabitId === habit.id) {
            const input = document.createElement('input');
            input.type = 'text';
            input.value = habit.name;
            input.className = 'task-text editing';
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.saveEditHabit(habit.id, input.value);
                } else if (e.key === 'Escape') {
                    this.cancelEditHabit();
                }
            });
            input.addEventListener('blur', () => {
                this.saveEditHabit(habit.id, input.value);
            });

            div.appendChild(bullet);
            div.appendChild(input);
            
            setTimeout(() => {
                input.focus();
                input.setSelectionRange(input.value.length, input.value.length);
            }, 10);
        } else {
            const habitName = document.createElement('div');
            habitName.className = `task-text ${todayStatus.completed ? 'completed' : ''}`;
            habitName.textContent = habit.name;
            habitName.addEventListener('dblclick', () => this.startEditHabit(habit.id));

            const notesInput = document.createElement('input');
            notesInput.type = 'text';
            notesInput.className = 'habit-notes';
            notesInput.placeholder = isToday ? 'notes...' : 'read-only';
            notesInput.value = todayStatus.notes;
            notesInput.readOnly = !isToday;
            
            if (isToday) {
                notesInput.addEventListener('input', (e) => {
                    this.updateHabitNotes(habit.id, e.target.value);
                });
            } else {
                notesInput.style.opacity = '0.7';
            }

            habitContent.appendChild(habitName);
            habitContent.appendChild(notesInput);

            const actions = document.createElement('div');
            actions.className = 'task-actions';

            const editBtn = document.createElement('button');
            editBtn.textContent = 'edit';
            editBtn.className = 'task-btn edit-btn';
            editBtn.addEventListener('click', () => this.startEditHabit(habit.id));

            const deleteBtn = document.createElement('button');
            deleteBtn.textContent = 'delete';
            deleteBtn.className = 'task-btn delete-btn';
            deleteBtn.addEventListener('click', () => this.deleteHabit(habit.id));

            actions.appendChild(editBtn);
            actions.appendChild(deleteBtn);

            div.appendChild(bullet);
            div.appendChild(habitContent);
            div.appendChild(actions);
        }

        return div;
    }

    saveHabits() {
        localStorage.setItem('dayByDayHabits', JSON.stringify(this.habits));
        localStorage.setItem('dayByDayHabitIdCounter', this.habitIdCounter.toString());
    }

    loadHabits() {
        const saved = localStorage.getItem('dayByDayHabits');
        return saved ? JSON.parse(saved) : [];
    }

    getNextHabitId() {
        const saved = localStorage.getItem('dayByDayHabitIdCounter');
        return saved ? parseInt(saved) : 1;
    }

    createTaskElement(task) {
        const div = document.createElement('div');
        div.className = `task-line ${task.completed ? 'completed' : ''}`;

        const today = new Date();
        const isToday = this.selectedDate.toDateString() === today.toDateString();

        const bullet = document.createElement('div');
        bullet.className = `task-bullet ${task.completed ? 'completed' : ''}`;
        bullet.textContent = task.completed ? '✓' : '○';
        
        if (isToday) {
            bullet.addEventListener('click', () => this.toggleTask(task.id));
        } else {
            bullet.style.cursor = 'default';
            bullet.style.opacity = '0.7';
        }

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
            
            if (isToday) {
                taskText.addEventListener('dblclick', () => this.startEditTask(task.id));
            } else {
                taskText.style.opacity = '0.8';
            }

            const actions = document.createElement('div');
            actions.className = 'task-actions';

            if (isToday) {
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
            }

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

    exportData() {
        const data = {
            tasks: this.tasks,
            habits: this.habits,
            taskIdCounter: this.taskIdCounter,
            habitIdCounter: this.habitIdCounter,
            exportDate: new Date().toISOString(),
            version: '1.0'
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `daybyday-backup-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    importData(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                
                if (data.tasks && data.habits) {
                    if (confirm('This will replace all current data. Are you sure?')) {
                        this.tasks = data.tasks || [];
                        this.habits = data.habits || [];
                        this.taskIdCounter = data.taskIdCounter || 1;
                        this.habitIdCounter = data.habitIdCounter || 1;
                        
                        this.saveTasks();
                        this.saveHabits();
                        this.renderCurrentView();
                        
                        alert('Data imported successfully!');
                    }
                } else {
                    alert('Invalid backup file format.');
                }
            } catch (error) {
                alert('Error reading backup file: ' + error.message);
            }
        };
        reader.readAsText(file);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new DayByDayApp();
});