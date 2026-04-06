import React from 'react';

export default function LogPanel({ result, stepIdx, heuristic, logRef }) {
  const visibleLogs = result ? result.logs.slice(0, stepIdx) : [];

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

  return (
    <div className="split-right">
      <div className="log-header">Algorithm Steps</div>
      <div className="log-panel" ref={logRef}>
        {!result && (
          <div className="log-empty-state">
            <p className="log-empty-body">Pick a mode to get started.</p>
          </div>
        )}
        {result && visibleLogs.map((log, idx) => {
          const isActive = idx === stepIdx - 1;
          const e = explain(log);
          return (
            <div key={idx} className={isActive ? 'log-entry log-active' : 'log-entry'}>
              <div className="log-entry-top">
                <span className="log-step">Step {log.step}</span>
              </div>
              {isActive && e && (
                <div className="log-explain">
                  <p>{e.move}</p>
                  <p>{e.g}</p>
                  <p>{e.h}</p>
                  <p className="log-explain-f">{e.f}</p>
                </div>
              )}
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
  );
}
