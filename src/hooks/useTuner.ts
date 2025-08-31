import { useState, useCallback, useRef, useEffect } from 'react';

interface TunerState {
  frequency: number;
  isListening: boolean;
  hasPermission: boolean;
}

export const useTuner = () => {
  const [state, setState] = useState<TunerState>({
    frequency: 0,
    isListening: false,
    hasPermission: false,
  });

  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const microphoneRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  const requestPermission = useCallback(async (): Promise<boolean> => {
    try {
      console.log('Requesting microphone permission...');
      
      // Request microphone access directly
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          sampleRate: 44100,
          channelCount: 1,
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        } 
      });
      
      console.log('Microphone permission granted!');
      
      // Test the stream briefly then stop it
      stream.getTracks().forEach(track => track.stop());
      
      setState(prev => ({ ...prev, hasPermission: true }));
      return true;
    } catch (error) {
      console.error('Microphone permission denied:', error);
      alert('Microphone access denied. Please allow microphone access in your browser settings and try again.');
      setState(prev => ({ ...prev, hasPermission: false }));
      return false;
    }
  }, []);

  const getFrequency = useCallback((dataArray: Float32Array, sampleRate: number): number => {
    // FFT-based fundamental frequency detection (like Mac version)
    const SIZE = dataArray.length;
    let rms = 0;
    
    // Calculate RMS to check if there's enough signal
    for (let i = 0; i < SIZE; i++) {
      const val = dataArray[i];
      rms += val * val;
    }
    rms = Math.sqrt(rms / SIZE);
    
    // If signal is too quiet, return 0
    if (rms < 0.005) {
      console.log('Signal too quiet, RMS:', rms.toFixed(6));
      return 0;
    }
    console.log('Processing signal, RMS:', rms.toFixed(6));
    
    // Apply Hanning window to reduce spectral leakage
    const windowedData = new Float32Array(SIZE);
    for (let i = 0; i < SIZE; i++) {
      const window = 0.5 * (1 - Math.cos(2 * Math.PI * i / (SIZE - 1)));
      windowedData[i] = dataArray[i] * window;
    }
    
    // Create frequency domain data using Web Audio API's FFT
    const fftSize = SIZE;
    const freqData = new Float32Array(fftSize / 2);
    
    // We need to use the analyser's frequency data instead of manual FFT
    // This will be handled in processAudio function
    return 0; // Placeholder - will be replaced with proper FFT implementation
  }, []);

  const processAudio = useCallback(() => {
    if (!analyserRef.current || !audioContextRef.current) return;
    
    const fftSize = analyserRef.current.fftSize;
    const sampleRate = audioContextRef.current.sampleRate;
    
    // Get time domain data for RMS calculation
    const timeData = new Float32Array(fftSize);
    analyserRef.current.getFloatTimeDomainData(timeData);
    
    // Calculate RMS to check signal strength
    let rms = 0;
    for (let i = 0; i < timeData.length; i++) {
      rms += timeData[i] * timeData[i];
    }
    rms = Math.sqrt(rms / timeData.length);
    
    if (rms < 0.005) {
      setState(prev => ({ ...prev, frequency: 0 }));
      if (state.isListening) {
        animationFrameRef.current = requestAnimationFrame(processAudio);
      }
      return;
    }
    
    // Get frequency domain data (FFT magnitude spectrum)
    const freqData = new Float32Array(fftSize / 2);
    analyserRef.current.getFloatFrequencyData(freqData);
    
    // Find the fundamental frequency using FFT peak detection
    let maxMagnitude = -Infinity;
    let fundamentalBin = 0;
    
    // Guitar frequency range: 45-180 Hz (like Mac version)
    const minFreq = 45;
    const maxFreq = 180;
    const minBin = Math.round(minFreq * fftSize / sampleRate);
    const maxBin = Math.round(maxFreq * fftSize / sampleRate);
    
    // Find the strongest frequency component in guitar range
    for (let i = minBin; i <= maxBin; i++) {
      if (freqData[i] > maxMagnitude) {
        maxMagnitude = freqData[i];
        fundamentalBin = i;
      }
    }
    
    if (fundamentalBin > 0 && maxMagnitude > -50) { // -50 dB threshold
      // Parabolic interpolation for sub-bin accuracy
      let interpolatedBin = fundamentalBin;
      if (fundamentalBin > 0 && fundamentalBin < freqData.length - 1) {
        const y1 = freqData[fundamentalBin - 1];
        const y2 = freqData[fundamentalBin];
        const y3 = freqData[fundamentalBin + 1];
        
        const a = (y1 - 2 * y2 + y3) / 2;
        const b = (y3 - y1) / 2;
        
        if (a !== 0) {
          const peak = -b / (2 * a);
          interpolatedBin = fundamentalBin + peak;
        }
      }
      
      const frequency = interpolatedBin * sampleRate / fftSize;
      console.log('FFT detected frequency:', frequency.toFixed(1), 'Hz, magnitude:', maxMagnitude.toFixed(1), 'dB');
      setState(prev => ({ ...prev, frequency: Number(frequency.toFixed(1)) }));
    } else {
      setState(prev => ({ ...prev, frequency: 0 }));
    }
    
    if (state.isListening) {
      animationFrameRef.current = requestAnimationFrame(processAudio);
    }
  }, [state.isListening]);

  const startListening = useCallback(async () => {
    try {
      console.log('Starting audio listening...');
      
      if (!state.hasPermission) {
        console.log('No permission yet, requesting...');
        const granted = await requestPermission();
        if (!granted) {
          console.log('Permission denied, cannot start listening');
          return;
        }
      }

      console.log('Getting microphone stream...');
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          sampleRate: 44100,
          channelCount: 1,
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        } 
      });

      console.log('Creating audio context...');
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      // Resume audio context if suspended
      if (audioContextRef.current.state === 'suspended') {
        await audioContextRef.current.resume();
      }
      
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 4096; // Same as Mac version for optimal performance
      analyserRef.current.smoothingTimeConstant = 0.1; // Much less smoothing for more responsive detection
      
      microphoneRef.current = audioContextRef.current.createMediaStreamSource(stream);
      microphoneRef.current.connect(analyserRef.current);
      
      streamRef.current = stream;
      
      console.log('Audio context state:', audioContextRef.current.state);
      console.log('Sample rate:', audioContextRef.current.sampleRate);
      console.log('Audio listening started successfully!');
      
      setState(prev => ({ ...prev, isListening: true, hasPermission: true }));
      
      // Start processing audio
      processAudio();
    } catch (error) {
      console.error('Failed to start audio:', error);
      alert('Failed to access microphone. Please check your microphone settings and try again.');
      setState(prev => ({ ...prev, hasPermission: false }));
    }
  }, [processAudio, requestPermission, state.hasPermission]);

  const stopListening = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    
    if (microphoneRef.current) {
      microphoneRef.current.disconnect();
      microphoneRef.current = null;
    }
    
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    
    analyserRef.current = null;
    
    setState(prev => ({ ...prev, isListening: false, frequency: 0 }));
  }, []);

  // Check for existing permission on mount
  useEffect(() => {
    navigator.permissions?.query({ name: 'microphone' as PermissionName })
      .then(permissionStatus => {
        setState(prev => ({ 
          ...prev, 
          hasPermission: permissionStatus.state === 'granted' 
        }));
      })
      .catch(() => {
        // Permission API not supported, will request when needed
      });
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopListening();
    };
  }, [stopListening]);

  return {
    frequency: state.frequency,
    isListening: state.isListening,
    hasPermission: state.hasPermission,
    startListening,
    stopListening,
    requestPermission,
  };
};