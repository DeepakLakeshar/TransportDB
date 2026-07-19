

// ─── AUTH & HELPERS ───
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
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
  try {
    const res = await nullFetch(`${API_BASE}${endpoint}`, { ...options, headers });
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

// ─── LOGIN & REGISTER LOGIC ───

let currentRole = 'admin';

function switchTab(role) {
  currentRole = role;
  
  const adminBtn = document.getElementById('adminTab');
  const passengerBtn = document.getElementById('passengerTab');
  
  if (adminBtn && passengerBtn) {
    if (role === 'admin') {
      adminBtn.style.background = '#2563eb';
      adminBtn.style.color = 'white';
      passengerBtn.style.background = 'transparent';
      passengerBtn.style.color = '#374151';
    } else {
      passengerBtn.style.background = '#2563eb';
      passengerBtn.style.color = 'white';
      adminBtn.style.background = 'transparent';
      adminBtn.style.color = '#374151';
    }
  }

  const loginBtn = document.getElementById('loginBtn');
  if (loginBtn) loginBtn.textContent = role === 'admin' ? 'Login as Admin' : 'Login as Passenger';

  const registerLink = document.getElementById('registerLink');
  if (registerLink) registerLink.style.display = role === 'passenger' ? 'block' : 'none';
}

// Initialize on page load
switchTab('admin');

function showRegisterForm() {
  document.getElementById('loginSection').style.display = 'none';
  document.getElementById('registerSection').style.display = 'block';
}

function showLoginForm() {
  document.getElementById('registerSection').style.display = 'none';
  document.getElementById('loginSection').style.display = 'block';
}

document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const mobile = document.getElementById('mobile').value;
  const password = document.getElementById('password').value;
  
  if (!mobile || !password) {
    showToast('Please enter mobile and password', 'error');
    return;
  }
  await handleLogin(mobile, password);
});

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

async function handleRegisterSubmit() {
  const name = document.getElementById('regName').value;
  const mobile = document.getElementById('regMobile').value;
  const password = document.getElementById('regPassword').value;
  
  if (!/^\d{10}$/.test(mobile)) {
    showToast('Please enter a valid 10-digit mobile number', 'error');
    return;
  }
  if (!name || !password) {
    showToast('Please fill all fields', 'error');
    return;
  }
  await handleRegister(name, mobile, password);
}

async function handleRegister(name, mobile, password) {
  const res = await apiFetch('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, mobile, password })
  });
  if (!res) return;
  const data = await res.json();
  if (res.ok) {
    showToast('Registration submitted! Wait for admin approval.', 'success');
    showLoginForm();
  } else {
    showToast(data.message || 'Registration failed', 'error');
  }
}

function handleLogout() {
  clearAuth();
  showToast('Logged out successfully', 'success');
  setTimeout(() => location.reload(), 1000);
}

function showPassengerDashboard() {
  document.getElementById('loginScreen').style.display = 'none';
  document.getElementById('appScreen').style.display = 'block';
  document.getElementById('adminDashboard').style.display = 'none';
  document.getElementById('passengerDashboard').style.display = 'block';
  
  // Hide Admin nav buttons
  document.querySelectorAll('.nav-btn').forEach(btn => {
    if (btn.id !== 'logout-btn') btn.style.display = 'none';
  });
  
  const user = getUser();
  const nameEl = document.getElementById('passengerName');
  if (nameEl) nameEl.textContent = user.name || 'Passenger';
  
  loadMyBookings();
}

function initAuth() {
  const token = getToken();
  const user = getUser();
  
  if (!document.getElementById('logout-btn')) {
    const nav = document.querySelector('.header-nav');
    if (nav) {
      nav.innerHTML += `<button id="logout-btn" class="nav-btn" style="color:var(--red);border-color:rgba(225,29,72,.2)" onclick="handleLogout()">Logout</button>`;
    }
  }

  if (token && user.role) {
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('appScreen').style.display = 'block';
    
    if (user.role === 'admin') {
      document.getElementById('adminDashboard').style.display = 'block';
      document.getElementById('passengerDashboard').style.display = 'none';
      document.getElementById('userLabel') && (document.getElementById('userLabel').textContent = 'Admin');
    } else {
      showPassengerDashboard();
    }
  } else {
    document.getElementById('loginScreen').style.display = 'flex';
    document.getElementById('appScreen').style.display = 'none';
  }
}
window.addEventListener('load', initAuth);

// ─── API FUNCTIONS & RENDERING ───

