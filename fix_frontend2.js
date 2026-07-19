const fs = require('fs');
let html = fs.readFileSync('public/index.html', 'utf8');

const newFunctions = `
// ─── NEW JWT API FUNCTIONS ────────────────────────────────────────

async function loadPassengers() {
  const res = await apiFetch('/admin/passengers');
  if (!res) return;
  const data = await res.json();
  if (typeof renderPassengersTable === 'function') renderPassengersTable(data.passengers || data);
}

async function approvePassenger(id) {
  const res = await apiFetch(\`/admin/passengers/\${id}/approve\`, { method: 'PATCH' });
  if (!res) return;
  showToast('Passenger approved!', 'success');
  loadPassengers();
}

async function deletePassenger(id) {
  const res = await apiFetch(\`/admin/passengers/\${id}\`, { method: 'DELETE' });
  if (!res) return;
  showToast('Passenger deleted', 'success');
  loadPassengers();
}

async function loadVehicles() {
  const res = await apiFetch('/admin/vehicles');
  if (!res) return;
  const data = await res.json();
  if (typeof renderVehiclesTable === 'function') renderVehiclesTable(data.vehicles || data);
}

async function addVehicle(name, type, plateNumber) {
  const res = await apiFetch('/admin/vehicles', {
    method: 'POST',
    body: JSON.stringify({ name, type, plateNumber })
  });
  if (!res) return;
  showToast('Vehicle added!', 'success');
  loadVehicles();
}

async function deleteVehicle(id) {
  const res = await apiFetch(\`/admin/vehicles/\${id}\`, { method: 'DELETE' });
  if (!res) return;
  showToast('Vehicle deleted', 'success');
  loadVehicles();
}

async function loadBookings() {
  const res = await apiFetch('/admin/bookings');
  if (!res) return;
  const data = await res.json();
  if (typeof renderBookingsTable === 'function') renderBookingsTable(data.bookings || data);
}

async function approveBooking(id, assignedVehicle) {
  const res = await apiFetch(\`/admin/bookings/\${id}/approve\`, {
    method: 'PATCH',
    body: JSON.stringify({ assignedVehicle })
  });
  if (!res) return;
  showToast('Booking approved!', 'success');
  loadBookings();
}

async function rejectBooking(id) {
  const res = await apiFetch(\`/admin/bookings/\${id}/reject\`, { method: 'PATCH' });
  if (!res) return;
  showToast('Booking rejected', 'success');
  loadBookings();
}

async function loadStats() {
  const res = await apiFetch('/admin/stats');
  if (!res) return;
  const data = await res.json();
  if (typeof updateStatCards === 'function') updateStatCards(data);
}

async function createBooking(pickupLocation, dropLocation, startDate, endDate, vehicleType) {
  const res = await apiFetch('/booking', {
    method: 'POST',
    body: JSON.stringify({ pickupLocation, dropLocation, startDate, endDate, vehicleType })
  });
  if (!res) return;
  const data = await res.json();
  if (res.ok) {
    showToast(\`Booking created! Estimated fare: ₹\${data.booking?.estimatedFare || data.estimatedFare}\`, 'success');
    loadMyBookings();
  } else {
    showToast(data.message || 'Booking failed', 'error');
  }
}

async function loadMyBookings() {
  const res = await apiFetch('/booking/my');
  if (!res) return;
  const data = await res.json();
  if (typeof renderMyBookingsTable === 'function') renderMyBookingsTable(data.bookings || data);
}

// Ensure showToast exists if missing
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
`;

html = html.replace('</script>', newFunctions + '\n</script>');
fs.writeFileSync('public/index.html', html, 'utf8');
console.log('Appended new API functions to index.html');
