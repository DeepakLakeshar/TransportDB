// ── STATE ────────────────────────────────────────────────────────────
const BASE_URL = 'http://localhost:5000';
let currentUser = null;
let currentRole = 'admin';
let approveId = null;

// ── UTILS ─────────────────────────────────────────────────────────────
const $ = id => document.getElementById(id);
const show = id => $(id).classList.remove('hidden');
const hide = id => $(id).classList.add('hidden');

function badge(s) {
  const map = { active:'bg', available:'bg', approved:'bg', pending:'by', busy:'by', rejected:'br', inactive:'br' };
  const cls = map[String(s).toLowerCase()] || 'bb';
  return `<span class="badge ${cls}">${s.charAt(0).toUpperCase()+s.slice(1)}</span>`;
}

function toast(msg, err=false) {
  const t = $('toast');
  t.textContent = msg;
  t.style.background = err ? '#EF4444' : '#1A1D2E';
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3000);
}

function openModal(name) { show('m-'+name); }
function closeModal(name) { hide('m-'+name); }

async function api(url, opts={}) {
  const token = localStorage.getItem('tms_token');
  const headers = { ...(opts.headers||{}) };
  if (token) headers['Authorization'] = 'Bearer ' + token;
  if (opts.body && typeof opts.body === 'object') {
    headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(opts.body);
  }
  const r = await fetch(BASE_URL + url, { ...opts, headers });
  if (r.status === 401) { logout(); return {}; }
  return r.json();
}

// ── ROLE SWITCH ──────────────────────────────────────────────────────
function switchRole(role) {
  currentRole = role;
  $('tabAdmin').classList.toggle('active', role === 'admin');
  $('tabPass').classList.toggle('active', role === 'passenger');
  $('loginBtn').textContent = role === 'admin' ? 'Login as Admin' : 'Login as Passenger';
}

// ── LOGIN ─────────────────────────────────────────────────────────────
async function doLogin() {
  const mobile = $('lMobile').value.trim();
  const password = $('lPass').value;
  if (!mobile || !password) return toast('Enter mobile number and password', true);
  try {
    const data = await api('/api/auth/login', { method: 'POST', body: { mobile, password } });
    if (!data.success) return toast(data.message || 'Invalid credentials', true);
    localStorage.setItem('tms_token', data.token);
    localStorage.setItem('tms_role', data.role);
    localStorage.setItem('tms_name', data.name);
    localStorage.setItem('tms_id', data._id || data.id || '');
    currentUser = data;
    hide('loginScreen');
    if (data.role === 'admin') initAdmin();
    else initPassenger();
  } catch (e) { toast('Connection error. Is the server running?', true); }
}

// ── LOGOUT ────────────────────────────────────────────────────────────
function logout() {
  localStorage.removeItem('tms_token');
  localStorage.removeItem('tms_role');
  localStorage.removeItem('tms_name');
  localStorage.removeItem('tms_id');
  currentUser = null;
  hide('adminApp');
  hide('passengerApp');
  show('loginScreen');
  $('lMobile').value = '';
  $('lPass').value = '';
}

// ── ADMIN INIT ────────────────────────────────────────────────────────
function initAdmin() {
  show('adminApp');
  $('admMobile').textContent = currentUser.mobile || '—';
  adminNav('dashboard');
}

function adminNav(page) {
  ['dashboard','passengers','drivers','vehicles','admin'].forEach(p => {
    hide('pg-'+p);
    $('nav-'+p).classList.remove('act');
  });
  show('pg-'+page);
  $('nav-'+page).classList.add('act');
  const loaders = { dashboard: loadDashboard, passengers: loadPassengers, drivers: loadDrivers, vehicles: loadVehicles };
  if (loaders[page]) loaders[page]();
}

// ── DASHBOARD ─────────────────────────────────────────────────────────
async function loadDashboard() {
  try {
    const [stats, bookings] = await Promise.all([
      api('/api/admin/stats'),
      api('/api/admin/requests'),
    ]);
    $('st-p').textContent  = stats.totalPassengers ?? '—';
    $('st-d').textContent  = stats.totalDrivers ?? '—';
    $('st-b').textContent  = stats.totalBookings ?? '—';
    $('st-pn').textContent = stats.pendingRequests ?? '—';
    $('st-av').textContent = stats.availableVehicles ?? '—';
    renderBookings(Array.isArray(bookings) ? bookings : []);
  } catch(e) { toast('Failed to load dashboard', true); }
}

