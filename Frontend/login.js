const apiUrl = 'http://localhost:4000/api';

const loginForm = document.getElementById('login-form');
const loginEmail = document.getElementById('login-email');
const loginPassword = document.getElementById('login-password');
const loginMsg = document.getElementById('login-message');

const registerForm = document.getElementById('register-form');
const registerEmail = document.getElementById('register-email');
const registerPassword = document.getElementById('register-password');
const registerMsg = document.getElementById('register-message');

// Login
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginMsg.textContent = '';
    try {
      const res = await fetch(`${apiUrl}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail.value, password: loginPassword.value }),
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('token', data.token);
        window.location = 'index.html'; // Change if your dashboard is a different file
      } else {
        loginMsg.textContent = data.error || 'Login failed';
      }
    } catch (err) {
      loginMsg.textContent = 'Network error. Please try again.';
      console.error(err);
    }
  });
}

// Register
if (registerForm) {
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    registerMsg.textContent = '';
    try {
      const res = await fetch(`${apiUrl}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: registerEmail.value, password: registerPassword.value }),
      });
      const data = await res.json();
      if (res.ok) {
        registerMsg.textContent = data.message + " Redirecting to login...";
        setTimeout(() => {
          window.location = 'login.html'; // Change if you want to redirect elsewhere
        }, 1500); // 1.5 sec delay so user sees the message
      } else {
        registerMsg.textContent = data.error || 'Registration failed';
      }
    } catch (err) {
      registerMsg.textContent = 'Network error. Please try again.';
      console.error(err);
    }
  });
}