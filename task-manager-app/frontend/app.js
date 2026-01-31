// API Configuration
const API_BASE_URL = 'http://localhost:3000/api';

// State Management
let currentUser = null;
let authToken = null;
let tasks = [];
let isAuthMode = 'login'; // 'login' or 'register'

// DOM Elements
const elements = {
    // Auth
    authSection: document.getElementById('authSection'),
    userSection: document.getElementById('userSection'),
    loginBtn: document.getElementById('loginBtn'),
    registerBtn: document.getElementById('registerBtn'),
    logoutBtn: document.getElementById('logoutBtn'),
    username: document.getElementById('username'),
    authModal: document.getElementById('authModal'),
    authModalTitle: document.getElementById('authModalTitle'),
    authForm: document.getElementById('authForm'),
    authEmail: document.getElementById('authEmail'),
    authPassword: document.getElementById('authPassword'),
    authUsername: document.getElementById('authUsername'),
    usernameGroup: document.getElementById('usernameGroup'),
    authSubmitBtnText: document.getElementById('authSubmitBtnText'),
    authSwitchText: document.getElementById('authSwitchText'),
    authSwitchLink: document.getElementById('authSwitchLink'),
    closeAuthModal: document.getElementById('closeAuthModal'),
    cancelAuthBtn: document.getElementById('cancelAuthBtn'),
    
    // Tasks
    taskList: document.getElementById('taskList'),
    emptyState: document.getElementById('emptyState'),
    addTaskBtn: document.getElementById('addTaskBtn'),
    statusFilter: document.getElementById('statusFilter'),
    
    // Stats
    totalTasks: document.getElementById('totalTasks'),
    pendingTasks: document.getElementById('pendingTasks'),
    inProgressTasks: document.getElementById('inProgressTasks'),
    completedTasks: document.getElementById('completedTasks'),
    
    // Modal
    taskModal: document.getElementById('taskModal'),
    modalTitle: document.getElementById('modalTitle'),
    taskForm: document.getElementById('taskForm'),
    taskId: document.getElementById('taskId'),
    taskTitle: document.getElementById('taskTitle'),
    taskDescription: document.getElementById('taskDescription'),
    taskStatus: document.getElementById('taskStatus'),
    submitBtnText: document.getElementById('submitBtnText'),
    closeModal: document.getElementById('closeModal'),
    cancelBtn: document.getElementById('cancelBtn'),
    
    // UI
    loadingOverlay: document.getElementById('loadingOverlay'),
    toast: document.getElementById('toast')
};

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    initializeAuth();
    initializeEventListeners();
    loadTasks();
    loadStats();
});

// Authentication Functions
function initializeAuth() {
    const token = localStorage.getItem('authToken');
    const user = localStorage.getItem('currentUser');
    
    if (token && user) {
        authToken = token;
        currentUser = JSON.parse(user);
        updateAuthUI();
    }
}

function updateAuthUI() {
    if (currentUser) {
        elements.authSection.style.display = 'none';
        elements.userSection.style.display = 'flex';
        elements.username.textContent = currentUser.username;
    } else {
        elements.authSection.style.display = 'flex';
        elements.userSection.style.display = 'none';
    }
}

function openAuthModal(mode) {
    isAuthMode = mode;
    
    if (mode === 'login') {
        elements.authModalTitle.textContent = 'Login';
        elements.usernameGroup.style.display = 'none';
        elements.authUsername.required = false;
        elements.authSubmitBtnText.textContent = 'Login';
        elements.authSwitchText.innerHTML = "Don't have an account? <a href='#' id='authSwitchLink'>Register</a>";
    } else {
        elements.authModalTitle.textContent = 'Register';
        elements.usernameGroup.style.display = 'block';
        elements.authUsername.required = true;
        elements.authSubmitBtnText.textContent = 'Register';
        elements.authSwitchText.innerHTML = "Already have an account? <a href='#' id='authSwitchLink'>Login</a>";
    }
    
    // Reattach event listener
    document.getElementById('authSwitchLink').addEventListener('click', (e) => {
        e.preventDefault();
        openAuthModal(isAuthMode === 'login' ? 'register' : 'login');
    });
    
    elements.authModal.classList.add('active');
}

function closeAuthModal() {
    elements.authModal.classList.remove('active');
    elements.authForm.reset();
}

