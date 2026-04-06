import React, { useState } from 'react';
import Board from './Board';
import LogPanel from './LogPanel';
import { ManhattanIcon, MisplacedIcon } from './Icons';
import { solve } from '../AStarLogic';
import { shuffle } from '../utils';

export default function SolveView({ heuristic, onBack }) {
  const [initialBoard, setInitialBoard] = useState(shuffle());
  const [result, setResult] = useState(null);
  const [stepIdx, setStepIdx] = useState(0);
  const [playMode, setPlayMode] = useState(null);
  const [paused, setPaused] = useState(false);
  const [done, setDone] = useState(false);

  const timerRef = React.useRef(null);
  const logRef = React.useRef(null);

  const name = heuristic === 'manhattan' ? 'Manhattan Distance' : 'Misplaced Tiles';
  const board = result ? result.path[stepIdx] : initialBoard;
  const currentLog = result && stepIdx > 0 ? result.logs[stepIdx - 1] : null;
  const highlightedTile = currentLog ? currentLog.tile : null;
  const totalSteps = result ? result.path.length - 1 : 0;

  React.useEffect(() => {
    if (playMode !== 'auto') return;
    if (paused) return;
    if (done) return;
    timerRef.current = setTimeout(() => {
      if (stepIdx >= totalSteps) { setDone(true); }
      else { setStepIdx(stepIdx + 1); }
    }, 1400);
    return () => clearTimeout(timerRef.current);
  }, [playMode, paused, done, stepIdx, totalSteps]);

  React.useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [stepIdx]);

  function handleStartAuto() {
    const res = solve(initialBoard, heuristic);
    setResult(res); setStepIdx(0); setPlayMode('auto'); setPaused(false); setDone(false);
  }

  function handleStartManual() {
    const res = solve(initialBoard, heuristic);
    setResult(res); setStepIdx(0); setPlayMode('manual'); setPaused(false); setDone(false);
  }

  function handlePause() { clearTimeout(timerRef.current); setPaused(true); }
  function handleResume() { setPaused(false); }

  function handleNextStep() {
    if (!result || stepIdx >= totalSteps) return;
    if (stepIdx + 1 >= totalSteps) { setStepIdx(stepIdx + 1); setDone(true); }
    else { setStepIdx(stepIdx + 1); }
  }

  function handleShuffle() { setInitialBoard(shuffle()); }

  function handleReset() {
    clearTimeout(timerRef.current);
    setResult(null); setStepIdx(0); setPlayMode(null); setPaused(false); setDone(false);
  }

  function handleBack() { clearTimeout(timerRef.current); onBack(); }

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

      {playMode === 'auto' && !done && (
        <div className="controls">
          {paused
            ? <button className="primary-btn" onClick={handleResume}>▶ Resume</button>
            : <button onClick={handlePause}>⏸ Pause</button>
          }
          <button onClick={handleReset}>↺ Reset</button>
        </div>
      )}

      {playMode === 'manual' && !done && (
        <div className="controls">
          <button className="primary-btn" onClick={handleNextStep} disabled={stepIdx >= totalSteps}>
            Next Step →
          </button>
          <button onClick={handleReset}>↺ Reset</button>
        </div>
      )}

      {done && (
        <div className="controls">
          <span className="done-badge">✓ Solved!</span>
          <button onClick={handleReset}>↺ Reset</button>
        </div>
      )}

      <div className="split-layout">
        <div className="split-left">
          <Board state={board} highlightedTile={highlightedTile} />
        </div>
        <LogPanel result={result} stepIdx={stepIdx} heuristic={heuristic} logRef={logRef} />
      </div>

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
