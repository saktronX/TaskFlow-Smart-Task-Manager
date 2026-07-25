/**
 * TaskFlow Dashboard Logic - REFACTORED
 * Centralized navigation, proper state management, and bug fixes
 */
import Storage from './storage.js';
import Utils from './utils.js';
import Theme from './theme.js';
import Auth from './auth.js';

const Dashboard = {
    tasks: [],
    currentUser: null,
    currentFilter: 'all',
    currentPage: 'dashboard',
    initialized: false,
    charts: {},

    init: () => {
        // Prevent multiple initializations
        if (Dashboard.initialized) return;
        Dashboard.initialized = true;

        // Check authentication
        Dashboard.currentUser = Auth.checkAuth();
        if (!Dashboard.currentUser) return;

        // Initialize modules
        Theme.init();
        Dashboard.tasks = Storage.getTasks();
        
        // Update UI with user info
        Dashboard.updateUserInfo();
        
        // Setup event listeners (only once)
        Dashboard.setupEventListeners();
        
        // Load last visited page
        const lastPage = sessionStorage.getItem('taskflow_current_page') || 'dashboard';
        Dashboard.navigateTo(lastPage);
    },

    updateUserInfo: () => {
        const userNameEls = document.querySelectorAll('.user-name');
        const userAvatarEls = document.querySelectorAll('.user-avatar');
        
        userNameEls.forEach(el => el.textContent = Dashboard.currentUser.name);
        userAvatarEls.forEach(el => el.src = Dashboard.currentUser.avatar);
    },

    setupEventListeners: () => {
        // Navigation - Attach once
        const navItems = document.querySelectorAll('.nav-item[data-page]');
        navItems.forEach(item => {
            item.removeEventListener('click', Dashboard.handleNavClick);
            item.addEventListener('click', Dashboard.handleNavClick);
        });

        // Theme toggle
        const themeToggle = document.querySelector('.theme-toggle');
        if (themeToggle) {
            themeToggle.removeEventListener('click', Theme.toggle);
            themeToggle.addEventListener('click', Theme.toggle);
        }

        // Logout
        const logoutBtn = document.querySelector('.logout-btn');
        if (logoutBtn) {
            logoutBtn.removeEventListener('click', Auth.logout);
            logoutBtn.addEventListener('click', Auth.logout);
        }

        // Modal controls
        const taskModal = document.getElementById('taskModal');
        if (taskModal) {
            const closeModalBtns = taskModal.querySelectorAll('.close-modal');
            closeModalBtns.forEach(btn => {
                btn.removeEventListener('click', Dashboard.closeModal);
                btn.addEventListener('click', Dashboard.closeModal);
            });

            const taskForm = document.getElementById('taskForm');
            if (taskForm) {
                taskForm.removeEventListener('submit', Dashboard.handleTaskSubmit);
                taskForm.addEventListener('submit', Dashboard.handleTaskSubmit);
            }
        }

        // Search
        const searchInput = document.getElementById('taskSearch');
        if (searchInput) {
            searchInput.removeEventListener('input', Dashboard.handleSearch);
            searchInput.addEventListener('input', Dashboard.handleSearch);
        }

        // Mobile toggle
        const mobileToggle = document.querySelector('.mobile-toggle');
        const sidebar = document.querySelector('.sidebar');
        if (mobileToggle && sidebar) {
            mobileToggle.removeEventListener('click', Dashboard.toggleSidebar);
            mobileToggle.addEventListener('click', Dashboard.toggleSidebar);
        }
    },

    handleNavClick: (e) => {
        e.preventDefault();
        const page = e.currentTarget.dataset.page;
        Dashboard.navigateTo(page);
        
        // Close sidebar on mobile
        const sidebar = document.querySelector('.sidebar');
        if (sidebar) sidebar.classList.remove('active');
    },

    toggleSidebar: () => {
        const sidebar = document.querySelector('.sidebar');
        if (sidebar) sidebar.classList.toggle('active');
    },

    handleSearch: Utils.debounce((e) => {
        Dashboard.renderTaskList(e.target.value);
    }, 300),

    navigateTo: (pageId) => {
        // Update current page
        Dashboard.currentPage = pageId;
        sessionStorage.setItem('taskflow_current_page', pageId);

        // Update active nav item
        const navItems = document.querySelectorAll('.nav-item[data-page]');
        navItems.forEach(item => {
            item.classList.toggle('active', item.dataset.page === pageId);
        });

        // Render page content
        if (pageId === 'dashboard' || pageId === 'tasks') {
            Dashboard.renderTasksPage(pageId);
        } else if (pageId === 'analytics') {
            Dashboard.renderAnalyticsPage();
        } else if (pageId === 'settings') {
            Dashboard.renderSettingsPage();
        }
    },

    renderTasksPage: (pageId) => {
        const contentBody = document.querySelector('.content-body');
        const pageTitle = pageId === 'dashboard' ? 'Dashboard' : 'All Tasks';
        const pageDesc = pageId === 'dashboard' ? "Welcome back! Here's what's happening today." : 'Manage and organize all your tasks.';

        contentBody.innerHTML = `
            <div class="content-header">
                <div>
                    <h1>${pageTitle}</h1>
                    <p class="text-muted">${pageDesc}</p>
                </div>
                <button class="btn btn-primary" id="addTaskBtn">
                    <i class="ri-add-line"></i> Add New Task
                </button>
            </div>

            ${pageId === 'dashboard' ? `
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-icon" style="background: rgba(37, 99, 235, 0.1); color: var(--primary-color);"><i class="ri-task-line"></i></div>
                    <div class="stat-info"><h4>Total Tasks</h4><div class="value" id="totalTasksCount">0</div></div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon" style="background: rgba(16, 185, 129, 0.1); color: var(--success);"><i class="ri-checkbox-circle-line"></i></div>
                    <div class="stat-info"><h4>Completed</h4><div class="value" id="completedTasksCount">0</div></div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon" style="background: rgba(245, 158, 11, 0.1); color: var(--warning);"><i class="ri-time-line"></i></div>
                    <div class="stat-info"><h4>Pending</h4><div class="value" id="pendingTasksCount">0</div></div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon" style="background: rgba(239, 68, 68, 0.1); color: var(--danger);"><i class="ri-error-warning-line"></i></div>
                    <div class="stat-info"><h4>Overdue</h4><div class="value" id="overdueTasksCount">0</div></div>
                </div>
            </div>
            ` : ''}

            <div class="task-container">
                <div class="task-filters">
                    <button class="filter-btn active" data-filter="all">All Tasks</button>
                    <button class="filter-btn" data-filter="pending">Pending</button>
                    <button class="filter-btn" data-filter="completed">Completed</button>
                    <button class="filter-btn" data-filter="high">High Priority</button>
                    <button class="filter-btn" data-filter="today">Today</button>
                </div>
                <div class="task-list" id="taskList"></div>
            </div>
        `;

        // Attach event listeners for new elements
        const addTaskBtn = document.getElementById('addTaskBtn');
        if (addTaskBtn) {
            addTaskBtn.removeEventListener('click', Dashboard.openModal);
            addTaskBtn.addEventListener('click', Dashboard.openModal);
        }

        const filterBtns = contentBody.querySelectorAll('.filter-btn');
        filterBtns.forEach(btn => {
            btn.removeEventListener('click', Dashboard.handleFilterClick);
            btn.addEventListener('click', Dashboard.handleFilterClick);
        });

        // Render tasks
        Dashboard.renderTaskList();
        if (pageId === 'dashboard') Dashboard.updateStats();
    },

    handleFilterClick: (e) => {
        const filterBtns = document.querySelectorAll('.filter-btn');
        filterBtns.forEach(b => b.classList.remove('active'));
        e.currentTarget.classList.add('active');
        Dashboard.currentFilter = e.currentTarget.dataset.filter;
        Dashboard.renderTaskList();
    },

    renderTaskList: (searchTerm = '') => {
        const taskList = document.getElementById('taskList');
        if (!taskList) return;

        let filteredTasks = [...Dashboard.tasks];

        // Apply Search
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            filteredTasks = filteredTasks.filter(t => 
                t.title.toLowerCase().includes(term) || 
                t.description.toLowerCase().includes(term)
            );
        }

        // Apply Filter
        switch (Dashboard.currentFilter) {
            case 'pending':
                filteredTasks = filteredTasks.filter(t => t.status === 'pending');
                break;
            case 'completed':
                filteredTasks = filteredTasks.filter(t => t.status === 'completed');
                break;
            case 'high':
                filteredTasks = filteredTasks.filter(t => t.priority === 'High' || t.priority === 'Urgent');
                break;
            case 'today':
                const today = new Date().toISOString().split('T')[0];
                filteredTasks = filteredTasks.filter(t => t.dueDate === today);
                break;
        }

        if (filteredTasks.length === 0) {
            taskList.innerHTML = `
                <div class="text-center" style="padding: 4rem;">
                    <img src="https://illustrations.popsy.co/blue/work-from-home.svg" alt="No tasks" style="width: 200px; margin: 0 auto 1.5rem;">
                    <h3>No tasks found</h3>
                    <p class="text-muted">Try adjusting your filters or search.</p>
                </div>
            `;
            return;
        }

        taskList.innerHTML = filteredTasks.map(task => `
            <div class="task-item ${task.status === 'completed' ? 'completed' : ''}" data-id="${task.id}">
                <div class="task-checkbox ${task.status === 'completed' ? 'checked' : ''}" onclick="window.toggleTask('${task.id}')">
                    ${task.status === 'completed' ? '<i class="ri-check-line"></i>' : ''}
                </div>
                <div class="task-content">
                    <div class="task-title">${task.title}</div>
                    <div class="task-meta">
                        <span class="badge badge-${task.priority.toLowerCase()}">${task.priority}</span>
                        <span><i class="ri-folder-line"></i> ${task.category}</span>
                        ${task.dueDate ? `<span><i class="ri-calendar-line"></i> ${Utils.formatDate(task.dueDate)}</span>` : ''}
                    </div>
                </div>
                <div class="task-actions">
                    <button class="action-btn" onclick="window.editTask('${task.id}')" title="Edit"><i class="ri-edit-line"></i></button>
                    <button class="action-btn" onclick="window.duplicateTask('${task.id}')" title="Duplicate"><i class="ri-file-copy-line"></i></button>
                    <button class="action-btn" onclick="window.deleteTask('${task.id}')" title="Delete"><i class="ri-delete-bin-line"></i></button>
                </div>
            </div>
        `).join('');
    },

    openModal: (task = null) => {
        const modal = document.getElementById('taskModal');
        if (!modal) return;

        const modalTitle = document.getElementById('modalTitle');
        const saveBtn = document.getElementById('saveTaskBtn');
        const form = document.getElementById('taskForm');

        if (!form) return;

        form.reset();
        document.getElementById('taskId').value = '';

        if (task) {
            modalTitle.textContent = 'Edit Task';
            saveBtn.textContent = 'Update Task';
            document.getElementById('taskId').value = task.id;
            document.getElementById('taskTitleInput').value = task.title;
            document.getElementById('taskDescInput').value = task.description;
            document.getElementById('taskCategoryInput').value = task.category;
            document.getElementById('taskPriorityInput').value = task.priority;
            document.getElementById('taskDueDateInput').value = task.dueDate;
        } else {
            modalTitle.textContent = 'Add New Task';
            saveBtn.textContent = 'Create Task';
        }

        modal.classList.add('active');
    },

    closeModal: () => {
        const modal = document.getElementById('taskModal');
        if (modal) modal.classList.remove('active');
    },

    handleTaskSubmit: (e) => {
        e.preventDefault();
        
        const id = document.getElementById('taskId').value;
        const title = document.getElementById('taskTitleInput').value.trim();
        const description = document.getElementById('taskDescInput').value.trim();
        const category = document.getElementById('taskCategoryInput').value;
        const priority = document.getElementById('taskPriorityInput').value;
        const dueDate = document.getElementById('taskDueDateInput').value;

        // Validation
        if (!title) {
            Utils.showToast('Task title cannot be empty', 'error');
            return;
        }

        if (id) {
            // Update existing
            const index = Dashboard.tasks.findIndex(t => t.id === id);
            if (index !== -1) {
                Dashboard.tasks[index] = {
                    ...Dashboard.tasks[index],
                    title, description, category, priority, dueDate
                };
                Utils.showToast('Task updated successfully');
            }
        } else {
            // Create new
            const newTask = {
                id: Utils.generateId(),
                title,
                description,
                category,
                priority,
                dueDate,
                status: 'pending',
                createdDate: new Date().toISOString()
            };
            Dashboard.tasks.unshift(newTask);
            Utils.showToast('Task added successfully');
        }

        Storage.saveTasks(Dashboard.tasks);
        Dashboard.closeModal();
        Dashboard.renderTaskList();
        Dashboard.updateStats();
    },

    toggleTaskStatus: (id) => {
        const index = Dashboard.tasks.findIndex(t => t.id === id);
        if (index === -1) return;

        const task = Dashboard.tasks[index];
        task.status = task.status === 'completed' ? 'pending' : 'completed';
        task.completedDate = task.status === 'completed' ? new Date().toISOString() : null;
        
        Storage.saveTasks(Dashboard.tasks);
        Dashboard.renderTaskList();
        Dashboard.updateStats();
        Utils.showToast(task.status === 'completed' ? 'Task marked as completed' : 'Task marked as pending');
    },

    deleteTask: (id) => {
        if (confirm('Are you sure you want to delete this task?')) {
            Dashboard.tasks = Dashboard.tasks.filter(t => t.id !== id);
            Storage.saveTasks(Dashboard.tasks);
            Dashboard.renderTaskList();
            Dashboard.updateStats();
            Utils.showToast('Task deleted successfully');
        }
    },

    duplicateTask: (id) => {
        const task = Dashboard.tasks.find(t => t.id === id);
        if (!task) return;

        const newTask = {
            ...task,
            id: Utils.generateId(),
            title: `${task.title} (Copy)`,
            createdDate: new Date().toISOString()
        };
        Dashboard.tasks.unshift(newTask);
        Storage.saveTasks(Dashboard.tasks);
        Dashboard.renderTaskList();
        Dashboard.updateStats();
        Utils.showToast('Task duplicated');
    },

    updateStats: () => {
        const total = Dashboard.tasks.length;
        const completed = Dashboard.tasks.filter(t => t.status === 'completed').length;
        const pending = total - completed;
        const overdue = Dashboard.tasks.filter(t => {
            return t.status === 'pending' && t.dueDate && new Date(t.dueDate) < new Date().setHours(0,0,0,0);
        }).length;

        const totalEl = document.getElementById('totalTasksCount');
        const completedEl = document.getElementById('completedTasksCount');
        const pendingEl = document.getElementById('pendingTasksCount');
        const overdueEl = document.getElementById('overdueTasksCount');

        if (totalEl) totalEl.textContent = total;
        if (completedEl) completedEl.textContent = completed;
        if (pendingEl) pendingEl.textContent = pending;
        if (overdueEl) overdueEl.textContent = overdue;
    },

    renderAnalyticsPage: () => {
        const contentBody = document.querySelector('.content-body');
        
        contentBody.innerHTML = `
            <div class="content-header">
                <div>
                    <h1>Analytics</h1>
                    <p class="text-muted">Visual insights into your productivity.</p>
                </div>
            </div>
            <div class="stats-grid" style="grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));">
                <div class="stat-card" style="flex-direction: column; align-items: flex-start; height: 400px;">
                    <h4>Weekly Progress</h4>
                    <div style="width: 100%; flex: 1; position: relative;"><canvas id="progressChart"></canvas></div>
                </div>
                <div class="stat-card" style="flex-direction: column; align-items: flex-start; height: 400px;">
                    <h4>Tasks by Category</h4>
                    <div style="width: 100%; flex: 1; position: relative;"><canvas id="categoryChart"></canvas></div>
                </div>
                <div class="stat-card" style="flex-direction: column; align-items: flex-start; height: 400px;">
                    <h4>Tasks by Priority</h4>
                    <div style="width: 100%; flex: 1; position: relative;"><canvas id="priorityChart"></canvas></div>
                </div>
            </div>
        `;

        // Load Chart.js and initialize charts
        if (!window.Chart) {
            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/npm/chart.js';
            script.onload = () => {
                Dashboard.initializeCharts();
            };
            document.head.appendChild(script);
        } else {
            Dashboard.initializeCharts();
        }
    },

    initializeCharts: () => {
        // Destroy old charts
        Object.values(Dashboard.charts).forEach(chart => {
            if (chart && typeof chart.destroy === 'function') {
                chart.destroy();
            }
        });
        Dashboard.charts = {};

        const tasks = Dashboard.tasks;
        if (tasks.length === 0) return;

        // Category Chart
        const categoryCtx = document.getElementById('categoryChart');
        if (categoryCtx) {
            const categories = {};
            tasks.forEach(t => {
                categories[t.category] = (categories[t.category] || 0) + 1;
            });

            Dashboard.charts.category = new Chart(categoryCtx, {
                type: 'doughnut',
                data: {
                    labels: Object.keys(categories),
                    datasets: [{
                        data: Object.values(categories),
                        backgroundColor: ['#2563EB', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#64748B'],
                        borderWidth: 0
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { position: 'bottom' } }
                }
            });
        }

        // Priority Chart
        const priorityCtx = document.getElementById('priorityChart');
        if (priorityCtx) {
            const priorities = { Low: 0, Medium: 0, High: 0, Urgent: 0 };
            tasks.forEach(t => { priorities[t.priority]++; });

            Dashboard.charts.priority = new Chart(priorityCtx, {
                type: 'bar',
                data: {
                    labels: Object.keys(priorities),
                    datasets: [{
                        label: 'Tasks by Priority',
                        data: Object.values(priorities),
                        backgroundColor: ['#10B981', '#F59E0B', '#F97316', '#EF4444'],
                        borderRadius: 4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
                }
            });
        }

        // Progress Chart
        const progressCtx = document.getElementById('progressChart');
        if (progressCtx) {
            const labels = [];
            const completedData = [];
            const createdData = [];

            for (let i = 6; i >= 0; i--) {
                const date = new Date();
                date.setDate(date.getDate() - i);
                const dateStr = date.toISOString().split('T')[0];
                labels.push(date.toLocaleDateString(undefined, { weekday: 'short' }));

                const completed = tasks.filter(t => t.completedDate && t.completedDate.startsWith(dateStr)).length;
                const created = tasks.filter(t => t.createdDate && t.createdDate.startsWith(dateStr)).length;
                
                completedData.push(completed);
                createdData.push(created);
            }

            Dashboard.charts.progress = new Chart(progressCtx, {
                type: 'line',
                data: {
                    labels: labels,
                    datasets: [
                        {
                            label: 'Completed',
                            data: completedData,
                            borderColor: '#10B981',
                            backgroundColor: 'rgba(16, 185, 129, 0.1)',
                            fill: true,
                            tension: 0.4
                        },
                        {
                            label: 'Created',
                            data: createdData,
                            borderColor: '#2563EB',
                            backgroundColor: 'rgba(37, 99, 235, 0.1)',
                            fill: true,
                            tension: 0.4
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { position: 'top' } },
                    scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
                }
            });
        }
    },

    renderSettingsPage: () => {
        const contentBody = document.querySelector('.content-body');
        contentBody.innerHTML = `
            <div class="content-header">
                <div>
                    <h1>Settings</h1>
                    <p class="text-muted">Manage your preferences and data.</p>
                </div>
            </div>
            <div class="task-container" style="padding: 2rem; max-width: 800px;">
                <div class="form-group">
                    <label>Appearance</label>
                    <p class="text-muted" style="font-size: 0.875rem; margin-bottom: 1rem;">Choose how TaskFlow looks for you.</p>
                    <button class="btn btn-secondary" id="themeToggleBtn">
                        <i class="ri-moon-line"></i> Toggle Dark Mode
                    </button>
                </div>
                <hr style="border: 0; border-top: 1px solid var(--border-color); margin: 2rem 0;">
                <div class="form-group">
                    <label>Data Management</label>
                    <p class="text-muted" style="font-size: 0.875rem; margin-bottom: 1rem;">Export or import your tasks as a JSON file.</p>
                    <div class="flex" style="gap: 1rem;">
                        <button class="btn btn-secondary" id="exportBtn"><i class="ri-download-line"></i> Export JSON</button>
                        <button class="btn btn-secondary" id="importBtn"><i class="ri-upload-line"></i> Import JSON</button>
                        <input type="file" id="fileInput" style="display: none;" accept=".json">
                    </div>
                </div>
                <hr style="border: 0; border-top: 1px solid var(--border-color); margin: 2rem 0;">
                <div class="form-group">
                    <label style="color: var(--danger);">Danger Zone</label>
                    <p class="text-muted" style="font-size: 0.875rem; margin-bottom: 1rem;">Permanently delete all your tasks. This cannot be undone.</p>
                    <button class="btn btn-secondary" id="resetBtn" style="color: var(--danger); border-color: var(--danger);">
                        <i class="ri-delete-bin-line"></i> Reset All Data
                    </button>
                </div>
            </div>
        `;

        // Attach event listeners
        const themeToggleBtn = document.getElementById('themeToggleBtn');
        if (themeToggleBtn) {
            themeToggleBtn.removeEventListener('click', Theme.toggle);
            themeToggleBtn.addEventListener('click', Theme.toggle);
        }

        const exportBtn = document.getElementById('exportBtn');
        if (exportBtn) {
            exportBtn.removeEventListener('click', Dashboard.exportTasks);
            exportBtn.addEventListener('click', Dashboard.exportTasks);
        }

        const importBtn = document.getElementById('importBtn');
        if (importBtn) {
            importBtn.removeEventListener('click', Dashboard.triggerImport);
            importBtn.addEventListener('click', Dashboard.triggerImport);
        }

        const fileInput = document.getElementById('fileInput');
        if (fileInput) {
            fileInput.removeEventListener('change', Dashboard.importTasks);
            fileInput.addEventListener('change', Dashboard.importTasks);
        }

        const resetBtn = document.getElementById('resetBtn');
        if (resetBtn) {
            resetBtn.removeEventListener('click', Dashboard.resetAllData);
            resetBtn.addEventListener('click', Dashboard.resetAllData);
        }
    },

    exportTasks: () => {
        const data = JSON.stringify(Dashboard.tasks, null, 2);
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `taskflow-export-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
        Utils.showToast('Tasks exported successfully');
    },

    triggerImport: () => {
        const fileInput = document.getElementById('fileInput');
        if (fileInput) fileInput.click();
    },

    importTasks: (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const tasks = JSON.parse(event.target.result);
                if (Array.isArray(tasks)) {
                    Dashboard.tasks = tasks;
                    Storage.saveTasks(tasks);
                    Utils.showToast('Tasks imported successfully');
                    Dashboard.renderTaskList();
                    Dashboard.updateStats();
                } else {
                    Utils.showToast('Invalid JSON format', 'error');
                }
            } catch (err) {
                Utils.showToast('Error parsing JSON file', 'error');
            }
        };
        reader.readAsText(file);
    },

    resetAllData: () => {
        if (confirm('Are you sure you want to delete ALL tasks? This action is permanent.')) {
            Dashboard.tasks = [];
            Storage.saveTasks([]);
            Utils.showToast('All data has been reset');
            Dashboard.renderTaskList();
            Dashboard.updateStats();
        }
    }
};

// Expose functions to window for onclick handlers
window.toggleTask = (id) => Dashboard.toggleTaskStatus(id);
window.editTask = (id) => {
    const task = Dashboard.tasks.find(t => t.id === id);
    if (task) Dashboard.openModal(task);
};
window.deleteTask = (id) => Dashboard.deleteTask(id);
window.duplicateTask = (id) => Dashboard.duplicateTask(id);

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', Dashboard.init);

export default Dashboard;
