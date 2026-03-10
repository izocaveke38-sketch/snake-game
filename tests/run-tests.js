import assert from 'node:assert/strict';

import {
  createInitialState,
  placeFood,
  queueDirection,
  stepGame
} from '../src/game.js';

const tests = [
  {
    name: 'moves the snake one cell in the current direction',
    run() {
      const state = createInitialState(() => 0);
      const nextState = stepGame(state, () => 0);

      assert.deepEqual(nextState.snake[0], { x: 5, y: 8 });
      assert.equal(nextState.snake.length, state.snake.length);
      assert.equal(nextState.status, 'running');
    }
  },
  {
    name: 'grows and scores when food is eaten',
    run() {
      const state = {
        ...createInitialState(() => 0),
        food: { x: 5, y: 8 }
      };

      const nextState = stepGame(state, () => 0);

      assert.equal(nextState.score, 1);
      assert.equal(nextState.snake.length, state.snake.length + 1);
      assert.notDeepEqual(nextState.food, state.food);
    }
  },
  {
    name: 'detects boundary collisions as game over',
    run() {
      const state = {
        ...createInitialState(() => 0),
        snake: [{ x: 15, y: 0 }],
        direction: 'right',
        nextDirection: 'right'
      };

      const nextState = stepGame(state, () => 0);
      assert.equal(nextState.status, 'gameover');
    }
  },
  {
    name: 'prevents reversing directly into the snake body',
    run() {
      const state = createInitialState(() => 0);
      const nextState = queueDirection(state, 'left');

      assert.equal(nextState.nextDirection, 'right');
    }
  },
  {
    name: 'allows moving into the tail cell when the tail vacates it',
    run() {
      const state = {
        ...createInitialState(() => 0),
        snake: [
          { x: 2, y: 1 },
          { x: 2, y: 2 },
          { x: 1, y: 2 },
          { x: 1, y: 1 }
        ],
        direction: 'up',
        nextDirection: 'left',
        food: { x: 10, y: 10 },
        status: 'running'
      };

      const nextState = stepGame(state, () => 0);

      assert.equal(nextState.status, 'running');
      assert.deepEqual(nextState.snake[0], { x: 1, y: 1 });
    }
  },
  {
    name: 'places food only on open cells',
    run() {
      const snake = [
        { x: 0, y: 0 },
        { x: 1, y: 0 },
        { x: 0, y: 1 }
      ];

      const food = placeFood(snake, 2, () => 0);
      assert.deepEqual(food, { x: 1, y: 1 });
    }
  }
];

let failed = 0;

for (const test of tests) {
  try {
    test.run();
    console.log(`PASS ${test.name}`);
  } catch (error) {
    failed += 1;
    console.error(`FAIL ${test.name}`);
    console.error(error instanceof Error ? error.stack : error);
  }
}

if (failed > 0) {
  console.error(`\n${failed} test(s) failed.`);
  process.exit(1);
}

console.log(`\n${tests.length} test(s) passed.`);
