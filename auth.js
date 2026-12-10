function showLogin() {
  document.getElementById('loginDiv').style.display = '';
  document.getElementById('signupDiv').style.display = 'none';
  document.getElementById('userDiv').style.display = 'none';
  document.getElementById('signupError').textContent = '';
}

function showSignup() {
  document.getElementById('loginDiv').style.display = 'none';
  document.getElementById('signupDiv').style.display = '';
  document.getElementById('userDiv').style.display = 'none';
  document.getElementById('loginError').textContent = '';
}

function showUser(username) {
  document.getElementById('loginDiv').style.display = 'none';
  document.getElementById('signupDiv').style.display = 'none';
  document.getElementById('userDiv').style.display = '';
  document.getElementById('currentUser').textContent = 'Logged in as: ' + username;
  document.getElementById('mainApp').style.display = '';
  window.currentUser = username;
  sessionStorage.setItem('billionCallUser', username);
}

async function signup(event) {
  event.preventDefault();
  const username = document.getElementById('signupUsername').value.trim();
  const password = document.getElementById('signupPassword').value;
  const errorElement = document.getElementById('signupError');
  errorElement.textContent = '';

  if (!username || !password) {
    errorElement.textContent = 'Enter a username and password to create your account.';
    return;
  }
  if (username.length < 3 || username.length > 32) {
    errorElement.textContent = 'Username must be 3 to 32 characters.';
    return;
  }
  if (password.length < 6) {
    errorElement.textContent = 'Password must be at least 6 characters.';
    return;
  }

  try {
    const res = await fetch('accounts.php', {
      method: 'POST',
      headers: {'Content-Type': 'application/x-www-form-urlencoded'},
      body: new URLSearchParams({action: 'signup', username, password})
    });
    const data = await res.json();
    if (res.ok && data.success) {
      showUser(data.username || username);
    } else {
      errorElement.textContent = data.error || 'Signup failed';
    }
  } catch (err) {
    errorElement.textContent = 'Could not connect to the server';
  }
}

async function login(event) {
  event.preventDefault();
  const username = document.getElementById('loginUsername').value.trim();
  const password = document.getElementById('loginPassword').value;
  const errorElement = document.getElementById('loginError');
  errorElement.textContent = '';

  if (!username || !password) {
    errorElement.textContent = 'Enter your account username and password.';
    return;
  }

  try {
    const res = await fetch('accounts.php', {
      method: 'POST',
      headers: {'Content-Type': 'application/x-www-form-urlencoded'},
      body: new URLSearchParams({action: 'login', username, password})
    });
    const data = await res.json();
    if (res.ok && data.success) {
      showUser(data.username || username);
    } else {
      errorElement.textContent = data.error || 'Login failed';
    }
  } catch (err) {
    errorElement.textContent = 'Could not connect to the server';
  }
}

document.getElementById('showSignupBtn').onclick = showSignup;
document.getElementById('showLoginBtn').onclick = showLogin;
document.getElementById('signupDiv').onsubmit = signup;
document.getElementById('loginDiv').onsubmit = login;
document.getElementById('logoutBtn').onclick = function() {
  window.currentUser = null;
  sessionStorage.removeItem('billionCallUser');
  document.getElementById('mainApp').style.display = 'none';
  showLogin();
};

const savedUser = sessionStorage.getItem('billionCallUser');
if (savedUser) {
  showUser(savedUser);
} else {
  showLogin();
}
