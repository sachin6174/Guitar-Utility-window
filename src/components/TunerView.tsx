import React, { useState, useEffect, useRef } from 'react';
import { useTuner } from '../hooks/useTuner';
import './TunerView.css';

interface GuitarString {
  name: string;
  frequency: number;
  octave: string;
}

const guitarStrings: GuitarString[] = [
  { name: 'E', frequency: 82.41, octave: '₂' },
  { name: 'A', frequency: 110.0, octave: '₁' },
  { name: 'D', frequency: 146.83, octave: '₂' },
  { name: 'G', frequency: 196.0, octave: '₂' },
  { name: 'B', frequency: 246.94, octave: '₂' },
  { name: 'E', frequency: 329.63, octave: '₃' },
];

const TunerView: React.FC = () => {
  const [selectedString, setSelectedString] = useState<number>(0);
  const [isAutoDetect, setIsAutoDetect] = useState(true);
  const { 
    frequency, 
    isListening, 
    startListening, 
    stopListening, 
    requestPermission,
    hasPermission 
  } = useTuner();

  const getTuningStatus = (detected: number, target: number) => {
    const difference = detected - target;
    const cents = Math.round(1200 * Math.log2(detected / target));
    
    if (Math.abs(cents) <= 5) return { status: 'in-tune', cents };
    if (Math.abs(cents) <= 15) {
      return { status: cents > 0 ? 'slightly-sharp' : 'slightly-flat', cents };
    }
    return { status: cents > 0 ? 'too-sharp' : 'too-flat', cents };
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'in-tune': return '#22c55e';
      case 'slightly-sharp': return '#eab308';
      case 'slightly-flat': return '#eab308';
      case 'too-sharp': return '#ef4444';
      case 'too-flat': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const currentString = guitarStrings[selectedString];
  const tuningInfo = frequency > 0 ? getTuningStatus(frequency, currentString.frequency) : null;

  useEffect(() => {
    // Auto-request permission when component mounts
    if (!hasPermission) {
      console.log('Auto-requesting microphone permission...');
      requestPermission().then(granted => {
        if (granted) {
          startListening();
        }
      });
    } else if (hasPermission && !isListening) {
      startListening();
    }
  }, [hasPermission, isListening, startListening, requestPermission]);

  const handlePermissionRequest = async () => {
    const granted = await requestPermission();
    if (granted) {
      startListening();
    }
  };

  if (!hasPermission) {
    return (
      <div className="tuner-view permission-view">
        <div className="permission-content">
          <div className="microphone-icon">
            <svg viewBox="0 0 24 24" width="64" height="64" fill="currentColor">
              <path d="M12 2C13.1 2 14 2.9 14 4V10C14 11.1 13.1 12 12 12S10 11.1 10 10V4C10 2.9 10.9 2 12 2M19 10V12C19 15.87 15.87 19 12 19S5 15.87 5 12V10H7V12C7 14.76 9.24 17 12 17S17 14.76 17 12V10H19Z" />
            </svg>
          </div>
          <h2>Microphone Access Required</h2>
          <p>Guitar Utility needs access to your microphone to detect guitar frequencies for tuning.</p>
          <button className="permission-button" onClick={handlePermissionRequest}>
            Grant Microphone Access
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="tuner-view">
      <div className="tuner-header">
        <h1>Guitar Tuner</h1>
        <div className="detection-toggle">
          <button
            className={`toggle-button ${isAutoDetect ? 'active' : ''}`}
            onClick={() => setIsAutoDetect(true)}
          >
            Auto
          </button>
          <button
            className={`toggle-button ${!isAutoDetect ? 'active' : ''}`}
            onClick={() => setIsAutoDetect(false)}
          >
            Manual
          </button>
        </div>
      </div>

      <div className="frequency-display">
        <div className="frequency-value">
          {frequency > 0 ? `${frequency.toFixed(1)} Hz` : '-- Hz'}
        </div>
        {tuningInfo && (
          <div className="cents-display" style={{ color: getStatusColor(tuningInfo.status) }}>
            {tuningInfo.cents > 0 ? '+' : ''}{tuningInfo.cents} cents
          </div>
        )}
        <div className="audio-status">
          {!hasPermission && '🔴 No Microphone Permission'}
          {hasPermission && !isListening && '🟡 Permission Granted - Starting...'}
          {hasPermission && isListening && frequency > 0 && '🟢 Detecting Audio'}
          {hasPermission && isListening && frequency === 0 && '🔵 Listening... (Play your guitar)'}
        </div>
      </div>

      <div className="tuning-indicator">
        <div className="indicator-track">
          <div className="indicator-center"></div>
          {tuningInfo && (
            <div 
              className="indicator-needle"
              style={{
                transform: `translateX(${Math.max(-100, Math.min(100, tuningInfo.cents * 2))}px)`,
                backgroundColor: getStatusColor(tuningInfo.status)
              }}
            />
          )}
        </div>
        <div className="indicator-labels">
          <span>♭</span>
          <span>♯</span>
        </div>
      </div>

      <div className="string-selector">
        {guitarStrings.map((string, index) => (
          <button
            key={index}
            className={`string-button ${selectedString === index ? 'selected' : ''} ${
              tuningInfo && selectedString === index ? tuningInfo.status : ''
            }`}
            onClick={() => setSelectedString(index)}
            style={
              tuningInfo && selectedString === index
                ? { borderColor: getStatusColor(tuningInfo.status) }
                : {}
            }
          >
            <div className="string-name">{string.name}{string.octave}</div>
            <div className="string-frequency">{string.frequency.toFixed(1)} Hz</div>
          </button>
        ))}
      </div>

      <div className="tuning-status">
        {tuningInfo && (
          <div 
            className="status-text"
            style={{ color: getStatusColor(tuningInfo.status) }}
          >
            {tuningInfo.status === 'in-tune' && '✓ In Tune'}
            {tuningInfo.status === 'slightly-flat' && '♭ Slightly Flat'}
            {tuningInfo.status === 'slightly-sharp' && '♯ Slightly Sharp'}
            {tuningInfo.status === 'too-flat' && '♭♭ Too Flat'}
            {tuningInfo.status === 'too-sharp' && '♯♯ Too Sharp'}
          </div>
        )}
      </div>
    </div>
  );
};

export default TunerView;