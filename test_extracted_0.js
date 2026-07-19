
function nullFetch(){return new Promise(()=>{});}

const API = '';

// ─── LIVE TERMINAL ────────────────────────────────────────────────
function termLog(line, cls='t-info') {
  const el = document.getElementById('liveTerminal');
  if (!el) return;
  const d = document.createElement('div');
  d.className = 't-line ' + cls;
  d.textContent = line;
  el.appendChild(d);
  el.scrollTop = el.scrollHeight;
}
function clearTerminal() {
  const el = document.getElementById('liveTerminal');
  el.innerHTML = '<div class="t-line t-ok">// Terminal cleared ✓ Ready for next operation...</div>';
}

// ─── MODAL ────────────────────────────────────────────────────────
function openModal(type) { document.getElementById('modal-'+type).classList.add('open'); }
function closeModal(type) { document.getElementById('modal-'+type).classList.remove('open'); }

// ─── PAGE NAVIGATION ─────────────────────────────────────────────
function showPage(name) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('page-' + name).classList.add('active');
  event.target.classList.add('active');
  if (name === 'data')      loadAllTabs();
  if (name === 'indexes')   loadIndexes();
  if (name === 'analytics') loadAnalytics();
}

// ─── TOAST ───────────────────────────────────────────────────────
function toast(msg, isErr=false) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.style.borderColor = isErr ? 'var(--red)' : 'var(--green)';
  t.style.color = isErr ? 'var(--red)' : 'var(--green)';
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3000);
}

// ─── SEED DB ─────────────────────────────────────────────────────
async function seedDB() {
  toast('⏳ Seeding database...');
  try {
    await nullFetch('/api/seed', { method: 'POST' });
    toast('✅ Database seeded! Reloading...');
    setTimeout(() => location.reload(), 1500);
  } catch(e) { toast('❌ Seed failed: run "npm run seed" in terminal', true); }
}

// ─── STATS ───────────────────────────────────────────────────────
async function loadStats() {
  try {
    const s = await nullFetch('/api/stats').then(r => r.json());
    document.getElementById('s-drivers').textContent = s.drivers;
    document.getElementById('s-active-drivers').textContent = `${s.activeDrivers} active`;
    document.getElementById('s-vehicles').textContent = s.vehicles;
    document.getElementById('s-active-vehicles').textContent = `${s.activeVehicles} active`;
    document.getElementById('s-passengers').textContent = s.passengers;
    document.getElementById('s-trips').textContent = s.trips;
    document.getElementById('s-completed').textContent = `${s.completedTrips} completed`;
    document.getElementById('s-routes').textContent = s.routes;
    document.getElementById('s-revenue').textContent = '₹' + s.totalRevenue.toLocaleString('en-IN');
    document.getElementById('s-avg-fare').textContent = `Avg ₹${s.avgFare} per trip`;
    loadCharts();
  } catch(e) { console.error('Stats error:', e); }
}

// ─── CHARTS ──────────────────────────────────────────────────────
let charts = {};
function destroyChart(id) { if (charts[id]) { charts[id].destroy(); delete charts[id]; } }

