const fs = require('fs');

let html = fs.readFileSync('public/index.html', 'utf8');

const renderFunctions = `
// ─── RENDERING FUNCTIONS FOR NEW MONGOOSE MODELS ───

function renderPassengersTable(data) {
  const countEl = document.getElementById('passengers-count');
  if (countEl) countEl.textContent = data.length + ' records';
  
  const tbody = document.getElementById('passengers-tbody');
  if (!tbody) return;
  
  if (data.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="empty">No passengers found</td></tr>';
    return;
  }
  
  // Update table headers since fields changed
  const thead = tbody.previousElementSibling;
  if (thead && thead.tagName === 'THEAD') {
    thead.innerHTML = '<tr><th>ID</th><th>Name</th><th>Mobile</th><th>Status</th><th>Registered</th><th>Action</th></tr>';
  }
  
  tbody.innerHTML = data.map(p => \`
    <tr>
      <td><code style="color:var(--primary);font-family:var(--mono);font-size:.72rem">\${p._id.substring(18)}</code></td>
      <td>\${p.name}</td>
      <td>\${p.mobile}</td>
      <td>\${p.isApproved ? '<span class="badge badge-green">Approved</span>' : '<span class="badge badge-orange">Pending</span>'}</td>
      <td>\${new Date(p.createdAt).toLocaleDateString()}</td>
      <td style="display:flex;gap:.5rem">
        \${!p.isApproved ? \`<button class="btn-primary" style="padding:.3rem .6rem;font-size:.7rem" onclick="approvePassenger('\${p._id}')">Approve</button>\` : ''}
        <button class="btn-danger" onclick="deletePassenger('\${p._id}')">Delete</button>
      </td>
    </tr>
  \`).join('');
}

function renderVehiclesTable(data) {
  const countEl = document.getElementById('vehicles-count');
  if (countEl) countEl.textContent = data.length + ' records';
  
  const tbody = document.getElementById('vehicles-tbody');
  if (!tbody) return;
  
  if (data.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="empty">No vehicles found</td></tr>';
    return;
  }
  
  const thead = tbody.previousElementSibling;
  if (thead && thead.tagName === 'THEAD') {
    thead.innerHTML = '<tr><th>ID</th><th>Name</th><th>Plate Number</th><th>Type</th><th>Status</th><th>Action</th></tr>';
  }
  
  tbody.innerHTML = data.map(v => \`
    <tr>
      <td><code style="color:var(--primary);font-family:var(--mono);font-size:.72rem">\${v._id.substring(18)}</code></td>
      <td>\${v.name}</td>
      <td>\${v.plateNumber}</td>
      <td><span class="badge badge-blue">\${v.type}</span></td>
      <td>\${v.isAvailable ? '<span class="badge badge-green">Available</span>' : '<span class="badge badge-red">In Use</span>'}</td>
      <td><button class="btn-danger" onclick="deleteVehicle('\${v._id}')">Delete</button></td>
    </tr>
  \`).join('');
}

function renderBookingsTable(data) {
  const countEl = document.getElementById('trips-count');
  if (countEl) countEl.textContent = data.length + ' records';
  
  const tbody = document.getElementById('trips-tbody');
  if (!tbody) return;
  
  if (data.length === 0) {
    tbody.innerHTML = '<tr><td colspan="9" class="empty">No bookings found</td></tr>';
    return;
  }
  
  const thead = tbody.previousElementSibling;
  if (thead && thead.tagName === 'THEAD') {
    thead.innerHTML = '<tr><th>Booking ID</th><th>Passenger</th><th>Route</th><th>Dates</th><th>Vehicle Type</th><th>Fare</th><th>Assigned</th><th>Status</th><th>Action</th></tr>';
  }
  
  tbody.innerHTML = data.map(b => {
    let statusBadge = '<span class="badge badge-orange">Pending</span>';
    if (b.status === 'approved') statusBadge = '<span class="badge badge-green">Approved</span>';
    if (b.status === 'rejected') statusBadge = '<span class="badge badge-red">Rejected</span>';
    
    return \`<tr>
      <td><code style="color:var(--primary);font-family:var(--mono);font-size:.72rem">\${b._id.substring(18)}</code></td>
      <td>\${b.passengerName}<br><small style="color:var(--muted)">\${b.passengerMobile}</small></td>
      <td>\${b.pickupLocation} → \${b.dropLocation}</td>
      <td style="font-size:.7rem">\${new Date(b.startDate).toLocaleDateString()}<br>\${new Date(b.endDate).toLocaleDateString()}</td>
      <td>\${b.vehicleType}</td>
      <td>₹\${b.estimatedFare}</td>
      <td>\${b.assignedVehicle || '—'}</td>
      <td>\${statusBadge}</td>
      <td style="display:flex;gap:.5rem">
        \${b.status === 'pending' ? \`
          <button class="btn-primary" style="padding:.3rem .6rem;font-size:.7rem" onclick="openApproveModal('\${b._id}')">Approve</button>
          <button class="btn-danger" style="padding:.3rem .6rem;font-size:.7rem" onclick="rejectBooking('\${b._id}')">Reject</button>
        \` : '—'}
      </td>
    </tr>\`;
  }).join('');
}

function updateStatCards(data) {
  const elDrivers = document.getElementById('s-drivers');
  if (elDrivers) elDrivers.textContent = data.totalPassengers;
  const elActiveDrivers = document.getElementById('s-active-drivers');
  if (elActiveDrivers) elActiveDrivers.textContent = \`\${data.pendingApprovals} pending approvals\`;
  
  const elVehicles = document.getElementById('s-vehicles');
  if (elVehicles) elVehicles.textContent = data.availableVehicles;
  const elActiveVehicles = document.getElementById('s-active-vehicles');
  if (elActiveVehicles) elActiveVehicles.textContent = 'Available';
  
  const elTrips = document.getElementById('s-trips');
  if (elTrips) elTrips.textContent = data.totalBookings;
  
  // Re-label stat cards to match the new backend stats
  document.querySelectorAll('.stat-label').forEach((el, i) => {
    if (i===0) el.textContent = 'Total Passengers';
    if (i===1) el.textContent = 'Available Vehicles';
    if (i===3) el.textContent = 'Total Bookings';
  });
}

// Global state for WhatsApp modal
let currentApproveBookingId = null;

async function openApproveModal(id) {
  currentApproveBookingId = id;
  // Load vehicles for assignment
  const res = await apiFetch('/admin/vehicles');
  if (res) {
    const data = await res.json();
    const select = document.getElementById('approve-vehicle-select');
    if (select) {
      select.innerHTML = (data.vehicles || data).map(v => \`<option value="\${v.plateNumber}">\${v.name} (\${v.type})</option>\`).join('');
    }
  }
  openModal('approve-booking');
}

async function confirmApproveBooking() {
  const select = document.getElementById('approve-vehicle-select');
  const assignedVehicle = select ? select.value : 'Assigned';
  
  const res = await apiFetch(\`/admin/bookings/\${currentApproveBookingId}/approve\`, {
    method: 'PATCH',
    body: JSON.stringify({ assignedVehicle })
  });
  if (!res) return;
  const data = await res.json();
  
  showToast('Booking approved!', 'success');
  loadBookings();
  
  // Show WhatsApp panel
  const waPanel = document.getElementById('whatsapp-panel');
  if (waPanel) {
    waPanel.style.display = 'block';
    const msg = \`Hello \${data.booking.passengerName}, your booking from \${data.booking.pickupLocation} to \${data.booking.dropLocation} is approved. Vehicle: \${assignedVehicle}\`;
    document.getElementById('wa-message-preview').textContent = msg;
    document.getElementById('wa-link').href = \`https://wa.me/91\${data.booking.passengerMobile}?text=\${encodeURIComponent(msg)}\`;
  }
}

// Copy WA message
window.copyWAMessage = function() {
  const msg = document.getElementById('wa-message-preview').textContent;
  navigator.clipboard.writeText(msg);
  showToast('Message copied!', 'info');
};

function renderMyBookingsTable(data) {
  // We'll reuse the "Drivers" tab space for "My Bookings" for passenger view
  const tbody = document.getElementById('drivers-tbody');
  if (!tbody) return;
  
  if (data.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="empty">No bookings found</td></tr>';
    return;
  }
  
  const thead = tbody.previousElementSibling;
  if (thead && thead.tagName === 'THEAD') {
    thead.innerHTML = '<tr><th>Route</th><th>Dates</th><th>Vehicle Type</th><th>Fare</th><th>Status</th><th>Assigned</th></tr>';
  }
  
  tbody.innerHTML = data.map(b => {
    let statusBadge = '<span class="badge badge-orange">Pending</span>';
    if (b.status === 'approved') statusBadge = '<span class="badge badge-green">Approved</span>';
    if (b.status === 'rejected') statusBadge = '<span class="badge badge-red">Rejected</span>';
    return \`
    <tr>
      <td>\${b.pickupLocation} → \${b.dropLocation}</td>
      <td>\${new Date(b.startDate).toLocaleDateString()} to \${new Date(b.endDate).toLocaleDateString()}</td>
      <td>\${b.vehicleType}</td>
      <td>₹\${b.estimatedFare}</td>
      <td>\${statusBadge}</td>
      <td>\${b.assignedVehicle || '—'}</td>
    </tr>
  \`}).join('');
}
`;

