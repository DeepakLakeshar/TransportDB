const fs = require('fs');

let html = fs.readFileSync('public/index.html', 'utf8');

const loginStyles = `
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

if (!html.includes('#loginScreen {')) {
  html = html.replace('</style>', loginStyles + '\n</style>');
}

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
<div id="appScreen" style="display:none">
`;

if (!html.includes('<div id="loginScreen">')) {
  // Replace the start of the app layout
  html = html.replace('<header>', loginHTML + '<header>');
  
  // Close the appScreen div right before the script tag
  html = html.replace('<script>', '</div>\n<script>');
}

const loginScripts = `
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
  
  // Add logout button to header if it doesn't exist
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
      // Hide passenger specific tabs, show admin
      document.querySelectorAll('.nav-btn').forEach(btn => {
        if (['Data', 'Queries', 'Analytics'].includes(btn.textContent)) btn.style.display = 'block';
      });
    } else {
      // Hide admin specific tabs
      document.querySelectorAll('.nav-btn').forEach(btn => {
        if (['Data', 'Queries', 'Analytics', 'Dashboard'].includes(btn.textContent)) {
          btn.style.display = 'none';
        }
      });
      // Show passenger tabs if needed
    }
  } else {
    document.getElementById('loginScreen').style.display = 'flex';
    document.getElementById('appScreen').style.display = 'none';
  }
}
window.addEventListener('load', initAuth);
`;

if (!html.includes('switchRole(role)')) {
  html = html.replace('</script>', loginScripts + '\n</script>');
}

fs.writeFileSync('public/index.html', html, 'utf8');
console.log("Login UI injected");