async function loadCharts() {
  try {
    const [rev, status, pay, veh] = await Promise.all([
      nullFetch('/api/analytics/revenue').then(r=>r.json()),
      nullFetch('/api/analytics/trips').then(r=>r.json()),
      nullFetch('/api/analytics/payment').then(r=>r.json()),
      nullFetch('/api/analytics/vehicles').then(r=>r.json())
    ]);

    const palette = ['#00c6ff','#00e87b','#ff7c2a','#a855f7','#ff4d6d','#06b6d4','#fbbf24'];

    destroyChart('revenue');
    charts.revenue = new Chart(document.getElementById('revenueChart'), {
      type:'bar',
      data:{ labels: rev.map(r=>r._id), datasets:[{ label:'Revenue (₹)', data: rev.map(r=>r.totalRevenue), backgroundColor: palette, borderRadius:8 }] },
      options:{ responsive:true, maintainAspectRatio:false, plugins:{ legend:{display:false} }, scales:{ x:{ticks:{color:'#6b82a8'}}, y:{ticks:{color:'#6b82a8'}} } }
    });

    destroyChart('tripStatus');
    charts.tripStatus = new Chart(document.getElementById('tripStatusChart'), {
      type:'doughnut',
      data:{ labels: status.map(s=>s._id), datasets:[{ data: status.map(s=>s.count), backgroundColor: palette, borderWidth:0 }] },
      options:{ responsive:true, maintainAspectRatio:false, plugins:{ legend:{ labels:{color:'#e2e8f0'} } } }
    });

    destroyChart('payment');
    charts.payment = new Chart(document.getElementById('paymentChart'), {
      type:'pie',
      data:{ labels: pay.map(p=>p._id), datasets:[{ data: pay.map(p=>p.count), backgroundColor: palette, borderWidth:0 }] },
      options:{ responsive:true, maintainAspectRatio:false, plugins:{ legend:{ labels:{color:'#e2e8f0'} } } }
    });

    destroyChart('vehicle');
    charts.vehicle = new Chart(document.getElementById('vehicleChart'), {
      type:'bar',
      data:{ labels: veh.map(v=>v._id), datasets:[{ label:'Revenue (₹)', data: veh.map(v=>v.totalRevenue), backgroundColor: palette, borderRadius:8 }] },
      options:{ responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}}, scales:{ x:{ticks:{color:'#6b82a8'}}, y:{ticks:{color:'#6b82a8'}} } }
    });
  } catch(e) { console.error('Charts error:', e); }
}

// ─── DATA TABS ───────────────────────────────────────────────────
function switchTab(name) {
  ['drivers','vehicles','passengers','trips','routes'].forEach(t => {
    document.getElementById('tab-'+t).style.display = t===name ? 'block' : 'none';
  });
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  event.target.classList.add('active');
  if (name === 'drivers')    loadDrivers();
  if (name === 'vehicles')   loadVehicles();
  if (name === 'passengers') loadPassengers();
  if (name === 'trips')      loadTrips();
  if (name === 'routes')     loadRoutes();
}

function statusBadge(s) {
  const cls = { active:'green', inactive:'red', completed:'green', cancelled:'red', ongoing:'blue', maintenance:'orange', success:'green', pending:'orange', refunded:'orange' };
  return `<span class="badge badge-${cls[s]||'blue'}">${s}</span>`;
}

async function loadAllTabs() { loadDrivers(); }

async function loadDrivers() {
  try {
    const data = await nullFetch('/api/drivers').then(r=>r.json());
    document.getElementById('drivers-count').textContent = data.length + ' records';
    document.getElementById('drivers-tbody').innerHTML = data.map(d => `
      <tr>
        <td><code style="color:var(--primary);font-family:var(--mono);font-size:.72rem">${d.driver_id}</code></td>
        <td><strong>${d.name}</strong></td>
        <td>${d.age}</td>
        <td>${d.contact?.address?.city || '—'}</td>
        <td>${(d.total_trips||0).toLocaleString()}</td>
        <td>₹${(d.earnings||0).toLocaleString('en-IN')}</td>
        <td>${statusBadge(d.status)}</td>
        <td>${d.verified ? '<span style="color:var(--green)">✓</span>' : '<span style="color:var(--red)">✗</span>'}</td>
        <td><button class="btn-danger" onclick="deleteDriver('${d.driver_id}')">Delete</button></td>
      </tr>`).join('');
  } catch(e) { document.getElementById('drivers-tbody').innerHTML = `<tr><td colspan="9" class="empty">Error loading data</td></tr>`; }
}

async function loadVehicles() {
  try {
    const data = await nullFetch('/api/vehicles').then(r=>r.json());
    document.getElementById('vehicles-count').textContent = data.length + ' records';
    document.getElementById('vehicles-tbody').innerHTML = data.map(v => `
      <tr>
        <td><code style="color:var(--primary);font-family:var(--mono);font-size:.72rem">${v.vehicle_id}</code></td>
        <td>${v.registration_number||'—'}</td>
        <td>${v.brand}</td>
        <td>${v.model}</td>
        <td><span class="badge badge-blue">${v.type}</span></td>
        <td><span class="badge badge-purple">${v.fuel_type}</span></td>
        <td>${v.capacity}</td>
        <td>${(v.kilometers_driven||0).toLocaleString()} km</td>
        <td>${statusBadge(v.status)}</td>
        <td><button class="btn-danger" onclick="deleteVehicle('${v.vehicle_id}')">Delete</button></td>
      </tr>`).join('');
  } catch(e) { }
}