async function handleAuth(e) {
    e.preventDefault();
    
    const email = elements.authEmail.value.trim();
    const password = elements.authPassword.value;
    const username = elements.authUsername.value.trim();
    
    try {
        showLoading();
        
        const endpoint = isAuthMode === 'login' ? '/auth/login' : '/auth/register';
        const body = isAuthMode === 'login' 
            ? { email, password }
            : { username, email, password };
        
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(body)
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Authentication failed');
        }
        
        authToken = data.data.token;
        currentUser = data.data.user;
        
        localStorage.setItem('authToken', authToken);
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        
        updateAuthUI();
        closeAuthModal();
        showToast(data.message, 'success');
        
        // Reload tasks with user context
        loadTasks();
        loadStats();
        
    } catch (error) {
        showToast(error.message, 'error');
    } finally {
        hideLoading();
    }
}

function logout() {
    authToken = null;
    currentUser = null;
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    updateAuthUI();
    showToast('Logged out successfully', 'success');
    
    // Reload tasks without user context
    loadTasks();
    loadStats();
}

// Event Listeners
function initializeEventListeners() {
    // Auth events
    elements.loginBtn.addEventListener('click', () => openAuthModal('login'));
    elements.registerBtn.addEventListener('click', () => openAuthModal('register'));
    elements.logoutBtn.addEventListener('click', logout);
    elements.authForm.addEventListener('submit', handleAuth);
    elements.closeAuthModal.addEventListener('click', closeAuthModal);
    elements.cancelAuthBtn.addEventListener('click', closeAuthModal);
    
    // Task events
    elements.addTaskBtn.addEventListener('click', () => openTaskModal());
    elements.closeModal.addEventListener('click', closeTaskModal);
    elements.cancelBtn.addEventListener('click', closeTaskModal);
    elements.taskForm.addEventListener('submit', handleTaskSubmit);
    elements.statusFilter.addEventListener('change', loadTasks);
    
    // Close modals on outside click
    elements.taskModal.addEventListener('click', (e) => {
        if (e.target === elements.taskModal) closeTaskModal();
    });
    elements.authModal.addEventListener('click', (e) => {
        if (e.target === elements.authModal) closeAuthModal();
    });
}

// API Functions
async function apiRequest(endpoint, options = {}) {
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };
    
    if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
    }
    
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers
    });
    
    const data = await response.json();
    
    if (!response.ok) {
        throw new Error(data.message || 'Request failed');
    }
    
    return data;
}

