const API_BASE = ''; // Relative path since it's served from the same origin

// State
let token = localStorage.getItem('jwt_token');
let currentUser = localStorage.getItem('username');

// DOM Elements
const loginScreen = document.getElementById('login-screen');
const dashboardScreen = document.getElementById('dashboard-screen');
const loginForm = document.getElementById('login-form');
const loginError = document.getElementById('login-error');
const logoutBtn = document.getElementById('logout-btn');
const themeToggle = document.getElementById('theme-toggle');
const themeIcon = document.getElementById('theme-icon');
const adminsTableBody = document.querySelector('#admins-table tbody');
const totalAdminsCount = document.getElementById('total-admins');
const modalOverlay = document.getElementById('admin-modal');
const adminForm = document.getElementById('admin-form');
const addAdminBtn = document.getElementById('add-admin-btn');
const closeModalBtn = document.getElementById('close-modal');
const cancelModalBtn = document.getElementById('cancel-modal');
const modalTitle = document.getElementById('modal-title');

// --- Initialization ---
function init() {
     checkAuth();
     initTheme();
     setupEventListeners();
}

// --- Theme Management ---
function initTheme() {
     const savedTheme = localStorage.getItem('theme') || 'light';
     document.documentElement.setAttribute('data-theme', savedTheme);
     updateThemeIcon(savedTheme);
}

function toggleTheme() {
     const currentTheme = document.documentElement.getAttribute('data-theme');
     const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
     document.documentElement.setAttribute('data-theme', newTheme);
     localStorage.setItem('theme', newTheme);
     updateThemeIcon(newTheme);
}

function updateThemeIcon(theme) {
     if (theme === 'dark') {
          themeIcon.classList.replace('ri-moon-line', 'ri-sun-line');
     } else {
          themeIcon.classList.replace('ri-sun-line', 'ri-moon-line');
     }
}

// --- Auth Management ---
function checkAuth() {
     if (token) {
          showDashboard();
     } else {
          showLogin();
     }
}

function showLogin() {
     loginScreen.classList.remove('hidden');
     dashboardScreen.classList.add('hidden');
}

function showDashboard() {
     loginScreen.classList.add('hidden');
     dashboardScreen.classList.remove('hidden');
     document.getElementById('current-user').textContent = currentUser || 'Admin';
     fetchAdmins();
}

async function handleLogin(e) {
     e.preventDefault();
     const username = document.getElementById('username').value;
     const password = document.getElementById('password').value;

     try {
          const response = await fetch(`${API_BASE}/auth/login`, {
               method: 'POST',
               headers: { 'Content-Type': 'application/json' },
               body: JSON.stringify({ username, password })
          });

          if (response.ok) {
               const data = await response.json();
               token = data.token;
               currentUser = username;
               localStorage.setItem('jwt_token', token);
               localStorage.setItem('username', username);
               loginError.style.display = 'none';
               showDashboard();
          } else {
               loginError.textContent = 'Invalid credentials';
               loginError.style.display = 'block';
          }
     } catch (error) {
          console.error('Login error:', error);
          loginError.textContent = 'Network error occurred';
          loginError.style.display = 'block';
     }
}

function handleLogout() {
     token = null;
     currentUser = null;
     localStorage.removeItem('jwt_token');
     localStorage.removeItem('username');
     showLogin();
}

// --- Data Management ---
async function fetchAdmins() {
     try {
          const response = await fetch(`${API_BASE}/admin`, {
               headers: { 'Authorization': `Bearer ${token}` }
          });

          if (response.status === 401 || response.status === 403) {
               handleLogout(); // Token expired
               return;
          }

          const admins = await response.json();
          renderAdmins(admins);
          totalAdminsCount.textContent = admins.length;
     } catch (error) {
          console.error('Error fetching admins:', error);
     }
}

function renderAdmins(admins) {
     adminsTableBody.innerHTML = '';
     admins.forEach(admin => {
          const tr = document.createElement('tr');
          tr.innerHTML = `
            <td>#${admin.id}</td>
            <td>
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                    <div style="width: 30px; height: 30px; border-radius: 50%; background: var(--bg-body); display: flex; align-items: center; justify-content: center; font-size: 0.8rem; font-weight: 600;">
                        ${admin.username.charAt(0).toUpperCase()}
                    </div>
                    ${admin.username}
                </div>
            </td>
            <td>${new Date(admin.createdAt).toLocaleDateString()}</td>
            <td>
                <button class="btn btn-icon" onclick="openEditModal(${admin.id}, '${admin.username}')" title="Edit">
                    <i class="ri-pencil-line" style="color: var(--primary-color);"></i>
                </button>
                <button class="btn btn-icon" onclick="deleteAdmin(${admin.id})" title="Delete">
                    <i class="ri-delete-bin-line" style="color: var(--danger-color);"></i>
                </button>
            </td>
        `;
          adminsTableBody.appendChild(tr);
     });
}

// --- Modal & Form Handling ---
function openModal(isEdit = false) {
     modalOverlay.classList.add('open');
     modalTitle.textContent = isEdit ? 'Edit Admin' : 'Add New Admin';
     if (!isEdit) {
          document.getElementById('admin-id').value = '';
          document.getElementById('admin-username').value = '';
          document.getElementById('admin-password').value = '';
     }
}

function closeModal() {
     modalOverlay.classList.remove('open');
}

window.openEditModal = function (id, username) {
     document.getElementById('admin-id').value = id;
     document.getElementById('admin-username').value = username;
     document.getElementById('admin-password').value = ''; // Don't show old password
     openModal(true);
}

async function handleFormSubmit(e) {
     e.preventDefault();
     const id = document.getElementById('admin-id').value;
     const username = document.getElementById('admin-username').value;
     const password = document.getElementById('admin-password').value;

     const payload = { username, password };
     const method = id ? 'PUT' : 'POST';
     const url = id ? `${API_BASE}/admin/${id}` : `${API_BASE}/admin`;

     try {
          const response = await fetch(url, {
               method: method,
               headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
               },
               body: JSON.stringify(payload)
          });

          if (response.ok) {
               closeModal();
               fetchAdmins();
          } else {
               alert('Failed to save admin');
          }
     } catch (error) {
          console.error('Error saving admin:', error);
     }
}

window.deleteAdmin = async function (id) {
     if (!confirm('Are you sure you want to delete this admin?')) return;

     try {
          const response = await fetch(`${API_BASE}/admin/${id}`, {
               method: 'DELETE',
               headers: { 'Authorization': `Bearer ${token}` }
          });

          if (response.ok) {
               fetchAdmins();
          } else {
               alert('Failed to delete admin');
          }
     } catch (error) {
          console.error('Error deleting admin:', error);
     }
}

// --- Event Listeners ---
function setupEventListeners() {
     loginForm.addEventListener('submit', handleLogin);
     logoutBtn.addEventListener('click', handleLogout);
     themeToggle.addEventListener('click', toggleTheme);
     addAdminBtn.addEventListener('click', () => openModal(false));
     closeModalBtn.addEventListener('click', closeModal);
     cancelModalBtn.addEventListener('click', closeModal);
     adminForm.addEventListener('submit', handleFormSubmit);

     // Close modal on outside click
     modalOverlay.addEventListener('click', (e) => {
          if (e.target === modalOverlay) closeModal();
     });
}

// Start
init();
