const apiUrl = 'http://localhost:4000/api/tasks';

const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const tasksList = document.getElementById('tasks-list');
const themeToggle = document.getElementById('theme-toggle');

// THEME TOGGLE
function setTheme(theme) {
  document.body.setAttribute('data-theme', theme);
  if (theme === 'dark') {
    themeToggle.textContent = '☀️';
  } else {
    themeToggle.textContent = '🌙';
  }
  localStorage.setItem('theme', theme);
}

themeToggle.addEventListener('click', () => {
  const current = document.body.getAttribute('data-theme') || 'light';
  setTheme(current === 'light' ? 'dark' : 'light');
});
(function initTheme() {
  const saved = localStorage.getItem('theme');
  setTheme(saved === 'dark' ? 'dark' : 'light');
})();

function getToken() {
  return localStorage.getItem('token');
}

// TASKS
async function fetchTasks() {
  const token = getToken();
  if (!token) {
    window.location = 'login.html';
    return;
  }
  const res = await fetch(apiUrl, {
    headers: { Authorization: 'Bearer ' + token },
  });
  if (res.status === 401) {
    localStorage.removeItem('token');
    window.location = 'login.html';
    return;
  }
  const tasks = await res.json();
  tasksList.innerHTML = '';
  tasks.forEach(task => {
    const li = document.createElement('li');
    li.textContent = task.title;
    tasksList.appendChild(li);
  });
}

taskForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = taskInput.value.trim();
  if (!title) return;
  const token = getToken();
  if (!token) {
    window.location = 'login.html';
    return;
  }
  await fetch(apiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + token
    },
    body: JSON.stringify({ title }),
  });
  taskInput.value = '';
  fetchTasks();
});

fetchTasks();

// POMODORO TIMER
let timer;
let timeLeft = 25 * 60;
let running = false;

const timerDisplay = document.getElementById('timer-display');
const startBtn = document.getElementById('start-timer');
const stopBtn = document.getElementById('stop-timer');
const resetBtn = document.getElementById('reset-timer');
const timerStatus = document.getElementById('timer-status');

function updateTimerDisplay() {
  const min = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const sec = String(timeLeft % 60).padStart(2, '0');
  timerDisplay.textContent = `${min}:${sec}`;
}

function startTimer() {
  if (running) return;
  running = true;
  timerStatus.textContent = "Focus!";
  timer = setInterval(() => {
    timeLeft--;
    updateTimerDisplay();
    if (timeLeft <= 0) {
      clearInterval(timer);
      running = false;
      timerStatus.textContent = "Time's up! Take a break.";
    }
  }, 1000);
}

function stopTimer() {
  if (!running) return;
  clearInterval(timer);
  running = false;
  timerStatus.textContent = "Paused";
}

function resetTimer() {
  clearInterval(timer);
  running = false;
  timeLeft = 25 * 60;
  updateTimerDisplay();
  timerStatus.textContent = "";
}

startBtn.addEventListener('click', startTimer);
stopBtn.addEventListener('click', stopTimer);
resetBtn.addEventListener('click', resetTimer);

updateTimerDisplay();