import React, { useState } from 'react';
import InfoView from './components/InfoView';
import SolveView from './components/SolveView';
import CompareView from './components/CompareView';
import './App.css';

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