async function loadPassengers() {
  try {
    const data = await nullFetch('/api/passengers').then(r=>r.json());
    document.getElementById('passengers-count').textContent = data.length + ' records';
    document.getElementById('passengers-tbody').innerHTML = data.map(p => {
      const mem = { gold:'orange', platinum:'purple', silver:'blue' };
      return `<tr>
        <td><code style="color:var(--primary);font-family:var(--mono);font-size:.72rem">${p.passenger_id}</code></td>
        <td>${p.name}</td><td>${p.age}</td>
        <td>${p.home_location?.city||'—'}</td>
        <td>${p.trips_taken}</td>
        <td><span class="badge badge-${mem[p.membership]||'blue'}">${p.membership}</span></td>
        <td>₹${p.wallet_balance}</td>
        <td>${(p.payment_methods||[]).join(', ')}</td>
        <td><button class="btn-danger" onclick="deletePassenger('${p.passenger_id}')">Delete</button></td>
      </tr>`;
    }).join('');
  } catch(e) { }
}

async function loadTrips() {
  try {
    const data = await nullFetch('/api/trips').then(r=>r.json());
    document.getElementById('trips-count').textContent = data.length + ' records';
    document.getElementById('trips-tbody').innerHTML = data.map(t => `
      <tr>
        <td><code style="color:var(--primary);font-family:var(--mono);font-size:.72rem">${t.trip_id}</code></td>
        <td>${t.driver_id}</td><td>${t.passenger_id}</td>
        <td style="max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${t.pickup?.location||'—'}</td>
        <td style="max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${t.dropoff?.location||'—'}</td>
        <td>${t.distance_km} km</td>
        <td>₹${t.fare}</td>
        <td>${t.payment?.method||'—'}</td>
        <td>${statusBadge(t.status)}</td>
        <td>${t.rating?.driver_rating ? '⭐'.repeat(Math.round(t.rating.driver_rating)) : '—'}</td>
      </tr>`).join('');
  } catch(e) { }
}

async function loadRoutes() {
  try {
    const data = await nullFetch('/api/routes').then(r=>r.json());
    document.getElementById('routes-count').textContent = data.length + ' records';
    document.getElementById('routes-tbody').innerHTML = data.map(r => `
      <tr>
        <td><code style="color:var(--primary);font-family:var(--mono);font-size:.72rem">${r.route_id}</code></td>
        <td>${r.route_name}</td>
        <td>${r.origin}</td><td>${r.destination}</td>
        <td>${r.distance_km} km</td>
        <td>${r.estimated_time_min} min</td>
        <td>${r.stops?.length||0} stops</td>
        <td>₹${r.base_fare}</td>
        <td>${r.avg_daily_trips}</td>
      </tr>`).join('');
  } catch(e) { }
}

// ─── DRIVER CRUD ─────────────────────────────────────────────────
async function addDriver() {
  const driver = {
    driver_id: document.getElementById('f-driver_id').value,
    name: document.getElementById('f-name').value,
    age: parseInt(document.getElementById('f-age').value) || 0,
    license_number: document.getElementById('f-license').value,
    license_type: 'commercial',
    contact: { phone: document.getElementById('f-phone').value, address: { city: document.getElementById('f-city').value } },
    vehicle_id: document.getElementById('f-vehicle').value,
    ratings: [], status: document.getElementById('f-status').value,
    total_trips: 0, earnings: 0, languages: [], experience_years: 0, verified: false,
    joining_date: new Date().toISOString()
  };
  if (!driver.driver_id || !driver.name) return toast('❌ Driver ID and Name required', true);
  termLog(`> db.drivers.insertOne({`, 't-cmd');
  termLog(`    driver_id: "${driver.driver_id}", name: "${driver.name}",`, 't-cmd');
  termLog(`    age: ${driver.age}, status: "${driver.status}",`, 't-cmd');
  termLog(`    contact: { address: { city: "${driver.contact.address.city}" } },`, 't-cmd');
  termLog(`    ratings: [], languages: [], verified: false`, 't-cmd');
  termLog(`})`, 't-cmd');
  try {
    const res = await nullFetch('/api/drivers', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(driver) });
    const json = await res.json();
    if (json.success) {
      termLog(`✓ Acknowledged: true`, 't-ok');
      termLog(`✓ insertedId: ${json.insertedId}`, 't-ok');
      toast('✅ Driver added!'); closeModal('driver'); loadDrivers(); loadStats();
    } else {
      termLog(`✗ Error: ${json.error}`, 't-err');
      toast('❌ ' + (json.error || 'Failed'), true);
    }
  } catch(e) { termLog(`✗ Connection error`, 't-err'); toast('❌ Error', true); }
}

