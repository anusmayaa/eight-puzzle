# 8-Puzzle Solver

An interactive visualizer that uses the A* search algorithm to solve the classic 8-puzzle. Built with React. Designed to help anyone — including complete beginners — understand how A* works step by step.

---

## What is the 8-Puzzle

A 3x3 grid containing 8 numbered tiles and one empty space. The goal is to slide tiles into the empty spot until the board reaches the solved state:

```
1  2  3
4  5  6
7  8  _
```

---

## What this project does

- Solves any solvable 8-puzzle configuration using A*
- Animates the solution move by move on the board
- Highlights the tile being moved at each step
- Shows the g, h, and f values A* used to choose each move
- Explains in plain English why each tile was moved
- Lets you compare two heuristics side by side on the same puzzle
- Displays final stats including nodes expanded, solution steps, and time taken

---

## Modes

**Auto Solve** — the algorithm plays through the solution automatically at 1.4 seconds per step. You can pause and resume at any time.

**Step by Step** — nothing moves until you click Next Step. Use this to study each decision the algorithm makes at your own pace.

Both modes are available in the single heuristic view and the compare view.

---

## Heuristics

A* uses a heuristic — an estimate of how many moves remain — to decide which state to explore next. This project implements two:

**Manhattan Distance**
For each tile, counts how many squares it needs to travel horizontally and vertically to reach its correct position, then sums all those distances. This is a more accurate estimate and results in fewer nodes being expanded.

**Misplaced Tiles**
Counts how many tiles are currently not in their correct position. Simpler to compute but less accurate, so A* ends up exploring more states before finding the solution.

Both heuristics are admissible — they never overestimate — so A* always finds the shortest possible solution regardless of which one you use. The difference is efficiency, measured by nodes expanded.

---

## The A* Formula

```
f(n) = g(n) + h(n)
```

- `g(n)` — the number of moves made to reach the current state
- `h(n)` — the heuristic estimate of moves still needed
- `f(n)` — the total estimated cost; A* always expands the state with the lowest f

---

## Why nodes expanded is the right efficiency metric

Both heuristics always find the same shortest solution — A* guarantees optimality. Solution steps will never differ between them on the same puzzle.

Time taken is unreliable in JavaScript due to garbage collection and browser scheduling noise.

Nodes expanded directly measures how much of the search space each heuristic had to explore before finding the solution. A better heuristic prunes more branches and expands fewer nodes. This is the standard academic metric for comparing heuristics.

---

## Project structure

```
src/
├── AStarLogic.js          A* algorithm, both heuristics, solvability check
├── utils.js               Shared shuffle function
├── App.js                 Routing between views
├── App.css                All styles
├── Board.css              Board and tile styles
└── components/
    ├── Icons.js           ManhattanIcon and MisplacedIcon SVGs
    ├── Board.js           The 3x3 puzzle grid
    ├── LogPanel.js        Algorithm steps panel (reused in both views)
    ├── InfoView.js        Landing page with explanations
    ├── SolveView.js       Single heuristic solver
    └── CompareView.js     Side by side heuristic comparison
```

---

## Getting started

```bash
npm install
npm start
```

Runs the app at `http://localhost:3000`.

---

## Tech stack

- React 18
- Plain CSS (no UI library)
- No external dependencies beyond React and react-scripts
