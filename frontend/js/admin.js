// ===== Admin Panel - Protected Dashboard =====

// Configuration
const API_BASE_URL = 'http://localhost:3000/api';

// ===== SECURITY SETTINGS =====
// Default Admin Credentials (CHANGE IN PRODUCTION!)
const ADMIN_CREDENTIALS = {
  username: 'admin',
  password: 'kdasset@2025' // IMPORTANT: Change this in production!
};

// Maximum login attempts before lockout
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_DURATION = 15 * 60 * 1000; // 15 minutes in milliseconds

// State
let appointments = [];
let currentSection = 'dashboard';
let isAuthenticated = false;
let loginAttempts = 0;
let isLockedOut = false;

// DOM Elements
const loginScreen = document.getElementById('loginScreen');
const adminDashboard = document.getElementById('adminDashboard');
const loginForm = document.getElementById('loginForm');
const loginError = document.getElementById('loginError');
const sidebar = document.getElementById('sidebar');
const sidebarOverlay = document.getElementById('sidebarOverlay');
const menuToggle = document.getElementById('menuToggle');
const globalSearch = document.getElementById('globalSearch');

// ===== Initialization =====
document.addEventListener('DOMContentLoaded', () => {
  checkAuthentication();
  setupEventListeners();
});

// Check if user is already authenticated
function checkAuthentication() {
  const savedAuth = sessionStorage.getItem('adminAuth');
  const rememberAuth = localStorage.getItem('adminAuth');
  
  if (savedAuth === 'true' || rememberAuth === 'true') {
    isAuthenticated = true;
    showDashboard();
  } else {
    showLogin();
  }
}

// Setup Event Listeners
function setupEventListeners() {
  // Login form
  if (loginForm) {
    loginForm.addEventListener('submit', handleLogin);
  }

  // Menu toggle (mobile)
  if (menuToggle) {
    menuToggle.addEventListener('click', toggleSidebar);
  }

  // Sidebar overlay click
  if (sidebarOverlay) {
    sidebarOverlay.addEventListener('click', closeSidebar);
  }

  // Sidebar navigation
  document.querySelectorAll('.nav-item[data-section]').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const section = item.dataset.section;
      showSection(section);
      
      document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
      item.classList.add('active');
      
      closeSidebar();
    });
  });

  // Global search
  if (globalSearch) {
    globalSearch.addEventListener('input', debounce(handleSearch, 300));
  }

  // Change password form
  const changePasswordForm = document.getElementById('changePasswordForm');
  if (changePasswordForm) {
    changePasswordForm.addEventListener('submit', handlePasswordChange);
  }

  // Close modals on outside click
  document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('active');
      }
    });
  });
}

// ===== Authentication =====
function handleLogin(e) {
  e.preventDefault();
  
  // ===== SECURITY: Check for lockout =====
  if (isLockedOut) {
    loginError.textContent = '⚠️ Too many failed attempts. Please try again later.';
    loginError.style.display = 'block';
    return;
  }
  
  const username = document.getElementById('adminUsername').value.trim();
  const password = document.getElementById('adminPassword').value;
  const remember = document.getElementById('rememberMe').checked;
  
  // ===== SECURITY: Input validation =====
  if (!username || !password) {
    loginError.textContent = '⚠️ Please enter both username and password.';
    loginError.style.display = 'block';
    return;
  }
  
  // Get stored password or use default
  const storedPassword = localStorage.getItem('adminPassword') || ADMIN_CREDENTIALS.password;
  
  if (username === ADMIN_CREDENTIALS.username && password === storedPassword) {
    // ===== LOGIN SUCCESS =====
    isAuthenticated = true;
    loginAttempts = 0; // Reset login attempts
    
    if (remember) {
      localStorage.setItem('adminAuth', 'true');
    } else {
      sessionStorage.setItem('adminAuth', 'true');
    }
    
    showDashboard();
    loginError.style.display = 'none';
  } else {
    // ===== LOGIN FAILURE =====
    loginAttempts++;
    
    if (loginAttempts >= MAX_LOGIN_ATTEMPTS) {
      isLockedOut = true;
      loginError.textContent = `❌ Account locked after ${MAX_LOGIN_ATTEMPTS} failed attempts. Try again in 15 minutes.`;
      
      // Auto-unlock after lockout duration
      setTimeout(() => {
        isLockedOut = false;
        loginAttempts = 0;
      }, LOCKOUT_DURATION);
    } else {
      const attemptsLeft = MAX_LOGIN_ATTEMPTS - loginAttempts;
      loginError.textContent = `❌ Invalid credentials. ${attemptsLeft} attempts remaining.`;
    }
    
    loginError.style.display = 'block';
  }
}

