import React, { useState } from 'react';
import Board from './Board';
import LogPanel from './LogPanel';
import { solve } from '../AStarLogic';
import { shuffle } from '../utils';

export default function CompareView({ onBack }) {
  const [initialBoard, setInitialBoard] = useState(shuffle());
  const [resultM, setResultM] = useState(null);
  const [resultP, setResultP] = useState(null);
  const [stepM, setStepM] = useState(0);
  const [stepP, setStepP] = useState(0);
  const [doneM, setDoneM] = useState(false);
  const [doneP, setDoneP] = useState(false);
  const [playMode, setPlayMode] = useState(null);
  const [paused, setPaused] = useState(false);

  const timerM = React.useRef(null);
  const timerP = React.useRef(null);
  const logRefM = React.useRef(null);
  const logRefP = React.useRef(null);

  const totalM = resultM ? resultM.path.length - 1 : 0;
  const totalP = resultP ? resultP.path.length - 1 : 0;
  const bothDone = doneM && doneP;

  React.useEffect(() => {
    if (playMode !== 'auto') return;
    if (paused) return;
    if (doneM) return;
    timerM.current = setTimeout(() => {
      if (stepM >= totalM) { setDoneM(true); } else { setStepM(stepM + 1); }
    }, 1400);
    return () => clearTimeout(timerM.current);
  }, [playMode, paused, doneM, stepM, totalM]);

  React.useEffect(() => {
    if (playMode !== 'auto') return;
    if (paused) return;
    if (doneP) return;
    timerP.current = setTimeout(() => {
      if (stepP >= totalP) { setDoneP(true); } else { setStepP(stepP + 1); }
    }, 1400);
    return () => clearTimeout(timerP.current);
  }, [playMode, paused, doneP, stepP, totalP]);

  React.useEffect(() => {
    if (logRefM.current) logRefM.current.scrollTop = logRefM.current.scrollHeight;
  }, [stepM]);

  React.useEffect(() => {
    if (logRefP.current) logRefP.current.scrollTop = logRefP.current.scrollHeight;
  }, [stepP]);

  function handleShuffle() { setInitialBoard(shuffle()); }

  function handleStartAuto() {
    const resM = solve(initialBoard, 'manhattan');
    const resP = solve(initialBoard, 'misplaced');
    setResultM(resM); setResultP(resP);
    setStepM(0); setStepP(0);
    setDoneM(false); setDoneP(false);
    setPlayMode('auto'); setPaused(false);
  }

  function handleStartManual() {
    const resM = solve(initialBoard, 'manhattan');
    const resP = solve(initialBoard, 'misplaced');
    setResultM(resM); setResultP(resP);
    setStepM(0); setStepP(0);
    setDoneM(false); setDoneP(false);
    setPlayMode('manual'); setPaused(false);
  }

  function handlePause() { clearTimeout(timerM.current); clearTimeout(timerP.current); setPaused(true); }
  function handleResume() { setPaused(false); }

  function handleNextStep() {
    if (resultM && !doneM) {
      if (stepM + 1 >= totalM) { setStepM(stepM + 1); setDoneM(true); }
      else { setStepM(s => s + 1); }
    }
    if (resultP && !doneP) {
      if (stepP + 1 >= totalP) { setStepP(stepP + 1); setDoneP(true); }
      else { setStepP(s => s + 1); }
    }
  }

  function handleReset() {
    clearTimeout(timerM.current); clearTimeout(timerP.current);
    setResultM(null); setResultP(null);
    setStepM(0); setStepP(0);
    setDoneM(false); setDoneP(false);
    setPlayMode(null); setPaused(false);
  }

  function handleBack() { clearTimeout(timerM.current); clearTimeout(timerP.current); onBack(); }

  function renderPanel(label, heuristic, result, stepIdx, done, logRef) {
    const board = result ? result.path[stepIdx] : initialBoard;
    const currentLog = result && stepIdx > 0 ? result.logs[stepIdx - 1] : null;
    const highlightedTile = currentLog ? currentLog.tile : null;
    return (
      <div className="compare-panel">
        <div className="compare-panel-label">{label}</div>
        <div className="split-layout">
          <div className="split-left">
            <Board state={board} highlightedTile={highlightedTile} />
          </div>
          <LogPanel result={result} stepIdx={stepIdx} heuristic={heuristic} logRef={logRef} />
        </div>
        {done && result && (
          <div className="panel-done-badge">Solved in {result.path.length - 1} steps</div>
        )}
      </div>
    );
  }

  let winner = null;
  if (bothDone && resultM && resultP) {
    if (resultM.nodesExpanded < resultP.nodesExpanded) winner = 'manhattan';
    else if (resultP.nodesExpanded < resultM.nodesExpanded) winner = 'misplaced';
  }

  return (
    <div className="view compare-view">

      <button className="back-btn" onClick={handleBack}>← Back</button>
      <h1>Compare Heuristics</h1>
      <p className="subtitle">Both heuristics solve the same puzzle — watch them side by side.</p>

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
              <p>Both puzzles solve automatically. You can pause at any time.</p>
            </div>
            <div className="mode-card" onClick={handleStartManual}>
              <span className="mode-icon">&#8594;</span>
              <strong>Step by Step</strong>
              <p>Click "Next Step" to advance both puzzles one move at a time.</p>
            </div>
          </div>
        </div>
      )}

      {playMode === 'auto' && !bothDone && (
        <div className="controls">
          {paused
            ? <button className="primary-btn" onClick={handleResume}>Resume</button>
            : <button onClick={handlePause}>Pause</button>
          }
          <button onClick={handleReset}>Reset</button>
        </div>
      )}

      {playMode === 'manual' && !bothDone && (
        <div className="controls">
          <button className="primary-btn" onClick={handleNextStep} disabled={bothDone}>
            Next Step →
          </button>
          <button onClick={handleReset}>Reset</button>
          {(doneM && !doneP) && <span className="panel-done-badge">Manhattan done — keep stepping for Misplaced</span>}
          {(doneP && !doneM) && <span className="panel-done-badge">Misplaced done — keep stepping for Manhattan</span>}
        </div>
      )}

      {bothDone && (
        <div className="controls">
          <span className="done-badge">Both Solved!</span>
          <button onClick={handleReset}>Reset</button>
        </div>
      )}

      <div className="compare-panels">
        {renderPanel('Manhattan Distance', 'manhattan', resultM, stepM, doneM, logRefM)}
        <div className="compare-divider" />
        {renderPanel('Misplaced Tiles', 'misplaced', resultP, stepP, doneP, logRefP)}
      </div>

      {bothDone && resultM && resultP && (
        <div className="comparison-result">
          <h2>Results</h2>
          <div className="result-cards">
            <div className={winner === 'manhattan' ? 'result-card winner-card' : 'result-card'}>
              {winner === 'manhattan' && <div className="winner-badge">More Efficient</div>}
              {winner === null && <div className="tie-badge">Tied</div>}
              <h3>Manhattan Distance</h3>
              <div className="result-stats">
                <div><span>{resultM.path.length - 1}</span><small>Steps</small></div>
                <div><span>{resultM.nodesExpanded}</span><small>Nodes Expanded</small></div>
                <div><span>{resultM.timeTaken}ms</span><small>Time</small></div>
              </div>
            </div>
            <div className={winner === 'misplaced' ? 'result-card winner-card' : 'result-card'}>
              {winner === 'misplaced' && <div className="winner-badge">More Efficient</div>}
              {winner === null && <div className="tie-badge">Tied</div>}
              <h3>Misplaced Tiles</h3>
              <div className="result-stats">
                <div><span>{resultP.path.length - 1}</span><small>Steps</small></div>
                <div><span>{resultP.nodesExpanded}</span><small>Nodes Expanded</small></div>
                <div><span>{resultP.timeTaken}ms</span><small>Time</small></div>
              </div>
            </div>
          </div>
          <p className="insight">
            A* with Manhattan expanded <strong>{resultM.nodesExpanded} nodes</strong> vs Misplaced's <strong>{resultP.nodesExpanded} nodes</strong> —{' '}
            {winner === 'manhattan'
              ? 'Manhattan is more informed so it searched less.'
              : winner === 'misplaced'
              ? 'Misplaced was more efficient on this particular puzzle.'
              : 'both heuristics were equally efficient on this puzzle.'}
          </p>
        </div>
      )}

    </div>
  );
}