function updateConnectionBadge(connected) {
  const dot = document.getElementById('live-dot');
  const label = document.getElementById('live-label');
  if (dot) dot.style.background = connected ? '#22c55e' : '#ef4444';
  if (label) label.textContent = connected ? 'Live' : 'Offline';
}

const evtSource = new EventSource(`${API_BASE}/live`);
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
  const user = getUser();
  if (user && user.role === 'passenger') {
    loadMyBookings();
  } else {
    const activeTab = document.querySelector('.tab.active, .nav-tab.active, [data-tab].active')?.dataset?.tab;
    if (activeTab === 'trips') loadBookings();
    else if (activeTab === 'passengers') loadPassengers();
    else if (activeTab === 'vehicles') loadVehicles();
    else if (activeTab === 'dashboard') loadStats();
  }
}

if (typeof showToast !== 'function') {
  window.showToast = function(message, type = 'success') {
    const toast = document.createElement('div');
    toast.style.cssText = `
      position:fixed;bottom:20px;right:20px;z-index:99999;
      padding:12px 20px;border-radius:8px;font-size:13px;
      color:white;max-width:300px;word-break:break-word;
      background:${type === 'success' ? '#22c55e' : type === 'error' ? '#ef4444' : '#3b82f6'};
      box-shadow:0 4px 12px rgba(0,0,0,0.2);
    `;
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3500);
  };
}

async function loadPassengers() {
  const res = await apiFetch('/admin/passengers');
  if (!res) return;
  const data = await res.json();
  const tbody = document.getElementById('passengers-tbody');
  if (!tbody) return;
  
  if (data.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="empty">No passengers found</td></tr>';
    return;
  }
  tbody.previousElementSibling.innerHTML = '<tr><th>ID</th><th>Name</th><th>Mobile</th><th>Status</th><th>Registered</th><th>Action</th></tr>';
  tbody.innerHTML = data.map(p => `<tr>
    <td><code style="color:var(--primary);font-family:var(--mono);font-size:.72rem">${p._id.substring(18)}</code></td>
    <td>${p.name}</td><td>${p.mobile}</td>
    <td>${p.isApproved ? '<span class="badge badge-green">Approved</span>' : '<span class="badge badge-orange">Pending</span>'}</td>
    <td>${new Date(p.createdAt).toLocaleDateString()}</td>
    <td style="display:flex;gap:.5rem">
      ${!p.isApproved ? `<button class="btn-primary" style="padding:.3rem .6rem;font-size:.7rem" onclick="approvePassenger('${p._id}')">Approve</button>` : ''}
      <button class="btn-danger" onclick="deletePassenger('${p._id}')">Delete</button>
    </td>
  </tr>`).join('');
}

async function approvePassenger(id) {
  const res = await apiFetch(`/admin/passengers/${id}/approve`, { method: 'PATCH' });
  if (res) { showToast('Passenger approved!', 'success'); loadPassengers(); }
}
async function deletePassenger(id) {
  const res = await apiFetch(`/admin/passengers/${id}`, { method: 'DELETE' });
  if (res) { showToast('Passenger deleted', 'success'); loadPassengers(); }
}

async function loadVehicles() {
  const res = await apiFetch('/admin/vehicles');
  if (!res) return;
  const data = await res.json();
  const tbody = document.getElementById('vehicles-tbody');
  if (!tbody) return;
  tbody.previousElementSibling.innerHTML = '<tr><th>ID</th><th>Name</th><th>Plate Number</th><th>Type</th><th>Status</th><th>Action</th></tr>';
  tbody.innerHTML = (data.vehicles || data).map(v => `<tr>
    <td><code style="color:var(--primary);font-family:var(--mono);font-size:.72rem">${v._id.substring(18)}</code></td>
    <td>${v.name}</td><td>${v.plateNumber}</td><td><span class="badge badge-blue">${v.type}</span></td>
    <td>${v.isAvailable ? '<span class="badge badge-green">Available</span>' : '<span class="badge badge-red">In Use</span>'}</td>
    <td><button class="btn-danger" onclick="deleteVehicle('${v._id}')">Delete</button></td>
  </tr>`).join('');
}

// Override original addVehicle defined below
window.addVehicle = async function() {
  const name = document.getElementById('fv-name').value;
  const plateNumber = document.getElementById('fv-plate').value;
  const type = document.getElementById('fv-type').value;
  const res = await apiFetch('/admin/vehicles', { method: 'POST', body: JSON.stringify({ name, type, plateNumber }) });
  if (res) { showToast('Vehicle added!', 'success'); closeModal('vehicle'); loadVehicles(); }
};