async function deleteDriver(id) {
  
  termLog(`> db.drivers.deleteOne({ driver_id: "${id}" })`, 't-cmd');
  const res = await nullFetch('/api/drivers/' + id, { method:'DELETE' });
  const json = await res.json();
  if (json.deletedCount > 0) {
    termLog(`✓ deletedCount: ${json.deletedCount}`, 't-ok');
    toast('✅ Driver deleted'); loadDrivers(); loadStats();
  } else {
    termLog(`✗ No document matched that filter`, 't-err');
    toast('❌ Not found', true);
  }
}

// ─── PASSENGER CRUD ───────────────────────────────────────────────
async function addPassenger() {
  const p = {
    passenger_id: document.getElementById('fp-id').value,
    name: document.getElementById('fp-name').value,
    age: parseInt(document.getElementById('fp-age').value) || 0,
    gender: 'Other',
    contact: { phone: document.getElementById('fp-phone').value },
    home_location: { city: document.getElementById('fp-city').value },
    trips_taken: 0, ratings_given: [],
    payment_methods: [document.getElementById('fp-payment').value],
    membership: document.getElementById('fp-membership').value,
    wallet_balance: parseInt(document.getElementById('fp-wallet').value) || 0,
    joining_date: new Date().toISOString()
  };
  if (!p.passenger_id || !p.name) return toast('❌ Passenger ID and Name required', true);
  termLog(`> db.passengers.insertOne({`, 't-cmd');
  termLog(`    passenger_id: "${p.passenger_id}", name: "${p.name}",`, 't-cmd');
  termLog(`    membership: "${p.membership}", wallet_balance: ${p.wallet_balance},`, 't-cmd');
  termLog(`    payment_methods: ["${p.payment_methods[0]}"], trips_taken: 0`, 't-cmd');
  termLog(`})`, 't-cmd');
  try {
    const res = await nullFetch('/api/passengers', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(p) });
    const json = await res.json();
    if (json.success) {
      termLog(`✓ Acknowledged: true, insertedId: ${json.insertedId}`, 't-ok');
      toast('✅ Passenger added!'); closeModal('passenger'); loadPassengers(); loadStats();
    } else {
      termLog(`✗ Error: ${json.error}`, 't-err');
      toast('❌ ' + (json.error || 'Failed'), true);
    }
  } catch(e) { toast('❌ Error', true); }
}

async function deletePassenger(id) {
  
  termLog(`> db.passengers.deleteOne({ passenger_id: "${id}" })`, 't-cmd');
  const res = await nullFetch('/api/passengers/' + id, { method:'DELETE' });
  const json = await res.json();
  if (json.deletedCount > 0) {
    termLog(`✓ deletedCount: ${json.deletedCount}`, 't-ok');
    toast('✅ Passenger deleted'); loadPassengers(); loadStats();
  } else {
    termLog(`✗ No document matched that filter`, 't-err');
    toast('❌ Not found', true);
  }
}

