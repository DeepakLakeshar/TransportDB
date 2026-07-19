const fs = require('fs');

let html = fs.readFileSync('public/index.html', 'utf8');

// 1. ADD CSS
const css = `
/* ── LOGIN ── */
#loginScreen { min-height: 100vh; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, var(--primary), var(--purple)); }
.login-box { background: var(--card); border-radius: 20px; padding: 2.5rem; width: 90%; max-width: 420px; box-shadow: 0 10px 25px rgba(0,0,0,0.1); }
.login-title { font-size: 1.5rem; font-weight: 800; text-align: center; margin-bottom: .5rem; color: var(--text); }
.login-subtitle { text-align: center; font-size: .82rem; color: var(--muted); margin-bottom: 1.5rem; }
.role-tabs { display: flex; gap: .5rem; margin-bottom: 1.5rem; background: var(--card2); padding: .25rem; border-radius: 10px; }
.role-tab { flex: 1; padding: .5rem; border: none; background: transparent; border-radius: 8px; font-weight: 600; color: var(--muted); cursor: pointer; transition: all .2s; }
.role-tab.active { background: var(--card); color: var(--text); box-shadow: 0 2px 5px rgba(0,0,0,0.05); }
.sub-tabs { display: flex; border-bottom: 1px solid var(--border); margin-bottom: 1rem; }
.sub-tab { flex: 1; padding: .5rem; border: none; background: transparent; border-bottom: 2px solid transparent; font-weight: 600; color: var(--muted); cursor: pointer; }
.sub-tab.active { color: var(--primary); border-bottom-color: var(--primary); }
`;
html = html.replace('</style>', css + '\n</style>');

// 2. ADD LOGIN HTML & APP WRAPPER
const loginHTML = `
<div id="loginScreen">
  <div class="login-box">
    <div class="login-title">🚗 TransportMS</div>
    <div class="login-subtitle">Transport Management System</div>
    <div class="role-tabs">
      <button class="role-tab active" id="tab-login-admin" onclick="switchRole('admin')">Admin</button>
      <button class="role-tab" id="tab-login-pass" onclick="switchRole('passenger')">Passenger</button>
    </div>
    
    <div id="adminLogin">
      <div class="form-group"><label>Mobile Number</label><input id="adminPhone" placeholder="10-digit mobile" maxlength="10"/></div>
      <div class="form-group"><label>Password</label><input id="adminPass" type="password" placeholder="Password"/></div>
      <button class="btn-primary" style="width:100%" onclick="handleLogin(document.getElementById('adminPhone').value, document.getElementById('adminPass').value)">Login as Admin</button>
    </div>
    
    <div id="passengerLogin" style="display:none">
      <div class="sub-tabs">
        <button class="sub-tab active" id="pLoginTab" onclick="switchPassTab('login')">Login</button>
        <button class="sub-tab" id="pRegTab" onclick="switchPassTab('register')">Register</button>
      </div>
      
      <div id="pLogin">
        <div class="form-group"><label>Mobile Number</label><input id="pLoginPhone" placeholder="10-digit mobile number" maxlength="10"/></div>
        <div class="form-group"><label>Password</label><input id="pLoginPass" type="password" placeholder="Password"/></div>
        <button class="btn-primary" style="width:100%" onclick="handleLogin(document.getElementById('pLoginPhone').value, document.getElementById('pLoginPass').value)">Login</button>
      </div>
      
      <div id="pRegister" style="display:none">
        <div class="form-group"><label>Full Name</label><input id="pRegName" placeholder="Your full name"/></div>
        <div class="form-group"><label>Mobile Number</label><input id="pRegPhone" placeholder="10-digit mobile number" maxlength="10"/></div>
        <div class="form-group"><label>Password</label><input id="pRegPass" type="password" placeholder="Create password"/></div>
        <button class="btn-primary" style="background:var(--green);width:100%" onclick="handleRegister(document.getElementById('pRegName').value, document.getElementById('pRegPhone').value, document.getElementById('pRegPass').value)">Register</button>
      </div>
    </div>
  </div>
</div>
`;
html = html.replace('<body>', '<body>\n' + loginHTML + '\n<div id="appScreen" style="display:none">');
html = html.replace('</body>', '</div>\n</body>');

