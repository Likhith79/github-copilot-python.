// Client-side rendering and interaction for the Flask-backed Sudoku
const SIZE = 9;
const LEADERBOARD_KEY = 'sudokuLeaderboard';
const THEME_KEY = 'sudokuTheme';
const MAX_LEADERBOARD_ITEMS = 10;
let puzzle = [];
let currentDifficulty = 'medium';
let hintsUsed = 0;
let timerInterval = null;
let elapsedSeconds = 0;
let currentSolution = null;
let checkValidationActive = false;

function getLeaderboard() {
  const raw = localStorage.getItem(LEADERBOARD_KEY);
  try {
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    return [];
  }
}

function saveLeaderboard(scores) {
  localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(scores));
}

function getStoredTheme() {
  return localStorage.getItem(THEME_KEY) || 'light';
}

function saveTheme(theme) {
  localStorage.setItem(THEME_KEY, theme);
}

function applyTheme(theme) {
  const body = document.body;
  const root = document.documentElement;
  const toggleButton = document.getElementById('theme-toggle');
  const nextTheme = theme === 'dark' ? 'dark' : 'light';

  root.setAttribute('data-theme', nextTheme);
  root.style.colorScheme = nextTheme;
  body.classList.toggle('dark-theme', nextTheme === 'dark');

  if (toggleButton) {
    toggleButton.innerText = nextTheme === 'dark' ? 'Light Mode' : 'Dark Mode';
  }
}

function toggleTheme() {
  const theme = getStoredTheme() === 'dark' ? 'light' : 'dark';
  applyTheme(theme);
  saveTheme(theme);
}