// ─── VEHICLE CRUD ────────────────────────────────────────────────
async function addVehicle() {
  const v = {
    vehicle_id: document.getElementById('fv-id').value,
    registration_number: document.getElementById('fv-reg').value,
    brand: document.getElementById('fv-brand').value,
    model: document.getElementById('fv-model').value,
    type: document.getElementById('fv-type').value,
    fuel_type: document.getElementById('fv-fuel').value,
    capacity: parseInt(document.getElementById('fv-cap').value) || 4,
    year: parseInt(document.getElementById('fv-year').value) || 2023,
    features: ['AC','GPS'], status: 'active', kilometers_driven: 0,
    maintenance: { last_service: new Date().toISOString() },
  };
  if (!v.vehicle_id || !v.brand) return toast('❌ Vehicle ID and Brand required', true);
  termLog(`> db.vehicles.insertOne({`, 't-cmd');
  termLog(`    vehicle_id: "${v.vehicle_id}", brand: "${v.brand}",`, 't-cmd');
  termLog(`    model: "${v.model}", type: "${v.type}", fuel_type: "${v.fuel_type}",`, 't-cmd');
  termLog(`    capacity: ${v.capacity}, status: "active", features: ["AC","GPS"]`, 't-cmd');
  termLog(`})`, 't-cmd');
  try {
    const res = await nullFetch('/api/vehicles', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(v) });
    const json = await res.json();
    if (json.success) {
      termLog(`✓ Acknowledged: true, insertedId: ${json.insertedId}`, 't-ok');
      toast('✅ Vehicle added!'); closeModal('vehicle'); loadVehicles(); loadStats();
    } else {
      termLog(`✗ Error: ${json.error}`, 't-err');
      toast('❌ ' + (json.error || 'Failed'), true);
    }
  } catch(e) { toast('❌ Error', true); }
}

async function deleteVehicle(id) {
  
  termLog(`> db.vehicles.deleteOne({ vehicle_id: "${id}" })`, 't-cmd');
  const res = await nullFetch('/api/vehicles/' + id, { method:'DELETE' });
  const json = await res.json();
  if (json.deletedCount > 0) {
    termLog(`✓ deletedCount: ${json.deletedCount}`, 't-ok');
    toast('✅ Vehicle deleted'); loadVehicles(); loadStats();
  } else {
    termLog(`✗ No document found`, 't-err');
    toast('❌ Not found', true);
  }
}

// ─── QUERIES ─────────────────────────────────────────────────────
const catColors = {
  'Comparison':'blue','Logical':'green','Element':'purple','Array Query':'orange',
  'Nested Document':'teal','Update Operator':'red','Aggregation':'purple'
};
const qCategories = [
  'Comparison','Comparison','Comparison','Comparison','Comparison','Comparison',
  'Logical','Logical','Logical','Logical',
  'Element','Element',
  'Array Query','Array Query','Array Query',
  'Nested Document','Nested Document','Nested Document',
  'Update Operator','Update Operator','Update Operator','Update Operator','Update Operator',
  'Update Operator','Update Operator','Update Operator','Update Operator','Update Operator','Update Operator','Update Operator','Update Operator',
  'Aggregation','Aggregation','Aggregation','Aggregation','Aggregation'
];

async function runAllQueries() {
  const btn = document.getElementById('run-queries-btn');
  btn.innerHTML = '<span class="loader"></span> Running...';
  btn.disabled = true;
  try {
    const res = await nullFetch('/api/queries/demo').then(r=>r.json());
    const grid = document.getElementById('queryGrid');
    grid.innerHTML = '';
    const entries = Object.entries(res.results);
    entries.forEach(([key, q], i) => {
      const cat = qCategories[i] || 'Query';
      const col = catColors[cat] || 'blue';
      const card = document.createElement('div');
      card.className = 'query-card';
      card.id = 'qcard-'+i;
      card.innerHTML = `
        <div class="query-header" onclick="toggleQuery(${i})">
          <span class="query-num">Q${String(i+1).padStart(2,'0')}</span>
          <span class="query-label">${q.label}</span>
          <span class="query-cat" style="color:var(--${col})">${cat}</span>
          <span class="query-toggle">▼</span>
        </div>
        <div class="query-body">
          <div class="query-code">${q.query}</div>
          <div style="font-size:.72rem;color:var(--muted);margin-bottom:.5rem">Result (${q.data?.length||0} document${(q.data?.length||0)!==1?'s':''}):</div>
          ${(q.data||[]).slice(0,5).map(d => `<div class="result-row">${JSON.stringify(d, null, 0)}</div>`).join('')}
          ${(q.data||[]).length > 5 ? `<div style="font-size:.7rem;color:var(--muted);margin-top:.3rem">...and ${q.data.length-5} more</div>` : ''}
        </div>`;
      grid.appendChild(card);
    });
    toast(`✅ ${entries.length} queries executed successfully!`);
  } catch(e) {
    toast('❌ Query error: ' + e.message, true);
    document.getElementById('queryGrid').innerHTML = '<div class="empty">Error running queries. Make sure DB is seeded.</div>';
  }
  btn.innerHTML = '▶ Run All Queries';
  btn.disabled = false;
}