function logout() {
  isAuthenticated = false;
  sessionStorage.removeItem('adminAuth');
  localStorage.removeItem('adminAuth');
  showLogin();
  showToast('Logged out successfully', 'success');
}

function showLogin() {
  loginScreen.style.display = 'flex';
  adminDashboard.style.display = 'none';
  document.getElementById('adminUsername').value = '';
  document.getElementById('adminPassword').value = '';
}

function showDashboard() {
  loginScreen.style.display = 'none';
  adminDashboard.style.display = 'flex';
  loadDashboardData();
}

function togglePasswordVisibility() {
  const passwordInput = document.getElementById('adminPassword');
  const icon = document.getElementById('passwordIcon');
  
  if (passwordInput.type === 'password') {
    passwordInput.type = 'text';
    icon.classList.remove('fa-eye');
    icon.classList.add('fa-eye-slash');
  } else {
    passwordInput.type = 'password';
    icon.classList.remove('fa-eye-slash');
    icon.classList.add('fa-eye');
  }
}

function handlePasswordChange(e) {
  e.preventDefault();
  
  const currentPassword = document.getElementById('currentPassword').value;
  const newPassword = document.getElementById('newPassword').value;
  const confirmPassword = document.getElementById('confirmPassword').value;
  
  const storedPassword = localStorage.getItem('adminPassword') || ADMIN_CREDENTIALS.password;
  
  if (currentPassword !== storedPassword) {
    showToast('Current password is incorrect', 'error');
    return;
  }
  
  if (newPassword.length < 6) {
    showToast('Password must be at least 6 characters', 'error');
    return;
  }
  
  if (newPassword !== confirmPassword) {
    showToast('Passwords do not match', 'error');
    return;
  }
  
  localStorage.setItem('adminPassword', newPassword);
  showToast('Password updated successfully', 'success');
  
  document.getElementById('currentPassword').value = '';
  document.getElementById('newPassword').value = '';
  document.getElementById('confirmPassword').value = '';
}

// ===== Sidebar =====
function toggleSidebar() {
  sidebar.classList.toggle('active');
  sidebarOverlay.classList.toggle('active');
}

function closeSidebar() {
  sidebar.classList.remove('active');
  sidebarOverlay.classList.remove('active');
}

// ===== Sections =====
function showSection(section) {
  currentSection = section;
  
  document.querySelectorAll('.content-section').forEach(s => {
    s.classList.remove('active');
  });
  
  const sectionElement = document.getElementById(`${section}Section`);
  if (sectionElement) {
    sectionElement.classList.add('active');
  }
  
  // Update sidebar active state
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.remove('active');
    if (item.dataset.section === section) {
      item.classList.add('active');
    }
  });
  
  // Load section data
  if (section === 'dashboard') {
    loadDashboardData();
  } else if (section === 'appointments') {
    loadAllAppointments();
  } else if (section === 'analytics') {
    loadAnalytics();
  }
}

// ===== Dashboard =====
async function loadDashboardData() {
  try {
    const [statsResponse, appointmentsResponse] = await Promise.all([
      fetch(`${API_BASE_URL}/admin/stats`),
      fetch(`${API_BASE_URL}/appointments`)
    ]);
    
    const statsData = await statsResponse.json();
    const appointmentsData = await appointmentsResponse.json();
    
    if (statsData.success) {
      updateStats(statsData.data);
    }
    
    if (appointmentsData.success) {
      appointments = appointmentsData.data;
      updateRecentAppointments(appointments.slice(0, 5));
    }
  } catch (error) {
    console.error('Error loading dashboard:', error);
    showToast('Failed to load dashboard data', 'error');
  }
}

function updateStats(stats) {
  document.getElementById('totalAppointments').textContent = stats.total || 0;
  document.getElementById('pendingAppointments').textContent = stats.pending || 0;
  document.getElementById('confirmedAppointments').textContent = stats.confirmed || 0;
  document.getElementById('completedAppointments').textContent = stats.completed || 0;
  document.getElementById('cancelledAppointments').textContent = stats.cancelled || 0;
  document.getElementById('todayAppointments').textContent = stats.todayAppointments || 0;
}

