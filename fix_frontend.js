const fs = require('fs');

let html = fs.readFileSync('public/index.html', 'utf8');

// 1. Add LIVE CONNECTION BADGE
if (!html.includes('live-badge')) {
  const badgeHTML = `
  <div id="live-badge" style="position:fixed;top:15px;right:20px;z-index:9999;display:flex;align-items:center;gap:6px;background:var(--card);padding:4px 10px;border-radius:20px;border:1px solid var(--border);box-shadow:0 2px 5px rgba(0,0,0,0.05)">
    <div id="live-dot" style="width:8px;height:8px;border-radius:50%;background:#ef4444"></div>
    <span id="live-label" style="font-size:0.7rem;font-weight:600;color:var(--text)">Offline</span>
  </div>`;
  html = html.replace('<body>', '<body>\n' + badgeHTML);
}

// 2. Add Helpers and Config
const helpersCode = `
const API_BASE = 'http://localhost:5000/api';

const getToken = () => localStorage.getItem('token');
const getUser  = () => JSON.parse(localStorage.getItem('user') || '{}');
const setAuth  = (token, user) => {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
};
const clearAuth = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

async function apiFetch(endpoint, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': \`Bearer \${token}\` } : {})
  };
  try {
    const res = await fetch(\`\${API_BASE}\${endpoint}\`, { ...options, headers });
    if (res.status === 401) {
      clearAuth();
      showToast('Session expired. Please login again.', 'error');
      return null;
    }
    if (res.status === 403) {
      showToast('Your account is pending admin approval', 'error');
      return null;
    }
    return res;
  } catch (err) {
    showToast('Connection error — is the server running?', 'error');
    return null;
  }
}

async function handleLogin(mobile, password) {
  const res = await apiFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ mobile, password })
  });
  if (!res) return;
  const data = await res.json();
  if (res.ok) {
    setAuth(data.token, data.user);
    if (data.user.role === 'admin') showToast('Welcome Admin!', 'success');
    else showToast('Welcome Passenger!', 'success');
    setTimeout(() => location.reload(), 1000);
  } else {
    showToast(data.message || 'Login failed', 'error');
  }
}

async function handleRegister(name, mobile, password) {
  if (!/^\\d{10}$/.test(mobile)) {
    showToast('Please enter a valid 10-digit mobile number', 'error');
    return;
  }
  const res = await apiFetch('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, mobile, password })
  });
  if (!res) return;
  const data = await res.json();
  if (res.ok) showToast('Registration submitted! Wait for admin approval.', 'success');
  else showToast(data.message || 'Registration failed', 'error');
}

function handleLogout() {
  clearAuth();
  showToast('Logged out successfully', 'success');
  setTimeout(() => location.reload(), 1000);
}

function updateConnectionBadge(connected) {
  const dot = document.getElementById('live-dot');
  const label = document.getElementById('live-label');
  if (dot) dot.style.background = connected ? '#22c55e' : '#ef4444';
  if (label) label.textContent = connected ? 'Live' : 'Offline';
}

// LIVE SYNC
const evtSource = new EventSource(\`\${API_BASE}/live\`);
evtSource.onmessage = (e) => {
  const data = JSON.parse(e.data);
  if (['booking_created','booking_updated','passenger_updated','vehicle_updated','db_change','update'].includes(data.type)) {
    refreshCurrentTab();
    showToast('🔄 Data updated live!', 'info');
  }
};
evtSource.onopen = () => updateConnectionBadge(true);
evtSource.onerror = () => updateConnectionBadge(false);

function refreshCurrentTab() {
  const activeTab = document.querySelector('.tab.active, .nav-tab.active, [data-tab].active')?.dataset?.tab;
  if (activeTab === 'bookings') typeof loadBookings === 'function' && loadBookings();
  else if (activeTab === 'passengers') typeof loadPassengers === 'function' && loadPassengers();
  else if (activeTab === 'vehicles') typeof loadVehicles === 'function' && loadVehicles();
  else if (activeTab === 'dashboard') typeof loadStats === 'function' && loadStats();
  else if (activeTab === 'my-bookings') typeof loadMyBookings === 'function' && loadMyBookings();
}

`;

if (!html.includes('apiFetch')) {
  html = html.replace('<script>', '<script>\n' + helpersCode);
}

// 3. Replace all fetch('/api/...') with apiFetch('/...')
html = html.replace(/fetch\(\s*['"`]\/api\/([^'"`]+)['"`]/g, "apiFetch('/$1'");
html = html.replace(/fetch\(\s*['"`]\/api\//g, "apiFetch('/");

fs.writeFileSync('public/index.html', html, 'utf8');
console.log('Successfully updated index.html');