function toggleQuery(i) {
  const c = document.getElementById('qcard-'+i);
  c.classList.toggle('open');
}

// ─── INDEXES ─────────────────────────────────────────────────────
async function loadIndexes() {
  try {
    const data = await nullFetch('/api/queries/indexes').then(r=>r.json());
    const html = Object.entries(data).map(([coll, indexes]) => `
      <div style="margin-bottom:1.5rem">
        <div style="font-size:.85rem;font-weight:700;color:var(--text);margin-bottom:.75rem;text-transform:capitalize">
          📑 ${coll} Collection (${indexes.length} indexes)
        </div>
        ${indexes.map(idx => {
          const keys = JSON.stringify(idx.key);
          let type = 'Single Field';
          if (Object.keys(idx.key).length > 1) type = 'Compound';
          const col = type==='Compound' ? 'green' : 'blue';
          return `<div class="idx-card">
            <div class="idx-name">${idx.name}</div>
            <div class="idx-detail">
              <span style="color:var(--${col})">${type} Index</span>
              ${idx.unique ? ' · <span style="color:var(--orange)">Unique</span>' : ''}
              · Keys: <code style="color:#93c5fd;font-size:.7rem">${keys}</code>
            </div>
          </div>`;
        }).join('')}
      </div>`).join('');
    document.getElementById('indexes-content').innerHTML = html;
  } catch(e) { document.getElementById('indexes-content').innerHTML = '<div class="empty">Error loading indexes</div>'; }
}

// ─── ANALYTICS ───────────────────────────────────────────────────
async function loadAnalytics() {
  try {
    const [driversData, revData] = await Promise.all([
      nullFetch('/api/analytics/drivers').then(r=>r.json()),
      nullFetch('/api/analytics/revenue').then(r=>r.json())
    ]);

    const palette = ['#00c6ff','#00e87b','#ff7c2a','#a855f7','#ff4d6d','#06b6d4','#fbbf24','#34d399','#f472b6','#60a5fa'];

    destroyChart('earnings');
    charts.earnings = new Chart(document.getElementById('earningsChart'), {
      type:'bar',
      data:{
        labels: driversData.map(d=>d._id),
        datasets:[{ label:'Revenue (₹)', data: driversData.map(d=>d.totalEarnings), backgroundColor: palette, borderRadius:8 }]
      },
      options:{ responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}}, scales:{ x:{ticks:{color:'#6b82a8'}}, y:{ticks:{color:'#6b82a8'}} }, indexAxis:'y' }
    });

    destroyChart('routeTrips');
    charts.routeTrips = new Chart(document.getElementById('routeTripsChart'), {
      type:'bar',
      data:{
        labels: revData.map(r=>r._id),
        datasets:[{ label:'Trips', data: revData.map(r=>r.tripCount), backgroundColor: palette, borderRadius:8 }]
      },
      options:{ responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}}, scales:{ x:{ticks:{color:'#6b82a8'}}, y:{ticks:{color:'#6b82a8'}} } }
    });

    // Aggregation table
    document.getElementById('agg-tbody').innerHTML = driversData.map(d => `
      <tr>
        <td><code style="color:var(--primary);font-family:var(--mono);font-size:.72rem">${d._id}</code></td>
        <td>₹${d.totalEarnings.toLocaleString('en-IN')}</td>
        <td>${d.totalTrips}</td>
        <td>₹${Math.round(d.avgFare||0)}</td>
      </tr>`).join('');
  } catch(e) { console.error('Analytics error:', e); }
}

// ─── INIT ─────────────────────────────────────────────────────────
loadStats();