// Insert the new render functions right before </script>
const lastScriptIdx = html.lastIndexOf('</script>');
html = html.substring(0, lastScriptIdx) + '\n' + renderFunctions + '\n</script>' + html.substring(lastScriptIdx + 9);

// Fix new passenger creation form in passenger dashboard
// Actually let's just make the "Add Vehicle" use the new schema
const vehicleHTMLFix = `
      <div class="form-group"><label>Vehicle Name</label><input id="fv-name" placeholder="Innova Crysta"/></div>
      <div class="form-group"><label>Plate Number</label><input id="fv-plate" placeholder="PB-01-ZZ-9999"/></div>
      <div class="form-group"><label>Type</label><select id="fv-type"><option>4-Seater Car</option><option>8-Seater Van</option><option>Bus</option></select></div>
`;
html = html.replace(/<div class="form-group"><label>Vehicle ID<\/label>[\s\S]*?<div class="form-group"><label>Year<\/label>.*?<\/div>/, vehicleHTMLFix);

// Override addVehicle to use the new fields
html = html.replace(/async function addVehicle\([^)]*\)\s*{[^}]*body: JSON.stringify\([^)]*\)[\s\S]*?loadVehicles\(\);\n}/, `
async function addVehicle() {
  const name = document.getElementById('fv-name').value;
  const plateNumber = document.getElementById('fv-plate').value;
  const type = document.getElementById('fv-type').value;
  const res = await apiFetch('/admin/vehicles', {
    method: 'POST',
    body: JSON.stringify({ name, type, plateNumber })
  });
  if (!res) return;
  showToast('Vehicle added!', 'success');
  closeModal('vehicle');
  loadVehicles();
}
`);

// Rename Tabs to match
html = html.replace(/'drivers'\)/g, "'my-bookings')");
html = html.replace(/<button class="tab active" onclick="switchTab\('my-bookings'\)">👨‍✈️ Drivers<\/button>/, `<button class="tab active" onclick="switchTab('my-bookings')">📍 Bookings</button>`);
html = html.replace(/<div id="tab-drivers">/, '<div id="tab-my-bookings">');

// For Passenger view, add a "Create Booking" UI to tab-my-bookings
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

// Rename "All Drivers" section to "My Bookings"
html = html.replace(/<div class="section-title">All Drivers<\/div>/, '<div class="section-title">My Bookings</div>');

fs.writeFileSync('public/index.html', html, 'utf8');
console.log('Added render functions and fixed HTML fields');