// 3. LIVE BADGE
const badgeHTML = `
  <div id="live-badge" style="position:fixed;top:15px;right:20px;z-index:9999;display:flex;align-items:center;gap:6px;background:var(--card);padding:4px 10px;border-radius:20px;border:1px solid var(--border);box-shadow:0 2px 5px rgba(0,0,0,0.05)">
    <div id="live-dot" style="width:8px;height:8px;border-radius:50%;background:#ef4444"></div>
    <span id="live-label" style="font-size:0.7rem;font-weight:600;color:var(--text)">Offline</span>
  </div>`;
html = html.replace('<header>', badgeHTML + '\n<header>');

// 4. FIX HTML STRUCTURE FOR NEW MODELS
// Change "Drivers" to "Bookings"
html = html.replace(/'drivers'\)/g, "'my-bookings')");
html = html.replace(/👨‍✈️ Drivers/, '📍 Bookings');
html = html.replace(/<div id="tab-drivers">/, '<div id="tab-my-bookings">');
html = html.replace(/<div class="section-title">All Drivers<\/div>/, '<div class="section-title">My Bookings</div>');

// Replace "Add New Driver" with "Create New Booking"
const createBookingUI = `
    <div class="section" id="create-booking-section">
      <div class="section-header">
        <div class="section-title">➕ Create New Booking</div>
      </div>
      <div class="form-grid">
        <div class="form-group"><label>Pickup Location</label><input id="fb-pickup" placeholder="Delhi"/></div>
        <div class="form-group"><label>Drop Location</label><input id="fb-drop" placeholder="Agra"/></div>
        <div class="form-group"><label>Start Date</label><input id="fb-start" type="date"/></div>
        <div class="form-group"><label>End Date</label><input id="fb-end" type="date"/></div>
        <div class="form-group"><label>Vehicle Type</label>
          <select id="fb-type"><option>4-Seater Car</option><option>8-Seater Van</option><option>Bus</option></select>
        </div>
      </div>
      <button class="btn-primary" onclick="createBooking(document.getElementById('fb-pickup').value, document.getElementById('fb-drop').value, document.getElementById('fb-start').value, document.getElementById('fb-end').value, document.getElementById('fb-type').value)">Book Trip</button>
    </div>
`;
html = html.replace(/<div class="section-header">\s*<div class="section-title">➕ Add New Driver<\/div>\s*<\/div>\s*<div class="form-grid">[\s\S]*?<button class="btn-primary" onclick="addDriver\(\)">➕ Add Driver<\/button>\s*<\/div>/, createBookingUI);

// Update Add Vehicle Modal Fields
const vehicleHTMLFix = `
      <div class="form-group"><label>Vehicle Name</label><input id="fv-name" placeholder="Innova Crysta"/></div>
      <div class="form-group"><label>Plate Number</label><input id="fv-plate" placeholder="PB-01-ZZ-9999"/></div>
      <div class="form-group"><label>Type</label><select id="fv-type"><option>4-Seater Car</option><option>8-Seater Van</option><option>Bus</option></select></div>
`;
html = html.replace(/<div class="form-group"><label>Vehicle ID<\/label>[\s\S]*?<div class="form-group"><label>Year<\/label>.*?<\/div>/, vehicleHTMLFix);


