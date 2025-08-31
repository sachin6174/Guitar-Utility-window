import React, { useState, useRef } from 'react';
import { useMetronome } from '../hooks/useMetronome';
import './MetronomeView.css';

interface TimeSignature {
  beats: number;
  noteValue: number;
  label: string;
}

interface Subdivision {
  value: string;
  label: string;
  multiplier: number;
}

const timeSignatures: TimeSignature[] = [
  { beats: 4, noteValue: 4, label: '4/4' },
  { beats: 3, noteValue: 4, label: '3/4' },
  { beats: 2, noteValue: 4, label: '2/4' },
  { beats: 6, noteValue: 8, label: '6/8' },
  { beats: 12, noteValue: 8, label: '12/8' },
];

const subdivisions: Subdivision[] = [
  { value: 'quarter', label: '♩', multiplier: 1 },
  { value: 'eighth', label: '♫', multiplier: 2 },
  { value: 'triplet', label: '♩♪♪', multiplier: 3 },
  { value: 'sixteenth', label: '♬', multiplier: 4 },
];

const MetronomeView: React.FC = () => {
  const [bpm, setBpm] = useState(120);
  const [timeSignature, setTimeSignature] = useState(timeSignatures[0]);
  const [subdivision, setSubdivision] = useState(subdivisions[0]);
  const tapTimesRef = useRef<number[]>([]);
  
  const { 
    isPlaying, 
    currentBeat, 
    start, 
    stop, 
    setBPM,
    setTimeSignature: setMetronomeTimeSignature,
    setSubdivision: setMetronomeSubdivision,
    testAudio
  } = useMetronome();

  const handleBpmChange = (newBpm: number) => {
    const clampedBpm = Math.max(40, Math.min(240, newBpm));
    setBpm(clampedBpm);
    setBPM(clampedBpm);
  };

  const handleTapTempo = () => {
    const now = Date.now();
    tapTimesRef.current.push(now);
    
    // Keep only the last 8 taps for accuracy
    if (tapTimesRef.current.length > 8) {
      tapTimesRef.current.shift();
    }
    
    if (tapTimesRef.current.length >= 2) {
      const intervals = [];
      for (let i = 1; i < tapTimesRef.current.length; i++) {
        intervals.push(tapTimesRef.current[i] - tapTimesRef.current[i - 1]);
      }
      
      const averageInterval = intervals.reduce((a, b) => a + b) / intervals.length;
      const newBpm = Math.round(60000 / averageInterval);
      
      if (newBpm >= 40 && newBpm <= 240) {
        handleBpmChange(newBpm);
      }
    }
    
    // Clear taps after 3 seconds of inactivity
    setTimeout(() => {
      const timeSinceLastTap = Date.now() - now;
      if (timeSinceLastTap >= 3000) {
        tapTimesRef.current = [];
      }
    }, 3000);
  };

  const handlePlay = () => {
    if (isPlaying) {
      stop();
    } else {
      setMetronomeTimeSignature(timeSignature.beats, timeSignature.noteValue);
      setMetronomeSubdivision(subdivision.multiplier);
      start();
    }
  };

  const handleTimeSignatureChange = (newTimeSignature: TimeSignature) => {
    setTimeSignature(newTimeSignature);
    if (isPlaying) {
      setMetronomeTimeSignature(newTimeSignature.beats, newTimeSignature.noteValue);
    }
  };

  const handleSubdivisionChange = (newSubdivision: Subdivision) => {
    setSubdivision(newSubdivision);
    if (isPlaying) {
      setMetronomeSubdivision(newSubdivision.multiplier);
    }
  };

  return (
    <div className="metronome-view">
      <div className="metronome-header">
        <h1>Metronome</h1>
      </div>

      <div className="bpm-display">
        <div className="bpm-value">{bpm}</div>
        <div className="bpm-label">BPM</div>
      </div>

      <div className="bpm-controls">
        <button 
          className="bpm-button"
          onClick={() => handleBpmChange(bpm - 1)}
        >
          -
        </button>
        <input
          type="range"
          min="40"
          max="240"
          value={bpm}
          onChange={(e) => handleBpmChange(parseInt(e.target.value))}
          className="bpm-slider"
        />
        <button 
          className="bpm-button"
          onClick={() => handleBpmChange(bpm + 1)}
        >
          +
        </button>
      </div>

      <div className="tempo-controls">
        <button className="tap-tempo-button" onClick={handleTapTempo}>
          Tap Tempo
        </button>
        <button className="test-audio-button" onClick={testAudio}>
          Test Audio
        </button>
      </div>

      <div className="visual-metronome">
        <div className="beat-indicators">
          {Array.from({ length: timeSignature.beats }, (_, i) => (
            <div
              key={i}
              className={`beat-indicator ${
                isPlaying && currentBeat === i + 1 ? 'active' : ''
              } ${i === 0 ? 'downbeat' : ''}`}
            >
              {i + 1}
            </div>
          ))}
        </div>
      </div>

      <div className="time-signature-selector">
        <h3>Time Signature</h3>
        <div className="selector-grid">
          {timeSignatures.map((ts) => (
            <button
              key={ts.label}
              className={`selector-button ${timeSignature.label === ts.label ? 'selected' : ''}`}
              onClick={() => handleTimeSignatureChange(ts)}
            >
              {ts.label}
            </button>
          ))}
        </div>
      </div>

      <div className="subdivision-selector">
        <h3>Subdivision</h3>
        <div className="selector-grid">
          {subdivisions.map((sub) => (
            <button
              key={sub.value}
              className={`selector-button ${subdivision.value === sub.value ? 'selected' : ''}`}
              onClick={() => handleSubdivisionChange(sub)}
            >
              <span className="subdivision-symbol">{sub.label}</span>
            </button>
          ))}
        </div>
      </div>

      <button 
        className={`play-button ${isPlaying ? 'playing' : ''}`}
        onClick={handlePlay}
      >
        {isPlaying ? (
          <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
            <path d="M6 4H10V20H6V4ZM14 4H18V20H14V4Z" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
            <path d="M8 5V19L19 12L8 5Z" />
          </svg>
        )}
        {isPlaying ? 'Stop' : 'Start'}
      </button>
    </div>
  );
};

export default MetronomeView;