function renderBookings(list) {
  $('bTbody').innerHTML = list.length ? list.map(b => {
    let actions = '—';
    if (b.status === 'pending') {
      actions = `<button class="btn btn-s" onclick="openApprove('${b._id}')">Approve ✓</button> <button class="btn btn-d" onclick="rejectBooking('${b._id}')">Reject ✗</button>`;
    } else if (b.status === 'approved') {
      actions = `<span style="color:var(--mu);font-size:.8rem">Driver: ${b.driverName||'—'} (${b.driverPhone||''})</span>`;
    }
    return `<tr>
      <td><span class="tid">${(b._id||'').slice(0,6)}</span></td>
      <td><strong>${b.passengerName||'—'}</strong><br/><small style="color:var(--mu)">${b.passengerMobile||''}</small></td>
      <td>${b.pickupLocation||'—'} → ${b.dropLocation||'—'}</td>
      <td>${b.distance||'—'} km</td>
      <td>₹${b.estimatedFare||'—'}</td>
      <td>${b.vehicleType||'—'}</td>
      <td>${badge(b.status||'pending')}</td>
      <td>${actions}</td>
    </tr>`;
  }).join('') :
    '<tr><td colspan="8" style="text-align:center;padding:2.5rem;color:var(--mu)">No bookings found.</td></tr>';
}

// ── APPROVE / REJECT ──────────────────────────────────────────────────
async function openApprove(id) {
  approveId = id;
  try {
    const drivers = await api('/api/admin/drivers');
    $('appDriver').innerHTML = '<option value="">-- Select Driver --</option>' +
      (Array.isArray(drivers) ? drivers.map(d =>
        `<option value="${d._id}">${d.name} — ${d.mobile||''}</option>`).join('') : '');
    openModal('approve');
  } catch(e) { toast('Failed to load drivers', true); }
}

async function confirmApprove() {
  const driverId = $('appDriver').value;
  if (!driverId) return toast('Please select a driver', true);
  try {
    const r = await api(`/api/admin/bookings/${approveId}/approve`, { method:'PATCH', body:{ driverId } });
    if (r.success) { toast('✅ Booking approved'); closeModal('approve'); loadDashboard(); }
    else toast(r.message || 'Approval failed', true);
  } catch(e) { toast('Error approving booking', true); }
}

async function rejectBooking(id) {
  if (!confirm('Reject this booking?')) return;
  try {
    const r = await api(`/api/admin/bookings/${id}/reject`, { method:'PATCH', body:{} });
    if (r.success) { toast('Booking rejected'); loadDashboard(); }
    else toast(r.message||'Failed', true);
  } catch(e) { toast('Error', true); }
}

async function confirmReject() {
  if (!confirm('Reject this booking?')) return;
  try {
    const r = await api(`/api/admin/bookings/${approveId}/reject`, { method:'PATCH', body:{} });
    if (r.success) { toast('Booking rejected'); closeModal('approve'); loadDashboard(); }
    else toast(r.message||'Failed', true);
  } catch(e) { toast('Error', true); }
}

// ── PASSENGERS ────────────────────────────────────────────────────────
async function loadPassengers() {
  try {
    const data = await api('/api/admin/passengers');
    $('pTbody').innerHTML = Array.isArray(data) && data.length ? data.map(p => `
      <tr>
        <td><strong>${p.name}</strong></td>
        <td>${p.mobile}</td>
        <td>${badge('active')}</td>
        <td><button class="btn btn-d" onclick="deletePassenger('${p._id}')">Delete</button></td>
      </tr>`).join('') :
      '<tr><td colspan="4" style="text-align:center;padding:2.5rem;color:var(--mu)">No passengers registered.</td></tr>';
  } catch(e) { toast('Failed to load passengers', true); }
}

async function addPassenger() {
  const name = $('ap-n').value.trim(), mobile = $('ap-m').value.trim(), password = $('ap-p').value;
  if (!name || !mobile || !password) return toast('All fields required', true);
  if (mobile.length !== 10) return toast('Enter valid 10-digit mobile', true);
  try {
    const r = await api('/api/auth/register', { method:'POST', body:{ name, mobile, password, role:'passenger' } });
    if (r.success) { toast('✅ Passenger added'); closeModal('addP'); loadPassengers(); ['ap-n','ap-m','ap-p'].forEach(id => $(id).value=''); }
    else toast(r.message || 'Failed', true);
  } catch(e) { toast('Error', true); }
}

async function deletePassenger(id) {
  if (!confirm('Delete this passenger?')) return;
  try {
    const r = await api('/api/admin/passengers/'+id, { method:'DELETE' });
    if (r.success) { toast('Passenger deleted'); loadPassengers(); }
    else toast(r.message||'Failed', true);
  } catch(e) { toast('Error', true); }
}

// ── DRIVERS ───────────────────────────────────────────────────────────
async function loadDrivers() {
  try {
    const data = await api('/api/admin/drivers');
    $('dTbody').innerHTML = Array.isArray(data) && data.length ? data.map(d => `
      <tr>
        <td><strong>${d.name}</strong></td>
        <td>${d.mobile||'—'}</td>
        <td>${badge('active')}</td>
        <td><button class="btn btn-d" onclick="deleteDriver('${d._id}')">Delete</button></td>
      </tr>`).join('') :
      '<tr><td colspan="4" style="text-align:center;padding:2.5rem;color:var(--mu)">No drivers added.</td></tr>';
  } catch(e) { toast('Failed to load drivers', true); }
}

