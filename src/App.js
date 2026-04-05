import React, { useState } from 'react';
import Board from './Board';
import { solve, isSolvable } from './AStarLogic';
import './App.css';

const INITIAL = [1, 2, 3, 4, 0, 5, 6, 7, 8];

// Returns a random solvable puzzle
function shuffle() {
  let arr;
  do {
    arr = [0, 1, 2, 3, 4, 5, 6, 7, 8].sort(() => Math.random() - 0.5);
  } while (!isSolvable(arr));
  return arr;
}

// ── SVG Icons ────────────────────────────────────────────────────────────────

function ManhattanIcon({ size, color }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <line x1="8" y1="2" x2="8" y2="22" strokeOpacity="0.25" />
      <line x1="16" y1="2" x2="16" y2="22" strokeOpacity="0.25" />
      <line x1="2" y1="8" x2="22" y2="8" strokeOpacity="0.25" />
      <line x1="2" y1="16" x2="22" y2="16" strokeOpacity="0.25" />
      <polyline points="4,18 16,18 16,6" strokeWidth="2" />
      <circle cx="4" cy="18" r="1.8" fill={color} stroke="none" />
      <circle cx="16" cy="6" r="1.8" fill={color} stroke="none" />
    </svg>
  );
}

ManhattanIcon.defaultProps = { size: 22, color: '#1b1b1b' };

function MisplacedIcon({ size, color }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
      <line x1="15.5" y1="15.5" x2="19.5" y2="19.5" />
      <line x1="19.5" y1="15.5" x2="15.5" y2="19.5" />
    </svg>
  );
}

MisplacedIcon.defaultProps = { size: 22, color: '#1b1b1b' };

// ── Info / Choose view ────────────────────────────────────────────────────────

function InfoView({ onChoose }) {
  return (
    <div className="view info-view">

      <div className="hero">
        <div className="hero-icon">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#1b1b1b" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="7" height="7" rx="1.5" />
            <rect x="14" y="3" width="7" height="7" rx="1.5" />
            <rect x="3" y="14" width="7" height="7" rx="1.5" />
            <rect x="14" y="14" width="7" height="7" rx="1.5" strokeDasharray="3 2" />
          </svg>
        </div>
        <h1>8-Puzzle Solver</h1>
        <p className="subtitle">
          Watch the A* algorithm solve the classic 8-puzzle step by step.
          Choose a heuristic to get started.
        </p>
      </div>

      <div className="algo-box">
        <h2>What is A*?</h2>
        <p>
          A* is a pathfinding algorithm that finds the <strong>shortest solution</strong> by
          combining the actual cost to reach a state (<em>g</em>) with an estimated cost to
          the goal (<em>h</em>). The better the estimate, the fewer states it needs to explore.
        </p>
        <div className="formula">f(n) = g(n) + h(n)</div>
        <p className="formula-desc">
          <span><strong>g(n)</strong> — steps taken so far</span>
          <span><strong>h(n)</strong> — heuristic estimate to goal</span>
          <span><strong>f(n)</strong> — total estimated cost</span>
        </p>
      </div>

      <h2 className="choose-title">Choose a Heuristic</h2>

      <div className="heuristic-cards">

        <div className="h-card">
          <div className="h-card-top">
            <span className="h-svg"><ManhattanIcon size={26} /></span>
            <h3>Manhattan Distance</h3>
          </div>
          <p>Measures how far each tile is from its goal position by counting the total horizontal + vertical steps needed. It's more informed and usually finds the solution faster.</p>
          <p className="h-detail">For each tile, we calculate |current_row − goal_row| + |current_col − goal_col| and sum them all up.</p>
          <button className="primary-btn" onClick={() => onChoose('manhattan')}>
            Solve with Manhattan →
          </button>
        </div>

        <div className="h-card">
          <div className="h-card-top">
            <span className="h-svg"><MisplacedIcon size={26} /></span>
            <h3>Misplaced Tiles</h3>
          </div>
          <p>Simply counts how many tiles are not in their correct position. It's simpler but explores more nodes since it underestimates the true cost.</p>
          <p className="h-detail">A tile is "misplaced" if it's not in the position it should be in the solved puzzle.</p>
          <button className="primary-btn" onClick={() => onChoose('misplaced')}>
            Solve with Misplaced →
          </button>
        </div>

      </div>

      <div className="compare-cta">
        <p>Want to see both side by side?</p>
        <button className="outline-btn" onClick={() => onChoose('compare')}>
          Compare Both Heuristics
        </button>
      </div>

    </div>
  );
}

// ── Single Solve view ─────────────────────────────────────────────────────────

