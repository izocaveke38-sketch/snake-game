import {
  GRID_SIZE,
  createInitialState,
  getCellType,
  queueDirection,
  stepGame
} from './game.js';

const TICK_MS = 140;
const board = document.querySelector('#board');
const scoreLabel = document.querySelector('#score');
const statusLabel = document.querySelector('#status');
const restartButton = document.querySelector('#restart-button');
const controlButtons = document.querySelectorAll('[data-direction]');

let state = createInitialState();
let timerId = null;

function startLoop() {
  stopLoop();
  timerId = window.setInterval(() => {
    if (state.status === 'paused' || state.status === 'gameover') {
      return;
    }

    state = stepGame(state);
    render();
  }, TICK_MS);
}

function stopLoop() {
  if (timerId !== null) {
    window.clearInterval(timerId);
    timerId = null;
  }
}

function restartGame() {
  state = createInitialState();
  render();
  startLoop();
  board.focus();
}

function togglePause() {
  if (state.status === 'gameover') {
    return;
  }

  state = {
    ...state,
    status: state.status === 'paused' ? 'running' : 'paused'
  };
  render();
}

function setDirection(direction) {
  state = queueDirection(state, direction);
  if (state.status === 'ready') {
    state = stepGame(state);
  }
  render();
}

function render() {
  board.replaceChildren();

  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      const cell = document.createElement('div');
      const cellType = getCellType(state, x, y);
      cell.className = 'cell';

      if (cellType === 'head') {
        cell.classList.add('cell--snake', 'cell--head');
      } else if (cellType === 'snake') {
        cell.classList.add('cell--snake');
      } else if (cellType === 'food') {
        cell.classList.add('cell--food');
      }

      board.append(cell);
    }
  }

  scoreLabel.textContent = String(state.score);
  statusLabel.textContent = formatStatus(state.status);
}

function formatStatus(status) {
  switch (status) {
    case 'running':
      return 'Running';
    case 'paused':
      return 'Paused';
    case 'gameover':
      return 'Game Over';
    default:
      return 'Ready';
  }
}

function onKeyDown(event) {
  const directionByKey = {
    ArrowUp: 'up',
    ArrowDown: 'down',
    ArrowLeft: 'left',
    ArrowRight: 'right',
    w: 'up',
    a: 'left',
    s: 'down',
    d: 'right',
    W: 'up',
    A: 'left',
    S: 'down',
    D: 'right'
  };

  if (event.code === 'Space') {
    event.preventDefault();
    togglePause();
    return;
  }

  const direction = directionByKey[event.key];
  if (!direction) {
    return;
  }

  event.preventDefault();
  setDirection(direction);
}

document.addEventListener('keydown', onKeyDown);
restartButton.addEventListener('click', restartGame);

controlButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const direction = button.getAttribute('data-direction');
    if (direction) {
      setDirection(direction);
      board.focus();
    }
  });
});

render();
startLoop();
