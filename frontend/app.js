const API_URL = ''; // Same origin
let token = localStorage.getItem('token');
let isLoginMode = true;
let currentFilter = 'all';

// DOM Elements
const authView = document.getElementById('auth-view');
const dashView = document.getElementById('dashboard-view');
const authForm = document.getElementById('auth-form');
const toggleAuthBtn = document.getElementById('toggle-auth');
const authTitle = document.getElementById('auth-title');
const authSubmitBtn = document.getElementById('auth-submit');
const authError = document.getElementById('auth-error');

const logoutBtn = document.getElementById('logout-btn');
const taskForm = document.getElementById('task-form');
const taskList = document.getElementById('task-list');
const taskError = document.getElementById('task-error');
const filterBtns = document.querySelectorAll('.filter-btn');

// Initialization
function init() {
    if (token) {
        showDashboard();
    } else {
        showAuth();
    }
}

// UI State Management
function showAuth() {
    authView.classList.remove('hidden');
    dashView.classList.add('hidden');
}

function showDashboard() {
    authView.classList.add('hidden');
    dashView.classList.remove('hidden');
    fetchTasks();
}

function showError(el, message) {
    el.textContent = message;
    el.classList.remove('hidden');
    setTimeout(() => el.classList.add('hidden'), 5000);
}

// Event Listeners
toggleAuthBtn.addEventListener('click', () => {
    isLoginMode = !isLoginMode;
    authTitle.textContent = isLoginMode ? 'Login' : 'Register';
    authSubmitBtn.textContent = isLoginMode ? 'Sign In' : 'Sign Up';
    toggleAuthBtn.textContent = isLoginMode ? 'Need an account? Register' : 'Already have an account? Login';
});

logoutBtn.addEventListener('click', () => {
    token = null;
    localStorage.removeItem('token');
    showAuth();
});

filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        filterBtns.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        currentFilter = e.target.dataset.filter;
        fetchTasks();
    });
});

// Auth API Calls
authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    try {
        if (isLoginMode) {
            const formData = new URLSearchParams();
            formData.append('username', email);
            formData.append('password', password);
            
            const res = await fetch(`${API_URL}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: formData
            });
            
            if (!res.ok) throw new Error((await res.json()).detail || 'Login failed');
            
            const data = await res.json();
            token = data.access_token;
            localStorage.setItem('token', token);
            showDashboard();
        } else {
            const res = await fetch(`${API_URL}/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            
            if (!res.ok) throw new Error((await res.json()).detail || 'Registration failed');
            
            // Auto login after register
            isLoginMode = true;
            authForm.dispatchEvent(new Event('submit'));
        }
    } catch (err) {
        showError(authError, err.message);
    }
});

// Tasks API Calls
taskForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('task-title').value;
    const desc = document.getElementById('task-desc').value;
    
    try {
        const res = await fetch(`${API_URL}/tasks`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ title, description: desc })
        });
        
        if (!res.ok) {
            if (res.status === 401) return logout();
            throw new Error('Failed to create task');
        }
        
        taskForm.reset();
        fetchTasks();
    } catch (err) {
        showError(taskError, err.message);
    }
});

async function fetchTasks() {
    try {
        let url = `${API_URL}/tasks`;
        if (currentFilter === 'completed') url += '?completed=true';
        if (currentFilter === 'active') url += '?completed=false';
        
        const res = await fetch(url, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (!res.ok) {
            if (res.status === 401) {
                token = null;
                localStorage.removeItem('token');
                showAuth();
                return;
            }
            throw new Error('Failed to fetch tasks');
        }
        
        const tasks = await res.json();
        renderTasks(tasks);
    } catch (err) {
        console.error(err);
    }
}

async function toggleTaskStatus(id, currentStatus) {
    try {
        const res = await fetch(`${API_URL}/tasks/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ completed: !currentStatus })
        });
        if (res.ok) fetchTasks();
    } catch (err) {
        console.error(err);
    }
}

async function deleteTask(id) {
    if (!confirm('Are you sure you want to delete this task?')) return;
    try {
        const res = await fetch(`${API_URL}/tasks/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) fetchTasks();
    } catch (err) {
        console.error(err);
    }
}

// Render Logic
function renderTasks(tasks) {
    taskList.innerHTML = '';
    
    if (tasks.length === 0) {
        taskList.innerHTML = '<p style="text-align: center; color: var(--text-muted);">No tasks found.</p>';
        return;
    }
    
    tasks.forEach(task => {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        
        li.innerHTML = `
            <div class="task-content">
                <div class="task-title">${escapeHTML(task.title)}</div>
                ${task.description ? `<div class="task-desc">${escapeHTML(task.description)}</div>` : ''}
            </div>
            <div class="task-actions">
                <button class="btn-complete" onclick="toggleTaskStatus(${task.id}, ${task.completed})">
                    ${task.completed ? 'Undo' : 'Complete'}
                </button>
                <button class="btn-delete" onclick="deleteTask(${task.id})">Delete</button>
            </div>
        `;
        taskList.appendChild(li);
    });
}

function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag])
    );
}

// Start
init();