function SolveView({ heuristic, onBack }) {
  const [initialBoard, setInitialBoard] = useState(shuffle());
  const [result, setResult] = useState(null);   // the full solved path + logs
  const [stepIdx, setStepIdx] = useState(0);    // which step we are currently showing
  const [playMode, setPlayMode] = useState(null); // null | 'auto' | 'manual'
  const [paused, setPaused] = useState(false);   // only used in auto mode
  const [done, setDone] = useState(false);

  // Holds the timer ID so we can cancel it. Does NOT cause re-renders.
  const timerRef = React.useRef(null);
  // Points to the log panel DOM node so we can auto-scroll it.
  const logRef = React.useRef(null);

  const name = heuristic === 'manhattan' ? 'Manhattan Distance' : 'Misplaced Tiles';

  const board = result ? result.path[stepIdx] : initialBoard;
  const currentLog = result && stepIdx > 0 ? result.logs[stepIdx - 1] : null;
  const highlightedTile = currentLog ? currentLog.tile : null;
  const totalSteps = result ? result.path.length - 1 : 0;

  // Auto-advance timer — only runs when mode is 'auto' and not paused
  React.useEffect(() => {
    if (playMode !== 'auto') return;
    if (paused) return;
    if (done) return;

    timerRef.current = setTimeout(() => {
      if (stepIdx >= totalSteps) {
        setDone(true);
      } else {
        setStepIdx(stepIdx + 1);
      }
    }, 1400);

    // Cancel the timer if anything changes before it fires
    return () => clearTimeout(timerRef.current);
  }, [playMode, paused, done, stepIdx, totalSteps]);

  // Auto-scroll the log panel to the bottom on every new step
  React.useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [stepIdx]);

  // Called when user picks Auto Solve
  function handleStartAuto() {
    const res = solve(initialBoard, heuristic);
    setResult(res);
    setStepIdx(0);
    setPlayMode('auto');
    setPaused(false);
    setDone(false);
  }

  // Called when user picks Step by Step
  function handleStartManual() {
    const res = solve(initialBoard, heuristic);
    setResult(res);
    setStepIdx(0);
    setPlayMode('manual');
    setPaused(false);
    setDone(false);
  }

  function handlePause() {
    clearTimeout(timerRef.current);
    setPaused(true);
  }

  function handleResume() {
    setPaused(false);
  }

  function handleNextStep() {
    if (!result || stepIdx >= totalSteps) return;
    if (stepIdx + 1 >= totalSteps) {
      setStepIdx(stepIdx + 1);
      setDone(true);
    } else {
      setStepIdx(stepIdx + 1);
    }
  }

  function handleShuffle() {
    setInitialBoard(shuffle());
  }

  function handleReset() {
    clearTimeout(timerRef.current);
    setResult(null);
    setStepIdx(0);
    setPlayMode(null);
    setPaused(false);
    setDone(false);
  }

  function handleBack() {
    clearTimeout(timerRef.current);
    onBack();
  }

  // Plain-English explanation of what A* just did at this step
  function explain(log) {
    if (!log) return null;

    let hDesc;
    if (heuristic === 'manhattan') {
      hDesc = 'Manhattan distance = ' + log.h + ' (sum of how many squares each tile must travel to reach its goal position)';
    } else {
      const word = log.h !== 1 ? 's are' : ' is';
      hDesc = 'Misplaced tiles = ' + log.h + ' (' + log.h + ' tile' + word + ' not yet in the correct position)';
    }

    const stepWord = log.g !== 1 ? 's' : '';

    return {
      move: 'Tile ' + log.tile + ' slides into the empty space.',
      g: 'g(n) = ' + log.g + ' — we have taken ' + log.g + ' step' + stepWord + ' to get here.',
      h: 'h(n) = ' + log.h + ' — ' + hDesc + '.',
      f: 'f(n) = g + h = ' + log.g + ' + ' + log.h + ' = ' + log.f + ' — A* always picks the move with the lowest f score, so this was the best choice.',
    };
  }

  // Only show logs up to the current step
  const visibleLogs = result ? result.logs.slice(0, stepIdx) : [];

  return (
    <div className="view solve-view">

      <button className="back-btn" onClick={handleBack}>← Back</button>

      <div className="solve-header">
        <span className="h-svg-lg">
          {heuristic === 'manhattan' ? <ManhattanIcon size={28} /> : <MisplacedIcon size={28} />}
        </span>
        <div>
          <h1>{name}</h1>
          <p className="subtitle">
            {heuristic === 'manhattan'
              ? 'For each tile, A* counts how many squares it must travel (horizontally + vertically) to reach its goal. The total is h(n).'
              : 'A* counts how many tiles are sitting in the wrong position. That count is h(n).'}
          </p>
        </div>
      </div>

      {/* ── IDLE: pick a mode ── */}
      {playMode === null && (
        <div className="mode-picker">
          <div className="mode-picker-top">
            <p className="mode-picker-label">How do you want to solve it?</p>
            <button onClick={handleShuffle}>Shuffle</button>
          </div>
          <div className="mode-cards">
            <div className="mode-card" onClick={handleStartAuto}>
              <span className="mode-icon">&#9654;</span>
              <strong>Auto Solve</strong>
              <p>Watch the algorithm solve it automatically. You can pause at any time.</p>
            </div>
            <div className="mode-card" onClick={handleStartManual}>
              <span className="mode-icon">&#8594;</span>
              <strong>Step by Step</strong>
              <p>Click "Next Step" yourself to go through each move one at a time.</p>
            </div>
          </div>
        </div>
      )}

      {/* ── AUTO controls ── */}
      {playMode === 'auto' && !done && (
        <div className="controls">
          {paused ? (
            <button className="primary-btn" onClick={handleResume}>▶ Resume</button>
          ) : (
            <button onClick={handlePause}>⏸ Pause</button>
          )}
          <button onClick={handleReset}>↺ Reset</button>
        </div>
      )}

      {/* ── MANUAL controls ── */}
      {playMode === 'manual' && !done && (
        <div className="controls">
          <button
            className="primary-btn"
            onClick={handleNextStep}
            disabled={stepIdx >= totalSteps}
          >
            Next Step →
          </button>
          <button onClick={handleReset}>↺ Reset</button>
        </div>
      )}

      {/* ── DONE ── */}
      {done && (
        <div className="controls">
          <span className="done-badge">✓ Solved!</span>
          <button onClick={handleReset}>↺ Reset</button>
        </div>
      )}

      {/* Split layout: board on the left, step log on the right */}
      <div className="split-layout">
        <div className="split-left">
          <Board state={board} highlightedTile={highlightedTile} />
        </div>
        <div className="split-right">
          <div className="log-header">What is A* doing?</div>
          <div className="log-panel" ref={logRef}>

            {/* Before solving starts, show a short explanation */}
            {!result && (
              <div className="log-empty-state">
                <p className="log-empty-title">How A* works</p>
                <p className="log-empty-body">A* keeps a list of board states to explore. At each step it picks the state with the lowest <strong>f(n) = g(n) + h(n)</strong> score — the state that looks cheapest to reach the goal from.</p>
                <p className="log-empty-body">Pick a mode above to get started.</p>
              </div>
            )}

            {/* One entry per step taken so far */}
            {result && visibleLogs.map((log, idx) => {
              const isActive = idx === stepIdx - 1;
              const e = explain(log);
              return (
                <div key={idx} className={isActive ? 'log-entry log-active' : 'log-entry'}>
                  <div className="log-entry-top">
                    <span className="log-step">Step {log.step}</span>
                  </div>
                  {/* Active step: show full plain-English explanation */}
                  {isActive && e && (
                    <div className="log-explain">
                      <p>{e.move}</p>
                      <p>{e.g}</p>
                      <p>{e.h}</p>
                      <p className="log-explain-f">{e.f}</p>
                    </div>
                  )}
                  {/* Past steps: just show the numbers */}
                  {!isActive && (
                    <div className="log-vals">
                      <span>g={log.g}</span>
                      <span>h={log.h}</span>
                      <span className="log-f">f={log.f}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Final stats shown when done */}
      {done && result && (
        <div className="stats-section">
          <div className="stats-row">
            <div className="stat-card">
              <span className="stat-val">{totalSteps}</span>
              <span className="stat-label">Solution Steps</span>
            </div>
            <div className="stat-card">
              <span className="stat-val">{result.nodesExpanded}</span>
              <span className="stat-label">Nodes Expanded</span>
            </div>
            <div className="stat-card">
              <span className="stat-val">{result.timeTaken}ms</span>
              <span className="stat-label">Time Taken</span>
            </div>
          </div>
          <p className="insight">
            A* always finds the <strong>shortest solution</strong>. The heuristic only affects
            how many states it had to explore — Manhattan is more accurate so it explores fewer.
          </p>
        </div>
      )}

    </div>
  );
}

// ── Compare view ──────────────────────────────────────────────────────────────

function CompareView({ onBack }) {
  const startBoard = shuffle();
  const [board, setBoard] = useState(startBoard);
  const [boardM, setBoardM] = useState(startBoard);
  const [boardP, setBoardP] = useState(startBoard);
  const [running, setRunning] = useState(false);
  const [comparison, setComparison] = useState(null);

  async function runCompare() {
    setRunning(true);
    setComparison(null);

    const mRes = solve(board, 'manhattan');
    const pRes = solve(board, 'misplaced');

    const len = Math.max(mRes.path.length, pRes.path.length);

    for (let i = 0; i < len; i++) {
      if (i < mRes.path.length) setBoardM(mRes.path[i]);
      if (i < pRes.path.length) setBoardP(pRes.path[i]);
      await new Promise(function(resolve) { setTimeout(resolve, 400); });
    }

    setComparison({
      manhattan: { nodes: mRes.nodesExpanded, time: mRes.timeTaken, steps: mRes.path.length - 1 },
      misplaced: { nodes: pRes.nodesExpanded, time: pRes.timeTaken, steps: pRes.path.length - 1 },
    });
    setRunning(false);
  }

  function handleShuffle() {
    const s = shuffle();
    setBoard(s);
    setBoardM(s);
    setBoardP(s);
    setComparison(null);
  }

  function handleReset() {
    setBoard(INITIAL);
    setBoardM(INITIAL);
    setBoardP(INITIAL);
    setComparison(null);
  }

  // Figure out which heuristic won (fewer nodes = better)
  let winner = null;
  if (comparison) {
    winner = comparison.manhattan.nodes <= comparison.misplaced.nodes ? 'manhattan' : 'misplaced';
  }

  return (
    <div className="view compare-view">

      <button className="back-btn" onClick={onBack}>← Back</button>
      <h1>Compare Heuristics</h1>
      <p className="subtitle">Both algorithms solve the same puzzle simultaneously — watch the difference!</p>

      <div className="controls">
        <button onClick={handleShuffle} disabled={running}>Shuffle</button>
        <button onClick={handleReset} disabled={running}>Reset</button>
        <button className="primary-btn" onClick={runCompare} disabled={running}>
          {running ? 'Running…' : 'Compare'}
        </button>
      </div>

      <div className="dual-board">
        <div className="board-col">
          <div className="board-label"><ManhattanIcon size={14} /> Manhattan Distance</div>
          <Board state={boardM} />
        </div>
        <div className="vs-divider">VS</div>
        <div className="board-col">
          <div className="board-label"><MisplacedIcon size={14} /> Misplaced Tiles</div>
          <Board state={boardP} />
        </div>
      </div>

      {comparison && (
        <div className="comparison-result">
          <h2>Results</h2>
          <div className="result-cards">

            <div className={winner === 'manhattan' ? 'result-card winner-card' : 'result-card'}>
              {winner === 'manhattan' && <div className="winner-badge">Better</div>}
              <h3><ManhattanIcon size={15} /> Manhattan Distance</h3>
              <div className="result-stats">
                <div><span>{comparison.manhattan.steps}</span><small>Steps</small></div>
                <div><span>{comparison.manhattan.nodes}</span><small>Nodes</small></div>
                <div><span>{comparison.manhattan.time}ms</span><small>Time</small></div>
              </div>
            </div>

            <div className={winner === 'misplaced' ? 'result-card winner-card' : 'result-card'}>
              {winner === 'misplaced' && <div className="winner-badge">Better</div>}
              <h3><MisplacedIcon size={15} /> Misplaced Tiles</h3>
              <div className="result-stats">
                <div><span>{comparison.misplaced.steps}</span><small>Steps</small></div>
                <div><span>{comparison.misplaced.nodes}</span><small>Nodes</small></div>
                <div><span>{comparison.misplaced.time}ms</span><small>Time</small></div>
              </div>
            </div>

          </div>
          <p className="insight">
            Manhattan Distance is generally more efficient because it gives a closer estimate
            to the true cost, so A* explores fewer unnecessary states.
          </p>
        </div>
      )}

    </div>
  );
}

// ── Root App ──────────────────────────────────────────────────────────────────

export default function App() {
  const [view, setView] = useState('info');   // 'info' | 'solve' | 'compare'
  const [chosen, setChosen] = useState(null); // 'manhattan' | 'misplaced'

  function handleChoose(key) {
    setChosen(key);
    if (key === 'compare') {
      setView('compare');
    } else {
      setView('solve');
    }
  }

  if (view === 'solve') {
    return <SolveView heuristic={chosen} onBack={() => setView('info')} />;
  }

  if (view === 'compare') {
    return <CompareView onBack={() => setView('info')} />;
  }

  return <InfoView onChoose={handleChoose} />;
}
