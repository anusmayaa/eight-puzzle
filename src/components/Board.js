import React from 'react';
import '../Board.css';

export default function Board({ state, highlightedTile }) {
  return (
    <div className="board">
      {state.map((val, i) => (
        <div
          key={i}
          className={`tile${val === 0 ? ' empty' : ''}${val !== 0 && val === highlightedTile ? ' moving' : ''}`}
        >
          {val !== 0 ? val : ''}
        </div>
      ))}
    </div>
  );
}
