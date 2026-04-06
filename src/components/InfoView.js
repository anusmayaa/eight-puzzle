import React, { useState } from 'react';
import { ManhattanIcon, MisplacedIcon } from './Icons';

export default function InfoView({ onChoose }) {
  const [openSection, setOpenSection] = useState(null);

  function toggle(key) {
    setOpenSection(openSection === key ? null : key);
  }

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
        <p className="subtitle">Watch a computer solve a sliding puzzle — and understand exactly how it thinks.</p>
      </div>

      <div className="info-sections">

        {/* Always visible */}
        <div className="info-section-static">
          <div className="info-section-static-title">What is the 8-Puzzle?</div>
          <div className="info-section-body">
            <p>A 3×3 grid with 8 numbered tiles and one empty space. You slide tiles into the empty spot to rearrange them. The goal is to reach this arrangement:</p>
            <div className="goal-grid">
              {[1,2,3,4,5,6,7,8,0].map((v, i) => (
                <div key={i} className={v === 0 ? 'goal-tile goal-tile-empty' : 'goal-tile'}>{v !== 0 ? v : ''}</div>
              ))}
            </div>
            <p>The puzzle looks simple but can take dozens of moves — and a computer needs a smart strategy to solve it efficiently.</p>
          </div>
        </div>

        {/* Always visible */}
        <div className="info-section-static">
          <div className="info-section-static-title">What is A*?</div>
          <div className="info-section-body">
            <p>A* (pronounced "A-star") is an algorithm — a step-by-step method a computer uses to solve problems. Instead of trying every possible move blindly, A* makes an educated guess at each step about which move is most likely to lead to the solution fastest.</p>
            <p>It scores every possible move with a formula:</p>
            <div className="formula">f = g + h</div>
            <div className="formula-rows">
              <div className="formula-row"><span className="formula-key">g</span><span>how many moves have been made so far</span></div>
              <div className="formula-row"><span className="formula-key">h</span><span>an estimate of how many more moves are still needed</span></div>
              <div className="formula-row"><span className="formula-key">f</span><span>total estimated cost — A* always picks the move with the lowest f</span></div>
            </div>
            <p className="info-analogy">Think of it like GPS navigation — it doesn't try every road, it estimates which route looks shortest and follows that.</p>
          </div>
        </div>

        {/* Collapsible */}
        <div className="info-section">
          <button className="info-section-toggle" onClick={() => toggle('heuristic')}>
            <span>What is a Heuristic?</span>
            <span className="info-toggle-icon">{openSection === 'heuristic' ? '−' : '+'}</span>
          </button>
          {openSection === 'heuristic' && (
            <div className="info-section-body">
              <p>The <strong>h</strong> in the formula is called a heuristic — an educated guess. A* can't know the exact number of moves remaining without solving the puzzle, so it estimates. The closer the estimate is to reality, the fewer wrong paths A* explores.</p>
              <p>This visualizer lets you compare two heuristics:</p>
              <div className="heuristic-compare">
                <div className="heuristic-compare-card">
                  <strong>Manhattan Distance</strong>
                  <p>For each tile, count how many squares it needs to travel horizontally and vertically to reach its correct position. Add all those distances up. Smarter and more accurate.</p>
                </div>
                <div className="heuristic-compare-card">
                  <strong>Misplaced Tiles</strong>
                  <p>Simply count how many tiles are sitting in the wrong position. Easier to compute, but less accurate because it ignores how far out of place each tile actually is.</p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="info-section">
          <button className="info-section-toggle" onClick={() => toggle('why')}>
            <span>Why does the heuristic matter?</span>
            <span className="info-toggle-icon">{openSection === 'why' ? '−' : '+'}</span>
          </button>
          {openSection === 'why' && (
            <div className="info-section-body">
              <p>Both heuristics always find the shortest solution — A* guarantees that. The difference is how much searching they do along the way. A better heuristic means fewer wrong paths explored, measured by <strong>nodes expanded</strong>. The lower that number, the more efficient the heuristic.</p>
            </div>
          )}
        </div>

        <div className="info-section">
          <button className="info-section-toggle" onClick={() => toggle('whatyousee')}>
            <span>What will you see?</span>
            <span className="info-toggle-icon">{openSection === 'whatyousee' ? '−' : '+'}</span>
          </button>
          {openSection === 'whatyousee' && (
            <div className="info-section-body">
              <ul className="info-list">
                <li>The puzzle board updating move by move</li>
                <li>At each step: the g, h, and f values A* used to make that decision</li>
                <li>A plain-English explanation of why that tile was moved</li>
                <li>A final comparison showing how many nodes each heuristic had to explore</li>
              </ul>
            </div>
          )}
        </div>

      </div>

      <h2 className="choose-title">Choose a Heuristic</h2>

      <div className="heuristic-cards">
        <div className="h-card">
          <div className="h-card-top">
            <span className="h-svg"><ManhattanIcon size={26} /></span>
            <h3>Manhattan Distance</h3>
          </div>
          <p>Counts how many squares each tile must travel to reach its goal. More accurate, explores fewer nodes.</p>
          <button className="primary-btn" onClick={() => onChoose('manhattan')}>Solve with Manhattan →</button>
        </div>
        <div className="h-card">
          <div className="h-card-top">
            <span className="h-svg"><MisplacedIcon size={26} /></span>
            <h3>Misplaced Tiles</h3>
          </div>
          <p>Counts how many tiles are in the wrong position. Simpler but less accurate, explores more nodes.</p>
          <button className="primary-btn" onClick={() => onChoose('misplaced')}>Solve with Misplaced →</button>
        </div>
      </div>

      <div className="compare-cta">
        <p>Want to see both side by side?</p>
        <button className="outline-btn" onClick={() => onChoose('compare')}>Compare Both Heuristics</button>
      </div>

    </div>
  );
}