// Task Functions
async function loadTasks() {
    try {
        showLoading();
        
        const status = elements.statusFilter.value;
        const endpoint = status ? `/tasks?status=${status}` : '/tasks';
        
        const data = await apiRequest(endpoint);
        tasks = data.data;
        
        renderTasks();
        
    } catch (error) {
        showToast('Error loading tasks: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

async function loadStats() {
    try {
        const data = await apiRequest('/tasks/stats');
        
        elements.totalTasks.textContent = data.data.total || '0';
        elements.pendingTasks.textContent = data.data.pending || '0';
        elements.inProgressTasks.textContent = data.data.in_progress || '0';
        elements.completedTasks.textContent = data.data.completed || '0';
        
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

function renderTasks() {
    if (tasks.length === 0) {
        elements.taskList.style.display = 'none';
        elements.emptyState.style.display = 'block';
        return;
    }
    
    elements.taskList.style.display = 'grid';
    elements.emptyState.style.display = 'none';
    
    elements.taskList.innerHTML = tasks.map(task => `
        <div class="task-card">
            <div class="task-header">
                <div style="flex: 1;">
                    <h3 class="task-title">${escapeHtml(task.title)}</h3>
                    <span class="task-status status-${task.status}">${formatStatus(task.status)}</span>
                </div>
            </div>
            ${task.description ? `<p class="task-description">${escapeHtml(task.description)}</p>` : ''}
            <div class="task-footer">
                <div class="task-meta">
                    <span>Created: ${formatDate(task.created_at)}</span>
                    ${task.updated_at !== task.created_at ? `<span>Updated: ${formatDate(task.updated_at)}</span>` : ''}
                </div>
                <div class="task-actions">
                    <button class="task-action-btn edit" data-task-id="${task.id}" title="Edit task">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"></path>
                            <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                    </button>
                    <button class="task-action-btn delete" data-task-id="${task.id}" title="Delete task">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"></path>
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
    
    // Add event listeners to all edit and delete buttons
    attachTaskActionListeners();
}

function attachTaskActionListeners() {
    // Edit buttons
    document.querySelectorAll('.task-action-btn.edit').forEach(button => {
        button.addEventListener('click', function(e) {
            e.stopPropagation();
            const taskId = parseInt(this.getAttribute('data-task-id'));
            console.log('Edit button clicked, Task ID:', taskId);
            editTask(taskId);
        });
    });
    
    // Delete buttons
    document.querySelectorAll('.task-action-btn.delete').forEach(button => {
        button.addEventListener('click', function(e) {
            e.stopPropagation();
            const taskId = parseInt(this.getAttribute('data-task-id'));
            console.log('Delete button clicked, Task ID:', taskId);
            deleteTask(taskId);
        });
    });
}

function openTaskModal(task = null) {
    if (task && task.id !== undefined) {
        // Edit mode
        elements.modalTitle.textContent = 'Edit Task';
        elements.submitBtnText.textContent = 'Update Task';
        elements.taskId.value = task.id;
        elements.taskTitle.value = task.title;
        elements.taskDescription.value = task.description || '';
        elements.taskStatus.value = task.status;
    } else {
        // Create mode
        elements.modalTitle.textContent = 'Add New Task';
        elements.submitBtnText.textContent = 'Create Task';
        elements.taskForm.reset();
        elements.taskId.value = '';
    }

    elements.taskModal.classList.add('active');
}


function closeTaskModal() {
    elements.taskModal.classList.remove('active');
    elements.taskForm.reset();
}

async function handleTaskSubmit(e) {
    e.preventDefault();
    
    // Get form values
    const title = elements.taskTitle.value.trim();
    const description = elements.taskDescription.value.trim();
    const status = elements.taskStatus.value;
    const taskId = elements.taskId.value;
    
    // Validate title
    if (!title) {
        showToast('Title is required', 'error');
        return;
    }
    
    // Prepare task data
    const taskData = {
        title: title,
        description: description,
        status: status
    };
    
    try {
        showLoading();
        
        if (taskId && taskId !== '') {
            // Update existing task
            await apiRequest(`/tasks/${taskId}`, {
                method: 'PUT',
                body: JSON.stringify(taskData)
            });
            showToast('Task updated successfully', 'success');
        } else {
            // Create new task
            await apiRequest('/tasks', {
                method: 'POST',
                body: JSON.stringify(taskData)
            });
            showToast('Task created successfully', 'success');
        }
        
        closeTaskModal();
        await loadTasks();
        await loadStats();
        
    } catch (error) {
        console.error('Error saving task:', error);
        showToast('Error saving task: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

async function editTask(id) {
    console.log('Edit task called with ID:', id);
    console.log('Available tasks:', tasks);
    
    const task = tasks.find(t => t.id === id);
    
    if (task) {
        console.log('Found task:', task);
        openTaskModal(task);
    } else {
        console.error('Task not found with ID:', id);
        showToast('Task not found', 'error');
    }
}

async function deleteTask(id) {
    if (!confirm('Are you sure you want to delete this task?')) {
        return;
    }
    
    try {
        showLoading();
        
        await apiRequest(`/tasks/${id}`, {
            method: 'DELETE'
        });
        
        showToast('Task deleted successfully', 'success');
        await loadTasks();
        await loadStats();
        
    } catch (error) {
        showToast('Error deleting task: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

// Utility Functions
function showLoading() {
    elements.loadingOverlay.style.display = 'flex';
}

function hideLoading() {
    elements.loadingOverlay.style.display = 'none';
}

function showToast(message, type = 'success') {
    elements.toast.textContent = message;
    elements.toast.className = `toast ${type} show`;
    
    setTimeout(() => {
        elements.toast.classList.remove('show');
    }, 3000);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
        return 'Today';
    } else if (diffDays === 1) {
        return 'Yesterday';
    } else if (diffDays < 7) {
        return `${diffDays} days ago`;
    } else {
        return date.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric', 
            year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined 
        });
    }
}

function formatStatus(status) {
    return status.split('-').map(word => 
        word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
}

function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}