async function addDriver() {
  const name = $('ad-n').value.trim(), mobile = $('ad-m').value.trim();
  if (!name || !mobile) return toast('Name and mobile required', true);
  if (mobile.length !== 10) return toast('Enter valid 10-digit mobile', true);
  try {
    const r = await api('/api/admin/drivers', { method:'POST', body:{ name, mobile } });
    if (r.success) { toast('✅ Driver added'); closeModal('addD'); loadDrivers(); ['ad-n','ad-m'].forEach(id=>$(id).value=''); }
    else toast(r.message||'Failed', true);
  } catch(e) { toast('Error', true); }
}

async function deleteDriver(id) {
  if (!confirm('Delete this driver?')) return;
  try {
    const r = await api('/api/admin/drivers/'+id, { method:'DELETE' });
    if (r.success) { toast('Driver deleted'); loadDrivers(); }
    else toast('Not found', true);
  } catch(e) { toast('Error', true); }
}

// ── VEHICLES ──────────────────────────────────────────────────────────
async function loadVehicles() {
  try {
    const data = await api('/api/admin/vehicles');
    $('vTbody').innerHTML = Array.isArray(data) && data.length ? data.map(v => `
      <tr>
        <td><strong>${v.name||'—'}</strong></td>
        <td>${v.plateNumber||'—'}</td>
        <td>${v.type||'—'}</td>
        <td>${badge(v.isAvailable ? 'available' : 'busy')}</td>
        <td><button class="btn btn-d" onclick="deleteVehicle('${v._id}')">Delete</button></td>
      </tr>`).join('') :
      '<tr><td colspan="5" style="text-align:center;padding:2.5rem;color:var(--mu)">No vehicles added.</td></tr>';
  } catch(e) { toast('Failed to load vehicles', true); }
}

async function addVehicle() {
  const name = $('av-n').value.trim(), plate = $('av-pl').value.trim();
  const type = $('av-t').value;
  if (!name || !plate) return toast('Name and plate number required', true);
  try {
    const r = await api('/api/admin/vehicles', { method:'POST', body:{ name, plateNumber: plate, type } });
    if (r.success) { toast('✅ Vehicle added'); closeModal('addV'); loadVehicles(); ['av-n','av-pl'].forEach(id=>$(id).value=''); }
    else toast(r.message||'Failed', true);
  } catch(e) { toast('Error', true); }
}

async function deleteVehicle(id) {
  if (!confirm('Delete this vehicle?')) return;
  try {
    const r = await api('/api/admin/vehicles/'+id, { method:'DELETE' });
    if (r.success) { toast('Vehicle deleted'); loadVehicles(); }
    else toast('Not found', true);
  } catch(e) { toast('Error', true); }
}

// ── PASSENGER INIT ────────────────────────────────────────────────────
function initPassenger() {
  show('passengerApp');
  $('paxName').textContent = currentUser.name;
  $('paxWelcome').textContent = currentUser.name;
  loadMyBookings();
}

function calcFare() {
  const d = parseFloat($('rDist').value) || 0;
  $('fareVal').textContent = (d * 10).toLocaleString('en-IN');
}

async function submitRide() {
  const pickup = $('rPickup').value.trim(), drop = $('rDrop').value.trim();
  const dist = parseFloat($('rDist').value), vtype = $('rVtype').value;
  if (!pickup || !drop || !dist) return toast('Fill all required fields', true);
  try {
    const r = await api('/api/passenger/request', {
      method:'POST',
      body: { pickupLocation: pickup, dropLocation: drop, distance: dist, vehicleType: vtype }
    });
    if (r.success) {
      toast('✅ Ride requested successfully!');
      $('rPickup').value=''; $('rDrop').value=''; $('rDist').value=''; $('fareVal').textContent='0';
      loadMyBookings();
    } else toast(r.message||'Failed to submit', true);
  } catch(e) { toast('Connection error', true); }
}

async function loadMyBookings() {
  try {
    const data = await api('/api/passenger/bookings');
    $('mbTbody').innerHTML = Array.isArray(data) && data.length ? data.map(b => `
      <tr>
        <td>${b.pickupLocation||'—'} → ${b.dropLocation||'—'}</td>
        <td>${b.distance||'—'} km</td>
        <td>₹${b.estimatedFare||'—'}</td>
        <td>${b.vehicleType||'—'}</td>
        <td>${badge(b.status||'pending')}</td>
        <td style="font-size:.82rem">${b.driverName ? `<strong>${b.driverName}</strong> ${b.driverPhone||''}` : '—'}</td>
      </tr>`).join('') :
      '<tr><td colspan="6" style="text-align:center;padding:2.5rem;color:var(--mu)">No bookings yet. Submit your first ride request above!</td></tr>';
  } catch(e) { toast('Failed to load bookings', true); }
}

// ── AUTO LOGIN (restore session) ──────────────────────────────────────
(function init() {
  const token = localStorage.getItem('tms_token');
  const role = localStorage.getItem('tms_role');
  const name = localStorage.getItem('tms_name');
  const id = localStorage.getItem('tms_id');
  if (token && role && name) {
    currentUser = { token, role, name, _id: id, mobile: '' };
    hide('loginScreen');
    if (role === 'admin') initAdmin();
    else initPassenger();
  }
})();