// 5. INJECT JS HELPERS AT START OF SCRIPT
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
      setTimeout(() => location.reload(), 1500);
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
`;
html = html.replace('<script>', '<script>\n' + helpersCode);

// Replace fetch calls
html = html.replace(/fetch\(\s*['"`]\/api\/([^'"`]+)['"`]/g, "apiFetch('/$1'");
html = html.replace(/fetch\(\s*['"`]\/api\//g, "apiFetch('/");


// 6. INJECT LOGIC AT END OF SCRIPT
const endLogic = `
async function handleLogin(mobile, password) {
  const res = await apiFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ mobile, password })
  });
  if (!res) return;
  const data = await res.json();
  if (res.ok) {
    setAuth(data.token, data.user || { name: data.name, role: data.role, mobile: data.mobile, _id: data.id });
    if (data.role === 'admin') showToast('Welcome Admin!', 'success');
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

function switchRole(role) {
  document.getElementById('tab-login-admin').classList.toggle('active', role === 'admin');
  document.getElementById('tab-login-pass').classList.toggle('active', role === 'passenger');
  document.getElementById('adminLogin').style.display = role === 'admin' ? 'block' : 'none';
  document.getElementById('passengerLogin').style.display = role === 'passenger' ? 'block' : 'none';
}

function switchPassTab(tab) {
  document.getElementById('pLoginTab').classList.toggle('active', tab === 'login');
  document.getElementById('pRegTab').classList.toggle('active', tab === 'register');
  document.getElementById('pLogin').style.display = tab === 'login' ? 'block' : 'none';
  document.getElementById('pRegister').style.display = tab === 'register' ? 'block' : 'none';
}

function initAuth() {
  const token = getToken();
  const user = getUser();
  
  if (!document.getElementById('logout-btn')) {
    const nav = document.querySelector('.header-nav');
    if (nav) {
      nav.innerHTML += \`<button id="logout-btn" class="nav-btn" style="color:var(--red);border-color:rgba(225,29,72,.2)" onclick="handleLogout()">Logout</button>\`;
    }
  }

  if (token && user.role) {
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('appScreen').style.display = 'block';
    
    if (user.role === 'admin') {
      document.querySelectorAll('.nav-btn').forEach(btn => {
        if (['Data', 'Queries', 'Analytics'].includes(btn.textContent)) btn.style.display = 'block';
      });
      document.getElementById('userLabel') && (document.getElementById('userLabel').textContent = 'Admin');
    } else {
      document.querySelectorAll('.nav-btn').forEach(btn => {
        if (['Data', 'Queries', 'Analytics', 'Dashboard'].includes(btn.textContent)) {
          btn.style.display = 'none';
        }
      });
      showPage('data');
      switchTab('my-bookings');
    }
  } else {
    document.getElementById('loginScreen').style.display = 'flex';
    document.getElementById('appScreen').style.display = 'none';
  }
}
window.addEventListener('load', initAuth);

function updateConnectionBadge(connected) {
  const dot = document.getElementById('live-dot');
  const label = document.getElementById('live-label');
  if (dot) dot.style.background = connected ? '#22c55e' : '#ef4444';
  if (label) label.textContent = connected ? 'Live' : 'Offline';
}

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
  if (activeTab === 'trips') loadBookings();
  else if (activeTab === 'passengers') loadPassengers();
  else if (activeTab === 'vehicles') loadVehicles();
  else if (activeTab === 'dashboard') loadStats();
  else if (activeTab === 'my-bookings') loadMyBookings();
}

if (typeof showToast !== 'function') {
  window.showToast = function(message, type = 'success') {
    const toast = document.createElement('div');
    toast.style.cssText = \`
      position:fixed;bottom:20px;right:20px;z-index:99999;
      padding:12px 20px;border-radius:8px;font-size:13px;
      color:white;max-width:300px;word-break:break-word;
      background:\${type === 'success' ? '#22c55e' : type === 'error' ? '#ef4444' : '#3b82f6'};
      box-shadow:0 4px 12px rgba(0,0,0,0.2);
    \`;
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3500);
  };
}

async function loadPassengers() {
  const res = await apiFetch('/admin/passengers');
  if (!res) return;
  const data = await res.json();
  renderPassengersTable(data.passengers || data);
}
function renderPassengersTable(data) {
  const tbody = document.getElementById('passengers-tbody');
  if (!tbody) return;
  tbody.previousElementSibling.innerHTML = '<tr><th>ID</th><th>Name</th><th>Mobile</th><th>Status</th><th>Registered</th><th>Action</th></tr>';
  tbody.innerHTML = data.map(p => \`<tr>
    <td><code style="color:var(--primary);font-family:var(--mono);font-size:.72rem">\${p._id.substring(18)}</code></td>
    <td>\${p.name}</td><td>\${p.mobile}</td>
    <td>\${p.isApproved ? '<span class="badge badge-green">Approved</span>' : '<span class="badge badge-orange">Pending</span>'}</td>
    <td>\${new Date(p.createdAt).toLocaleDateString()}</td>
    <td style="display:flex;gap:.5rem">
      \${!p.isApproved ? \`<button class="btn-primary" style="padding:.3rem .6rem;font-size:.7rem" onclick="approvePassenger('\${p._id}')">Approve</button>\` : ''}
      <button class="btn-danger" onclick="deletePassenger('\${p._id}')">Delete</button>
    </td>
  </tr>\`).join('');
}

async function approvePassenger(id) {
  const res = await apiFetch(\`/admin/passengers/\${id}/approve\`, { method: 'PATCH' });
  if (res) { showToast('Passenger approved!', 'success'); loadPassengers(); }
}
async function deletePassenger(id) {
  const res = await apiFetch(\`/admin/passengers/\${id}\`, { method: 'DELETE' });
  if (res) { showToast('Passenger deleted', 'success'); loadPassengers(); }
}

async function loadVehicles() {
  const res = await apiFetch('/admin/vehicles');
  if (!res) return;
  const data = await res.json();
  const tbody = document.getElementById('vehicles-tbody');
  if (!tbody) return;
  tbody.previousElementSibling.innerHTML = '<tr><th>ID</th><th>Name</th><th>Plate Number</th><th>Type</th><th>Status</th><th>Action</th></tr>';
  tbody.innerHTML = (data.vehicles || data).map(v => \`<tr>
    <td><code style="color:var(--primary);font-family:var(--mono);font-size:.72rem">\${v._id.substring(18)}</code></td>
    <td>\${v.name}</td><td>\${v.plateNumber}</td><td><span class="badge badge-blue">\${v.type}</span></td>
    <td>\${v.isAvailable ? '<span class="badge badge-green">Available</span>' : '<span class="badge badge-red">In Use</span>'}</td>
    <td><button class="btn-danger" onclick="deleteVehicle('\${v._id}')">Delete</button></td>
  </tr>\`).join('');
}

async function addVehicle() {
  const name = document.getElementById('fv-name').value;
  const plateNumber = document.getElementById('fv-plate').value;
  const type = document.getElementById('fv-type').value;
  const res = await apiFetch('/admin/vehicles', { method: 'POST', body: JSON.stringify({ name, type, plateNumber }) });
  if (res) { showToast('Vehicle added!', 'success'); closeModal('vehicle'); loadVehicles(); }
}

async function deleteVehicle(id) {
  const res = await apiFetch(\`/admin/vehicles/\${id}\`, { method: 'DELETE' });
  if (res) { showToast('Vehicle deleted', 'success'); loadVehicles(); }
}

async function loadBookings() {
  const res = await apiFetch('/admin/bookings');
  if (!res) return;
  const data = await res.json();
  const tbody = document.getElementById('trips-tbody');
  if (!tbody) return;
  tbody.previousElementSibling.innerHTML = '<tr><th>Booking ID</th><th>Passenger</th><th>Route</th><th>Dates</th><th>Vehicle</th><th>Fare</th><th>Assigned</th><th>Status</th><th>Action</th></tr>';
  tbody.innerHTML = (data.bookings || data).map(b => \`<tr>
    <td><code style="color:var(--primary);font-family:var(--mono);font-size:.72rem">\${b._id.substring(18)}</code></td>
    <td>\${b.passengerName}<br><small style="color:var(--muted)">\${b.passengerMobile}</small></td>
    <td>\${b.pickupLocation} → \${b.dropLocation}</td>
    <td style="font-size:.7rem">\${new Date(b.startDate).toLocaleDateString()}<br>\${new Date(b.endDate).toLocaleDateString()}</td>
    <td>\${b.vehicleType}</td><td>₹\${b.estimatedFare}</td><td>\${b.assignedVehicle || '—'}</td>
    <td><span class="badge badge-\${b.status==='approved'?'green':b.status==='rejected'?'red':'orange'}">\${b.status}</span></td>
    <td style="display:flex;gap:.5rem">
      \${b.status === 'pending' ? \`
        <button class="btn-primary" style="padding:.3rem .6rem;font-size:.7rem" onclick="openApproveModal('\${b._id}')">Approve</button>
        <button class="btn-danger" style="padding:.3rem .6rem;font-size:.7rem" onclick="rejectBooking('\${b._id}')">Reject</button>
      \` : '—'}
    </td>
  </tr>\`).join('');
}

let currentApproveBookingId = null;
async function openApproveModal(id) {
  currentApproveBookingId = id;
  const res = await apiFetch('/admin/vehicles');
  if (res) {
    const data = await res.json();
    document.getElementById('approve-vehicle-select').innerHTML = (data.vehicles || data).map(v => \`<option value="\${v.plateNumber}">\${v.name} (\${v.type})</option>\`).join('');
  }
  openModal('approve-booking');
}
async function confirmApproveBooking() {
  const assignedVehicle = document.getElementById('approve-vehicle-select').value;
  const res = await apiFetch(\`/admin/bookings/\${currentApproveBookingId}/approve\`, { method: 'PATCH', body: JSON.stringify({ assignedVehicle }) });
  if (res) { showToast('Booking approved!', 'success'); closeModal('approve-booking'); loadBookings(); }
}
async function rejectBooking(id) {
  const res = await apiFetch(\`/admin/bookings/\${id}/reject\`, { method: 'PATCH' });
  if (res) { showToast('Booking rejected', 'success'); loadBookings(); }
}

async function loadStats() {
  const res = await apiFetch('/admin/stats');
  if (!res) return;
  const data = await res.json();
  if (document.getElementById('s-drivers')) document.getElementById('s-drivers').textContent = data.totalPassengers;
  if (document.getElementById('s-active-drivers')) document.getElementById('s-active-drivers').textContent = \`\${data.pendingApprovals} pending approvals\`;
  if (document.getElementById('s-vehicles')) document.getElementById('s-vehicles').textContent = data.availableVehicles;
  if (document.getElementById('s-trips')) document.getElementById('s-trips').textContent = data.totalBookings;
  document.querySelectorAll('.stat-label').forEach((el, i) => {
    if (i===0) el.textContent = 'Total Passengers';
    if (i===1) el.textContent = 'Available Vehicles';
    if (i===3) el.textContent = 'Total Bookings';
  });
}

async function createBooking(pickupLocation, dropLocation, startDate, endDate, vehicleType) {
  const res = await apiFetch('/booking', { method: 'POST', body: JSON.stringify({ pickupLocation, dropLocation, startDate, endDate, vehicleType }) });
  if (!res) return;
  const data = await res.json();
  if (res.ok) { showToast('Booking created! Estimated fare: ₹' + (data.booking?.estimatedFare || data.estimatedFare), 'success'); loadMyBookings(); }
  else { showToast(data.message || 'Booking failed', 'error'); }
}

async function loadMyBookings() {
  const res = await apiFetch('/booking/my');
  if (!res) return;
  const data = await res.json();
  const tbody = document.getElementById('drivers-tbody');
  if (!tbody) return;
  tbody.previousElementSibling.innerHTML = '<tr><th>Route</th><th>Dates</th><th>Vehicle Type</th><th>Fare</th><th>Status</th><th>Assigned</th></tr>';
  tbody.innerHTML = (data.bookings || data).map(b => \`<tr>
    <td>\${b.pickupLocation} → \${b.dropLocation}</td>
    <td>\${new Date(b.startDate).toLocaleDateString()} to \${new Date(b.endDate).toLocaleDateString()}</td>
    <td>\${b.vehicleType}</td><td>₹\${b.estimatedFare}</td>
    <td><span class="badge badge-\${b.status==='approved'?'green':b.status==='rejected'?'red':'orange'}">\${b.status}</span></td>
    <td>\${b.assignedVehicle || '—'}</td>
  </tr>\`).join('');
}
`;

html = html.replace('</script>', endLogic + '\n</script>');

fs.writeFileSync('public/index.html', html, 'utf8');
console.log('index.html fully rebuilt with correct scripts');