function updateRecentAppointments(recentAppointments) {
  const tableBody = document.getElementById('recentAppointmentsTable');
  const mobileCards = document.getElementById('recentMobileCards');
  
  if (recentAppointments.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="5" class="empty-state">
          <i class="fas fa-calendar-times"></i>
          <p>No appointments yet</p>
        </td>
      </tr>
    `;
    mobileCards.innerHTML = `
      <div class="empty-state">
        <i class="fas fa-calendar-times"></i>
        <p>No appointments yet</p>
      </div>
    `;
    return;
  }
  
  // Desktop table
  tableBody.innerHTML = recentAppointments.map(apt => `
    <tr>
      <td><strong>${apt.fullName}</strong></td>
      <td>${apt.propertyCode}</td>
      <td>${formatDate(apt.preferredDate)}</td>
      <td><span class="status-badge ${apt.status.toLowerCase()}">${apt.status}</span></td>
      <td>
        <div class="action-btns">
          <button class="action-btn view" onclick="viewAppointment('${apt._id}')" title="View">
            <i class="fas fa-eye"></i>
          </button>
          <button class="action-btn edit" onclick="openStatusModal('${apt._id}')" title="Edit">
            <i class="fas fa-edit"></i>
          </button>
        </div>
      </td>
    </tr>
  `).join('');
  
  // Mobile cards
  mobileCards.innerHTML = recentAppointments.map(apt => createMobileCard(apt, false)).join('');
}

// ===== Appointments =====
async function loadAllAppointments() {
  try {
    const response = await fetch(`${API_BASE_URL}/appointments`);
    const data = await response.json();
    
    if (data.success) {
      appointments = data.data;
      renderAppointmentsTable(appointments);
    }
  } catch (error) {
    console.error('Error loading appointments:', error);
    showToast('Failed to load appointments', 'error');
  }
}

function renderAppointmentsTable(appointmentsList) {
  const tableBody = document.getElementById('appointmentsTable');
  const mobileCards = document.getElementById('appointmentsMobileCards');
  
  if (appointmentsList.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="7" class="empty-state">
          <i class="fas fa-calendar-times"></i>
          <p>No appointments found</p>
        </td>
      </tr>
    `;
    mobileCards.innerHTML = `
      <div class="empty-state">
        <i class="fas fa-calendar-times"></i>
        <p>No appointments found</p>
      </div>
    `;
    return;
  }
  
  // Desktop table
  tableBody.innerHTML = appointmentsList.map(apt => `
    <tr>
      <td>#${apt._id}</td>
      <td><strong>${apt.fullName}</strong></td>
      <td>${apt.countryCode} ${apt.contactNumber}</td>
      <td>${apt.propertyCode}</td>
      <td>${formatDate(apt.preferredDate)} ${apt.preferredTime}</td>
      <td><span class="status-badge ${apt.status.toLowerCase()}">${apt.status}</span></td>
      <td>
        <div class="action-btns">
          <button class="action-btn view" onclick="viewAppointment('${apt._id}')" title="View">
            <i class="fas fa-eye"></i>
          </button>
          <button class="action-btn edit" onclick="openStatusModal('${apt._id}')" title="Edit">
            <i class="fas fa-edit"></i>
          </button>
          <button class="action-btn delete" onclick="openDeleteModal('${apt._id}')" title="Delete">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </td>
    </tr>
  `).join('');
  
  // Mobile cards
  mobileCards.innerHTML = appointmentsList.map(apt => createMobileCard(apt, true)).join('');
}

function createMobileCard(apt, showDelete = true) {
  return `
    <div class="mobile-card">
      <div class="mobile-card-header">
        <div>
          <div class="mobile-card-title">${apt.fullName}</div>
          <div class="mobile-card-id">#${apt._id}</div>
        </div>
        <span class="status-badge ${apt.status.toLowerCase()}">${apt.status}</span>
      </div>
      <div class="mobile-card-body">
        <div class="mobile-card-row">
          <span class="mobile-card-label">Property</span>
          <span class="mobile-card-value">${apt.propertyCode}</span>
        </div>
        <div class="mobile-card-row">
          <span class="mobile-card-label">Contact</span>
          <span class="mobile-card-value">${apt.countryCode} ${apt.contactNumber}</span>
        </div>
        <div class="mobile-card-row">
          <span class="mobile-card-label">Date</span>
          <span class="mobile-card-value">${formatDate(apt.preferredDate)} ${apt.preferredTime}</span>
        </div>
      </div>
      <div class="mobile-card-actions">
        <button class="action-btn view" onclick="viewAppointment('${apt._id}')">
          <i class="fas fa-eye"></i>
        </button>
        <button class="action-btn edit" onclick="openStatusModal('${apt._id}')">
          <i class="fas fa-edit"></i>
        </button>
        ${showDelete ? `<button class="action-btn delete" onclick="openDeleteModal('${apt._id}')">
          <i class="fas fa-trash"></i>
        </button>` : ''}
      </div>
    </div>
  `;
}

