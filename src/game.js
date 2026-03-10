export const GRID_SIZE = 16;
export const INITIAL_DIRECTION = 'right';
export const INITIAL_SNAKE = [
  { x: 4, y: 8 },
  { x: 3, y: 8 },
  { x: 2, y: 8 }
];

const DIRECTION_VECTORS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 }
};

const OPPOSITE_DIRECTIONS = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left'
};

export function createInitialState(random = Math.random) {
  const snake = INITIAL_SNAKE.map((segment) => ({ ...segment }));

  return {
    boardSize: GRID_SIZE,
    snake,
    direction: INITIAL_DIRECTION,
    nextDirection: INITIAL_DIRECTION,
    food: placeFood(snake, GRID_SIZE, random),
    score: 0,
    status: 'ready'
  };
}

export function queueDirection(state, requestedDirection) {
  if (!(requestedDirection in DIRECTION_VECTORS)) {
    return state;
  }

  if (state.snake.length > 1 && OPPOSITE_DIRECTIONS[state.direction] === requestedDirection) {
    return state;
  }

  return {
    ...state,
    nextDirection: requestedDirection
  };
}

export function stepGame(state, random = Math.random) {
  if (state.status === 'gameover') {
    return state;
  }

  const activeStatus = state.status === 'ready' ? 'running' : state.status;
  const direction = state.nextDirection;
  const movement = DIRECTION_VECTORS[direction];
  const head = state.snake[0];
  const nextHead = {
    x: head.x + movement.x,
    y: head.y + movement.y
  };
  const ateFood = Boolean(state.food) && nextHead.x === state.food.x && nextHead.y === state.food.y;
  const collisionBody = ateFood ? state.snake : state.snake.slice(0, -1);

  if (hitsBoundary(nextHead, state.boardSize) || hitsSnake(nextHead, collisionBody)) {
    return {
      ...state,
      direction,
      status: 'gameover'
    };
  }

  const nextSnake = [nextHead, ...state.snake];

  if (!ateFood) {
    nextSnake.pop();
  }

  const nextFood = ateFood ? placeFood(nextSnake, state.boardSize, random) : state.food;

  return {
    ...state,
    snake: nextSnake,
    direction,
    nextDirection: direction,
    food: nextFood,
    score: ateFood ? state.score + 1 : state.score,
    status: nextFood ? activeStatus : 'gameover'
  };
}

export function placeFood(snake, boardSize, random = Math.random) {
  const occupied = new Set(snake.map((segment) => `${segment.x},${segment.y}`));
  const openCells = [];

  for (let y = 0; y < boardSize; y += 1) {
    for (let x = 0; x < boardSize; x += 1) {
      const key = `${x},${y}`;
      if (!occupied.has(key)) {
        openCells.push({ x, y });
      }
    }
  }

  if (openCells.length === 0) {
    return null;
  }

  const index = Math.floor(random() * openCells.length);
  return openCells[index];
}

export function getCellType(state, x, y) {
  if (state.food && state.food.x === x && state.food.y === y) {
    return 'food';
  }

  const index = state.snake.findIndex((segment) => segment.x === x && segment.y === y);
  if (index === 0) {
    return 'head';
  }

  if (index > 0) {
    return 'snake';
  }

  return 'empty';
}

function hitsBoundary(position, boardSize) {
  return position.x < 0 || position.y < 0 || position.x >= boardSize || position.y >= boardSize;
}

function hitsSnake(position, snake) {
  return snake.some((segment) => segment.x === position.x && segment.y === position.y);
}