function formatTime(seconds) {
  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

function renderLeaderboard() {
  const leaderboard = document.getElementById('leaderboard');
  if (!leaderboard) return;
  const scores = getLeaderboard();
  leaderboard.innerHTML = '';
  scores.forEach((entry, index) => {
    const item = document.createElement('li');
    item.className = 'leaderboard-item';
    item.innerHTML = `
      <span class="leaderboard-rank">#${index + 1}</span>
      <span class="leaderboard-name">${entry.name}</span>
      <span class="leaderboard-time">${formatTime(entry.time)}</span>
      <span class="leaderboard-difficulty">${entry.difficulty}</span>
      <span class="leaderboard-hints">${entry.hints} hint${entry.hints === 1 ? '' : 's'}</span>
    `;
    leaderboard.appendChild(item);
  });
}

function addLeaderboardEntry(entry) {
  const scores = getLeaderboard();
  const updated = [...scores, entry].sort((a, b) => a.time - b.time).slice(0, MAX_LEADERBOARD_ITEMS);
  saveLeaderboard(updated);
  renderLeaderboard();
}

function promptForNameAndSave(scoreData) {
  let name = prompt("Congratulations! Enter your name for the leaderboard:", "Player");
  if (name === null || name.trim() === "") {
    name = "Anonymous";
  }
  addLeaderboardEntry({
    name: name.trim(),
    time: scoreData.time,
    difficulty: scoreData.difficulty,
    hints: scoreData.hints,
  });
}

function updateTimerDisplay() {
  const timer = document.getElementById('timer');
  if (timer) {
    timer.innerText = `Time: ${formatTime(elapsedSeconds)}`;
  }
}

function stopTimer() {
  if (timerInterval !== null) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

function resetTimer() {
  stopTimer();
  elapsedSeconds = 0;
  updateTimerDisplay();
}

function startTimer() {
  resetTimer();
  timerInterval = setInterval(() => {
    elapsedSeconds += 1;
    updateTimerDisplay();
  }, 1000);
}

function createBoardElement() {
  const boardDiv = document.getElementById('sudoku-board');
  boardDiv.innerHTML = '';
  for (let i = 0; i < SIZE; i++) {
    const rowDiv = document.createElement('div');
    rowDiv.className = 'sudoku-row';
    for (let j = 0; j < SIZE; j++) {
      const input = document.createElement('input');
      input.type = 'text';
      input.maxLength = 1;
      input.className = 'sudoku-cell';
      input.dataset.row = i;
      input.dataset.col = j;
      input.addEventListener('input', (e) => {
        const val = e.target.value.replace(/[^1-9]/g, '');
        e.target.value = val;
        validateBoard();
        if (checkValidationActive) {
          refreshCheckHighlights();
        }
      });
      rowDiv.appendChild(input);
    }
    boardDiv.appendChild(rowDiv);
  }
}

function renderPuzzle(puz) {
  puzzle = puz;
  createBoardElement();
  const boardDiv = document.getElementById('sudoku-board');
  const inputs = boardDiv.getElementsByTagName('input');
  for (let i = 0; i < SIZE; i++) {
    for (let j = 0; j < SIZE; j++) {
      const idx = i * SIZE + j;
      const val = puzzle[i][j];
      const inp = inputs[idx];
      if (val !== 0) {
        inp.value = val;
        inp.disabled = true;
        inp.classList.add('prefilled');
      } else {
        inp.value = '';
        inp.disabled = false;
      }
    }
  }
  checkValidationActive = false;
  clearCheckHighlights();
  validateBoard();
}

function getBoardState() {
  const boardDiv = document.getElementById('sudoku-board');
  const inputs = boardDiv.getElementsByTagName('input');
  const board = [];
  for (let i = 0; i < SIZE; i++) {
    board[i] = [];
    for (let j = 0; j < SIZE; j++) {
      const idx = i * SIZE + j;
      const val = inputs[idx].value;
      board[i][j] = val ? parseInt(val, 10) : 0;
    }
  }
  return board;
}

function clearCheckHighlights() {
  const boardDiv = document.getElementById('sudoku-board');
  if (!boardDiv) return;
  const inputs = boardDiv.getElementsByTagName('input');
  Array.from(inputs).forEach((input) => {
    input.classList.remove('incorrect', 'invalid');
  });
}

function getSolutionMismatchIndices(solution) {
  if (!solution) {
    return new Set();
  }

  const board = getBoardState();
  const mismatches = new Set();
  for (let i = 0; i < SIZE; i++) {
    for (let j = 0; j < SIZE; j++) {
      const idx = i * SIZE + j;
      const cellValue = board[i][j];
      const expectedValue = solution[i][j];
      const input = document.querySelector(`.sudoku-cell[data-row="${i}"][data-col="${j}"]`);
      if (!input || input.disabled) {
        continue;
      }
      if (cellValue === 0 || cellValue !== expectedValue) {
        mismatches.add(idx);
      }
    }
  }
  return mismatches;
}

function applyCheckResults(incorrectIndices) {
  const boardDiv = document.getElementById('sudoku-board');
  if (!boardDiv) return;
  const inputs = boardDiv.getElementsByTagName('input');
  Array.from(inputs).forEach((input) => {
    if (input.disabled) return;
    input.classList.remove('incorrect');

    const row = Number(input.dataset.row);
    const col = Number(input.dataset.col);
    const idx = row * SIZE + col;
    const isEmpty = input.value === '';
    if (incorrectIndices.has(idx) || isEmpty) {
      input.classList.add('incorrect');
    }
  });
}

function refreshCheckHighlights(solution = currentSolution) {
  if (!checkValidationActive) {
    return;
  }
  clearCheckHighlights();
  const incorrectIndices = getSolutionMismatchIndices(solution);
  applyCheckResults(incorrectIndices);
}

function validateBoard() {
  const board = getBoardState();
  const boardDiv = document.getElementById('sudoku-board');
  const inputs = boardDiv.getElementsByTagName('input');
  const invalid = new Set();

  const rowMaps = Array.from({length: SIZE}, () => ({}));
  const colMaps = Array.from({length: SIZE}, () => ({}));
  const boxMaps = Array.from({length: SIZE}, () => ({}));

  for (let i = 0; i < SIZE; i++) {
    for (let j = 0; j < SIZE; j++) {
      const value = board[i][j];
      if (!value) continue;
      const boxIndex = Math.floor(i / 3) * 3 + Math.floor(j / 3);
      const rowKey = `${value}`;
      const colKey = `${value}`;
      const boxKey = `${value}`;

      if (!rowMaps[i][rowKey]) rowMaps[i][rowKey] = [];
      rowMaps[i][rowKey].push([i, j]);
      if (!colMaps[j][colKey]) colMaps[j][colKey] = [];
      colMaps[j][colKey].push([i, j]);
      if (!boxMaps[boxIndex][boxKey]) boxMaps[boxIndex][boxKey] = [];
      boxMaps[boxIndex][boxKey].push([i, j]);
    }
  }

  const collectInvalid = (map) => {
    Object.values(map).forEach(entries => {
      if (entries.length > 1) {
        entries.forEach(([r, c]) => invalid.add(r * SIZE + c));
      }
    });
  };

  rowMaps.forEach(collectInvalid);
  colMaps.forEach(collectInvalid);
  boxMaps.forEach(collectInvalid);

  for (let idx = 0; idx < inputs.length; idx++) {
    const input = inputs[idx];
    input.classList.remove('invalid');
    if (invalid.has(idx)) {
      input.classList.add('invalid');
    }
  }
}

async function newGame() {
  const difficulty = document.getElementById('difficulty').value;
  const res = await fetch(`/new?difficulty=${difficulty}`);
  const data = await res.json();
  currentSolution = data.solution || null;
  renderPuzzle(data.puzzle);
  document.getElementById('message').innerText = '';
  hintsUsed = 0;
  currentDifficulty = difficulty;
  startTimer();
}

async function checkSolution() {
  const boardDiv = document.getElementById('sudoku-board');
  const inputs = boardDiv.getElementsByTagName('input');
  const board = [];
  for (let i = 0; i < SIZE; i++) {
    board[i] = [];
    for (let j = 0; j < SIZE; j++) {
      const idx = i * SIZE + j;
      const val = inputs[idx].value;
      board[i][j] = val ? parseInt(val, 10) : 0;
    }
  }
  const res = await fetch('/check', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({board})
  });
  const data = await res.json();
  const msg = document.getElementById('message');
  if (data.error) {
    msg.style.color = '#d32f2f';
    msg.innerText = data.error;
    return;
  }
  checkValidationActive = true;
  const solution = data.solution || currentSolution;
  clearCheckHighlights();

  const incorrect = solution
    ? getSolutionMismatchIndices(solution)
    : new Set(data.incorrect.map(x => x[0]*SIZE + x[1]));
  applyCheckResults(incorrect);
  if (incorrect.size === 0) {
    stopTimer();
    msg.style.color = '#388e3c';
    msg.innerText = 'Congratulations! You solved it!';
    promptForNameAndSave({
      time: elapsedSeconds,
      difficulty: currentDifficulty,
      hints: hintsUsed,
    });
  } else {
    msg.style.color = '#d32f2f';
    msg.innerText = 'Some cells are incorrect.';
  }
}

async function requestHint() {
  const res = await fetch('/hint', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
  });
  const data = await res.json();
  const msg = document.getElementById('message');
  if (data.error) {
    msg.style.color = '#d32f2f';
    msg.innerText = data.error;
    return;
  }

  const boardDiv = document.getElementById('sudoku-board');
  const inputs = boardDiv.getElementsByTagName('input');
  const idx = data.row * SIZE + data.col;
  const input = inputs[idx];
  if (input) {
    input.value = data.value;
    input.disabled = true;
    input.classList.add('prefilled');
    hintsUsed += 1;
  }
  validateBoard();
  if (checkValidationActive) {
    refreshCheckHighlights();
  }
  msg.style.color = '#388e3c';
  msg.innerText = 'Hint applied.';
}

// Wire buttons
window.addEventListener('load', () => {
  document.getElementById('new-game').addEventListener('click', newGame);
  document.getElementById('hint').addEventListener('click', requestHint);
  document.getElementById('check-solution').addEventListener('click', checkSolution);
  const themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', toggleTheme);
  }


  applyTheme(getStoredTheme());
  renderLeaderboard();
  // initialize
  newGame();
});