// ===== View Appointment =====
function viewAppointment(id) {
  const appointment = appointments.find(a => a._id === id);
  if (!appointment) return;
  
  const detailsHtml = `
    <div class="detail-grid">
      <div class="detail-item">
        <label>Full Name</label>
        <span>${appointment.fullName}</span>
      </div>
      <div class="detail-item">
        <label>Property Code</label>
        <span>${appointment.propertyCode}</span>
      </div>
      <div class="detail-item">
        <label>Contact Number</label>
        <span>${appointment.countryCode} ${appointment.contactNumber}</span>
      </div>
      <div class="detail-item">
        <label>WhatsApp</label>
        <span>${appointment.useWhatsApp ? 'Same as contact' : (appointment.whatsappNumber || 'N/A')}</span>
      </div>
      <div class="detail-item">
        <label>Email</label>
        <span>${appointment.email || 'N/A'}</span>
      </div>
      <div class="detail-item">
        <label>Company</label>
        <span>${appointment.company || 'N/A'}</span>
      </div>
      <div class="detail-item">
        <label>Designation</label>
        <span>${appointment.designation || 'N/A'}</span>
      </div>
      <div class="detail-item">
        <label>Budget</label>
        <span>${appointment.budget || 'N/A'}</span>
      </div>
      <div class="detail-item">
        <label>Language</label>
        <span>${appointment.preferredLanguage}</span>
      </div>
      <div class="detail-item">
        <label>Date & Time</label>
        <span>${formatDate(appointment.preferredDate)} at ${appointment.preferredTime}</span>
      </div>
      <div class="detail-item">
        <label>Status</label>
        <span class="status-badge ${appointment.status.toLowerCase()}">${appointment.status}</span>
      </div>
      <div class="detail-item">
        <label>Created</label>
        <span>${formatDateTime(appointment.createdAt)}</span>
      </div>
    </div>
  `;
  
  document.getElementById('appointmentDetails').innerHTML = detailsHtml;
  document.getElementById('viewModal').classList.add('active');
}

// ===== Status Modal =====
function openStatusModal(id) {
  document.getElementById('editAppointmentId').value = id;
  
  const appointment = appointments.find(a => a._id === id);
  if (appointment) {
    const radio = document.querySelector(`input[name="newStatus"][value="${appointment.status}"]`);
    if (radio) radio.checked = true;
  }
  
  document.getElementById('statusModal').classList.add('active');
}

