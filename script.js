// Task Management Application
class TodoApp {
    constructor() {
        this.tasks = [];
        this.currentFilter = 'all';
        this.init();
    }

    init() {
        // Load tasks from localStorage
        this.loadTasks();
        
        // Set up event listeners
        this.setupEventListeners();
        
        // Render initial tasks
        this.renderTasks();
        this.updateStats();
    }

    setupEventListeners() {
        const taskInput = document.getElementById('taskInput');
        const addBtn = document.getElementById('addBtn');
        const filterBtns = document.querySelectorAll('.filter-btn');

        // Add task on button click
        addBtn.addEventListener('click', () => this.addTask());

        // Add task on Enter key
        taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addTask();
            }
        });

        // Filter buttons
        filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                // Remove active class from all buttons
                filterBtns.forEach(b => b.classList.remove('active'));
                // Add active class to clicked button
                e.target.classList.add('active');
                // Set current filter
                this.currentFilter = e.target.dataset.filter;
                // Re-render tasks
                this.renderTasks();
            });
        });
    }

    addTask() {
        const taskInput = document.getElementById('taskInput');
        const errorMessage = document.getElementById('errorMessage');
        const taskText = taskInput.value.trim();

        // Validation
        if (!taskText) {
            this.showError('Please enter a task description.');
            taskInput.focus();
            return;
        }

        if (taskText.length > 200) {
            this.showError('Task description is too long (max 200 characters).');
            taskInput.focus();
            return;
        }

        // Clear error message
        this.hideError();

        // Create new task
        const newTask = {
            id: Date.now(),
            text: taskText,
            completed: false,
            createdAt: new Date().toISOString()
        };

        // Add to tasks array
        this.tasks.unshift(newTask);

        // Save to localStorage
        this.saveTasks();

        // Clear input
        taskInput.value = '';

        // Render tasks
        this.renderTasks();
        this.updateStats();

        // Focus input for next task
        taskInput.focus();
    }

    toggleTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
        }
    }

    deleteTask(id) {
        // Find task element for animation
        const taskElement = document.querySelector(`[data-task-id="${id}"]`);
        
        if (taskElement) {
            // Add removing class for animation
            taskElement.classList.add('removing');
            
            // Remove from array after animation
            setTimeout(() => {
                this.tasks = this.tasks.filter(t => t.id !== id);
                this.saveTasks();
                this.renderTasks();
                this.updateStats();
            }, 300);
        } else {
            // Fallback if element not found
            this.tasks = this.tasks.filter(t => t.id !== id);
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
        }
    }

    getFilteredTasks() {
        switch (this.currentFilter) {
            case 'completed':
                return this.tasks.filter(t => t.completed);
            case 'pending':
                return this.tasks.filter(t => !t.completed);
            default:
                return this.tasks;
        }
    }

    renderTasks() {
        const taskList = document.getElementById('taskList');
        const emptyState = document.getElementById('emptyState');
        const filteredTasks = this.getFilteredTasks();

        // Clear current list
        taskList.innerHTML = '';

        if (filteredTasks.length === 0) {
            emptyState.classList.remove('hidden');
            // Update empty state message based on filter
            const emptyMessage = emptyState.querySelector('p');
            if (this.currentFilter === 'completed') {
                emptyMessage.textContent = 'No completed tasks yet.';
            } else if (this.currentFilter === 'pending') {
                emptyMessage.textContent = 'No pending tasks. Great job!';
            } else {
                emptyMessage.textContent = 'No tasks yet. Add one above to get started!';
            }
        } else {
            emptyState.classList.add('hidden');

            // Render each task
            filteredTasks.forEach(task => {
                const taskItem = this.createTaskElement(task);
                taskList.appendChild(taskItem);
            });
        }
    }

    createTaskElement(task) {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        li.setAttribute('data-task-id', task.id);

        // Checkbox
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'task-checkbox';
        checkbox.checked = task.completed;
        checkbox.addEventListener('change', () => this.toggleTask(task.id));
        checkbox.setAttribute('aria-label', `Mark task "${task.text}" as ${task.completed ? 'pending' : 'completed'}`);

        // Task text
        const taskText = document.createElement('span');
        taskText.className = 'task-text';
        taskText.textContent = task.text;

        // Delete button
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'task-delete';
        deleteBtn.innerHTML = '×';
        deleteBtn.setAttribute('aria-label', `Delete task "${task.text}"`);
        deleteBtn.addEventListener('click', () => this.deleteTask(task.id));

        // Append elements
        li.appendChild(checkbox);
        li.appendChild(taskText);
        li.appendChild(deleteBtn);

        return li;
    }

    updateStats() {
        const taskCount = document.getElementById('taskCount');
        const totalTasks = this.tasks.length;
        const completedTasks = this.tasks.filter(t => t.completed).length;
        const pendingTasks = totalTasks - completedTasks;

        let statsText = '';
        if (totalTasks === 0) {
            statsText = '0 tasks';
        } else if (this.currentFilter === 'all') {
            statsText = `${totalTasks} task${totalTasks !== 1 ? 's' : ''} (${pendingTasks} pending, ${completedTasks} completed)`;
        } else if (this.currentFilter === 'completed') {
            statsText = `${completedTasks} completed task${completedTasks !== 1 ? 's' : ''}`;
        } else {
            statsText = `${pendingTasks} pending task${pendingTasks !== 1 ? 's' : ''}`;
        }

        taskCount.textContent = statsText;
    }

    showError(message) {
        const errorMessage = document.getElementById('errorMessage');
        errorMessage.textContent = message;
        errorMessage.classList.add('show');
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            this.hideError();
        }, 5000);
    }

    hideError() {
        const errorMessage = document.getElementById('errorMessage');
        errorMessage.classList.remove('show');
    }

    saveTasks() {
        try {
            localStorage.setItem('todoTasks', JSON.stringify(this.tasks));
        } catch (error) {
            console.error('Error saving tasks to localStorage:', error);
            this.showError('Failed to save tasks. Please try again.');
        }
    }

    loadTasks() {
        try {
            const savedTasks = localStorage.getItem('todoTasks');
            if (savedTasks) {
                this.tasks = JSON.parse(savedTasks);
                // Validate loaded data
                if (!Array.isArray(this.tasks)) {
                    this.tasks = [];
                }
            }
        } catch (error) {
            console.error('Error loading tasks from localStorage:', error);
            this.tasks = [];
            // Clear corrupted data
            try {
                localStorage.removeItem('todoTasks');
            } catch (e) {
                console.error('Error clearing localStorage:', e);
            }
        }
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new TodoApp();
});


