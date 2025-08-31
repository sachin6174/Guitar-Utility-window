import { useState, useCallback, useRef, useEffect } from 'react';

interface MetronomeState {
  isPlaying: boolean;
  currentBeat: number;
  bpm: number;
  beatsPerMeasure: number;
  noteValue: number;
  subdivision: number;
}

export const useMetronome = () => {
  const [state, setState] = useState<MetronomeState>({
    isPlaying: false,
    currentBeat: 1,
    bpm: 120,
    beatsPerMeasure: 4,
    noteValue: 4,
    subdivision: 1,
  });

  const audioContextRef = useRef<AudioContext | null>(null);
  const nextBeatTimeRef = useRef<number>(0);
  const timerIdRef = useRef<number | null>(null);

  // Create click sound using oscillator (more reliable than pre-generated buffers)
  const playClick = useCallback((isDownbeat: boolean = false) => {
    if (!audioContextRef.current) return;

    try {
      const currentTime = audioContextRef.current.currentTime;
      const oscillator = audioContextRef.current.createOscillator();
      const gainNode = audioContextRef.current.createGain();

      // Connect nodes
      oscillator.connect(gainNode);
      gainNode.connect(audioContextRef.current.destination);

      // Set frequency - higher for downbeat, lower for regular beats
      oscillator.frequency.setValueAtTime(
        isDownbeat ? 1000 : 800, 
        currentTime
      );

      // Create sharp click envelope
      gainNode.gain.setValueAtTime(0, currentTime);
      gainNode.gain.linearRampToValueAtTime(0.3, currentTime + 0.002);
      gainNode.gain.exponentialRampToValueAtTime(0.001, currentTime + 0.1);

      // Play the click
      oscillator.start(currentTime);
      oscillator.stop(currentTime + 0.1);

      console.log(`Click played: ${isDownbeat ? 'DOWNBEAT' : 'beat'} at ${currentTime}`);
    } catch (error) {
      console.error('Error playing click:', error);
    }
  }, []);

  // More precise scheduling using requestAnimationFrame
  const scheduler = useCallback(() => {
    if (!audioContextRef.current || !state.isPlaying) return;

    const currentTime = audioContextRef.current.currentTime;
    const beatInterval = 60.0 / (state.bpm * state.subdivision);
    
    // Schedule all beats that should be played in the next 100ms
    while (nextBeatTimeRef.current < currentTime + 0.1) {
      const isDownbeat = state.currentBeat === 1;
      
      // Schedule the click to play at the exact time
      const scheduleTime = nextBeatTimeRef.current;
      
      // Use setTimeout for precise timing
      const delay = Math.max(0, (scheduleTime - currentTime) * 1000);
      setTimeout(() => {
        playClick(isDownbeat);
      }, delay);

      // Update beat counter
      setState(prev => ({
        ...prev,
        currentBeat: prev.currentBeat >= prev.beatsPerMeasure ? 1 : prev.currentBeat + 1,
      }));

      nextBeatTimeRef.current += beatInterval;
    }

    // Continue scheduling
    if (state.isPlaying) {
      timerIdRef.current = requestAnimationFrame(scheduler);
    }
  }, [playClick, state.isPlaying, state.bpm, state.subdivision, state.currentBeat, state.beatsPerMeasure]);

  const start = useCallback(async () => {
    if (state.isPlaying) return;

    try {
      // Initialize AudioContext
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }

      // Resume AudioContext if suspended (required by browsers)
      if (audioContextRef.current.state === 'suspended') {
        await audioContextRef.current.resume();
      }

      console.log('AudioContext state:', audioContextRef.current.state);
      console.log('Starting metronome at', state.bpm, 'BPM');

      setState(prev => ({ 
        ...prev, 
        isPlaying: true, 
        currentBeat: 1 
      }));

      // Set the time for the first beat
      nextBeatTimeRef.current = audioContextRef.current.currentTime;

      // Play the first beat immediately
      playClick(true);

      // Start the scheduler
      timerIdRef.current = requestAnimationFrame(scheduler);

    } catch (error) {
      console.error('Failed to start metronome:', error);
      alert('Failed to start metronome. Please check your audio settings.');
    }
  }, [state.isPlaying, state.bpm, scheduler, playClick]);

  const stop = useCallback(() => {
    console.log('Stopping metronome');
    
    setState(prev => ({ 
      ...prev, 
      isPlaying: false, 
      currentBeat: 1 
    }));

    if (timerIdRef.current) {
      cancelAnimationFrame(timerIdRef.current);
      timerIdRef.current = null;
    }
  }, []);

  const setBPM = useCallback((bpm: number) => {
    setState(prev => ({ ...prev, bpm }));
  }, []);

  const setTimeSignature = useCallback((beats: number, noteValue: number) => {
    setState(prev => ({ 
      ...prev, 
      beatsPerMeasure: beats, 
      noteValue,
      currentBeat: 1 
    }));
  }, []);

  const setSubdivision = useCallback((subdivision: number) => {
    setState(prev => ({ ...prev, subdivision }));
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerIdRef.current) {
        cancelAnimationFrame(timerIdRef.current);
      }
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close();
      }
    };
  }, []);

  // Test audio capability
  const testAudio = useCallback(async () => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      
      if (audioContextRef.current.state === 'suspended') {
        await audioContextRef.current.resume();
      }
      
      playClick(true);
      console.log('Audio test successful');
    } catch (error) {
      console.error('Audio test failed:', error);
    }
  }, [playClick]);

  return {
    isPlaying: state.isPlaying,
    currentBeat: state.currentBeat,
    bpm: state.bpm,
    beatsPerMeasure: state.beatsPerMeasure,
    noteValue: state.noteValue,
    subdivision: state.subdivision,
    start,
    stop,
    setBPM,
    setTimeSignature,
    setSubdivision,
    testAudio, // For debugging
  };
};