async function updateStatus() {
  const id = document.getElementById('editAppointmentId').value;
  const status = document.querySelector('input[name="newStatus"]:checked')?.value;
  
  if (!status) {
    showToast('Please select a status', 'error');
    return;
  }
  
  try {
    const response = await fetch(`${API_BASE_URL}/appointments/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    
    const data = await response.json();
    
    if (data.success) {
      showToast('Status updated successfully', 'success');
      closeModal('statusModal');
      refreshData();
    } else {
      showToast(data.message || 'Failed to update status', 'error');
    }
  } catch (error) {
    console.error('Error updating status:', error);
    showToast('Failed to update status', 'error');
  }
}

// ===== Delete Modal =====
function openDeleteModal(id) {
  document.getElementById('deleteAppointmentId').value = id;
  document.getElementById('deleteModal').classList.add('active');
}

async function confirmDelete() {
  const id = document.getElementById('deleteAppointmentId').value;
  
  try {
    const response = await fetch(`${API_BASE_URL}/appointments/${id}`, {
      method: 'DELETE'
    });
    
    const data = await response.json();
    
    if (data.success) {
      showToast('Appointment deleted', 'success');
      closeModal('deleteModal');
      refreshData();
    } else {
      showToast(data.message || 'Failed to delete', 'error');
    }
  } catch (error) {
    console.error('Error deleting:', error);
    showToast('Failed to delete appointment', 'error');
  }
}

// ===== Close Modal =====
function closeModal(modalId) {
  document.getElementById(modalId).classList.remove('active');
}

// ===== Filters =====
function applyFilters() {
  const status = document.getElementById('statusFilter').value;
  const dateFrom = document.getElementById('dateFromFilter').value;
  const dateTo = document.getElementById('dateToFilter').value;
  
  let filtered = [...appointments];
  
  if (status) {
    filtered = filtered.filter(a => a.status === status);
  }
  
  if (dateFrom) {
    filtered = filtered.filter(a => new Date(a.preferredDate) >= new Date(dateFrom));
  }
  
  if (dateTo) {
    filtered = filtered.filter(a => new Date(a.preferredDate) <= new Date(dateTo));
  }
  
  renderAppointmentsTable(filtered);
}

function clearFilters() {
  document.getElementById('statusFilter').value = '';
  document.getElementById('dateFromFilter').value = '';
  document.getElementById('dateToFilter').value = '';
  renderAppointmentsTable(appointments);
}

// ===== Search =====
function handleSearch() {
  const query = globalSearch.value.toLowerCase().trim();
  
  if (!query) {
    renderAppointmentsTable(appointments);
    return;
  }
  
  const filtered = appointments.filter(a =>
    a.fullName.toLowerCase().includes(query) ||
    a.contactNumber.includes(query) ||
    a.propertyCode.toLowerCase().includes(query) ||
    (a.email && a.email.toLowerCase().includes(query))
  );
  
  renderAppointmentsTable(filtered);
}

// ===== Analytics =====
function loadAnalytics() {
  const statusCounts = {
    Pending: 0,
    Confirmed: 0,
    Completed: 0,
    Cancelled: 0
  };
  
  const languageCounts = {};
  
  appointments.forEach(apt => {
    if (statusCounts.hasOwnProperty(apt.status)) {
      statusCounts[apt.status]++;
    }
    
    const lang = apt.preferredLanguage || 'English';
    languageCounts[lang] = (languageCounts[lang] || 0) + 1;
  });
  
  const total = appointments.length || 1;
  
  // Status Chart
  const statusChart = document.getElementById('statusChart');
  statusChart.innerHTML = Object.entries(statusCounts).map(([status, count]) => {
    const percentage = Math.round((count / total) * 100);
    const colors = {
      Pending: 'var(--orange)',
      Confirmed: 'var(--blue)',
      Completed: 'var(--green)',
      Cancelled: 'var(--red)'
    };
    return `
      <div class="chart-bar">
        <span class="chart-bar-label">${status}</span>
        <div class="chart-bar-track">
          <div class="chart-bar-fill" style="width: ${percentage}%; background: ${colors[status]}"></div>
        </div>
        <span class="chart-bar-value">${count}</span>
      </div>
    `;
  }).join('');
  
  // Language Chart
  const languageChart = document.getElementById('languageChart');
  languageChart.innerHTML = Object.entries(languageCounts).map(([lang, count]) => {
    const percentage = Math.round((count / total) * 100);
    return `
      <div class="chart-bar">
        <span class="chart-bar-label">${lang}</span>
        <div class="chart-bar-track">
          <div class="chart-bar-fill" style="width: ${percentage}%; background: var(--gold)"></div>
        </div>
        <span class="chart-bar-value">${count}</span>
      </div>
    `;
  }).join('');
}

// ===== Refresh =====
function refreshData() {
  if (currentSection === 'dashboard') {
    loadDashboardData();
  } else if (currentSection === 'appointments') {
    loadAllAppointments();
  } else if (currentSection === 'analytics') {
    loadAnalytics();
  }
}

// ===== Toast =====
function showToast(message, type = 'success') {
  const toast = document.getElementById('toast');
  const icon = toast.querySelector('.toast-icon');
  const messageSpan = toast.querySelector('.toast-message');
  
  toast.className = `toast ${type} show`;
  icon.className = `toast-icon fas ${type === 'success' ? 'fa-check-circle' : 'fa-times-circle'}`;
  messageSpan.textContent = message;
  
  setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}

// ===== Utilities =====
function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

function formatDateTime(dateString) {
  const date = new Date(dateString);
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}