async function deleteVehicle(id) {
  const res = await apiFetch(`/admin/vehicles/${id}`, { method: 'DELETE' });
  if (res) { showToast('Vehicle deleted', 'success'); loadVehicles(); }
}

async function loadBookings() {
  const res = await apiFetch('/admin/bookings');
  if (!res) return;
  const data = await res.json();
  const tbody = document.getElementById('trips-tbody');
  if (!tbody) return;
  tbody.previousElementSibling.innerHTML = '<tr><th>Booking ID</th><th>Passenger</th><th>Route</th><th>Dates</th><th>Vehicle</th><th>Fare</th><th>Assigned</th><th>Status</th><th>Action</th></tr>';
  tbody.innerHTML = (data.bookings || data).map(b => `<tr>
    <td><code style="color:var(--primary);font-family:var(--mono);font-size:.72rem">${b._id.substring(18)}</code></td>
    <td>${b.passengerName}<br><small style="color:var(--muted)">${b.passengerMobile}</small></td>
    <td>${b.pickupLocation} → ${b.dropLocation}</td>
    <td style="font-size:.7rem">${new Date(b.startDate).toLocaleDateString()}<br>${new Date(b.endDate).toLocaleDateString()}</td>
    <td>${b.vehicleType}</td><td>₹${b.estimatedFare}</td><td>${b.assignedVehicle || '—'}</td>
    <td><span class="badge badge-${b.status==='approved'?'green':b.status==='rejected'?'red':'orange'}">${b.status}</span></td>
    <td style="display:flex;gap:.5rem">
      ${b.status === 'pending' ? `
        <button class="btn-primary" style="padding:.3rem .6rem;font-size:.7rem" onclick="openApproveModal('${b._id}')">Approve</button>
        <button class="btn-danger" style="padding:.3rem .6rem;font-size:.7rem" onclick="rejectBooking('${b._id}')">Reject</button>
      ` : '—'}
    </td>
  </tr>`).join('');
}

let currentApproveBookingId = null;
window.openApproveModal = async function(id) {
  currentApproveBookingId = id;
  const res = await apiFetch('/admin/vehicles');
  if (res) {
    const data = await res.json();
    const select = document.getElementById('approve-vehicle-select');
    if(select) select.innerHTML = (data.vehicles || data).map(v => `<option value="${v.plateNumber}">${v.name} (${v.type})</option>`).join('');
  }
  openModal('approve-booking');
};

window.confirmApproveBooking = async function() {
  const sel = document.getElementById('approve-vehicle-select');
  const assignedVehicle = sel ? sel.value : 'Assigned';
  const res = await apiFetch(`/admin/bookings/${currentApproveBookingId}/approve`, { method: 'PATCH', body: JSON.stringify({ assignedVehicle }) });
  if (res) { showToast('Booking approved!', 'success'); closeModal('approve-booking'); loadBookings(); }
};

async function rejectBooking(id) {
  const res = await apiFetch(`/admin/bookings/${id}/reject`, { method: 'PATCH' });
  if (res) { showToast('Booking rejected', 'success'); loadBookings(); }
}

async function loadStats() {
  const res = await apiFetch('/admin/stats');
  if (!res) return;
  const data = await res.json();
  if (document.getElementById('s-drivers')) document.getElementById('s-drivers').textContent = data.totalPassengers;
  if (document.getElementById('s-active-drivers')) document.getElementById('s-active-drivers').textContent = `${data.pendingApprovals} pending approvals`;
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
  if (res.ok) { 
    showToast('Booking created! Estimated fare: ₹' + (data.booking?.estimatedFare || data.estimatedFare), 'success'); 
    loadMyBookings(); 
  } else { 
    showToast(data.message || 'Booking failed', 'error'); 
  }
}

async function loadMyBookings() {
  const res = await apiFetch('/booking/my');
  if (!res) return;
  const data = await res.json();
  const tbody = document.getElementById('my-bookings-tbody');
  if (!tbody) return;
  if ((data.bookings || data).length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="empty">No bookings found</td></tr>';
    return;
  }
  tbody.innerHTML = (data.bookings || data).map(b => `<tr>
    <td>${b.pickupLocation} → ${b.dropLocation}</td>
    <td>${new Date(b.startDate).toLocaleDateString()} to ${new Date(b.endDate).toLocaleDateString()}</td>
    <td>${b.vehicleType}</td><td>₹${b.estimatedFare}</td>
    <td><span class="badge badge-${b.status==='approved'?'green':b.status==='rejected'?'red':'orange'}">${b.status}</span></td>
    <td>${b.assignedVehicle || '—'}</td>
  </tr>`).join('');
}

