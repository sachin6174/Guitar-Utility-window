# Guitar Utility - Windows Desktop App

A professional guitar tuner and metronome application for Windows, ported from the macOS version using Electron and React.

## Features

### Guitar Tuner
- **Real-time frequency detection** using advanced FFT analysis
- **Auto/Manual string detection** for all 6 guitar strings
- **High-precision tuning** with cents display and visual indicators
- **Standard tuning support**: E₂-A₁-D₂-G₂-B₂-E₃
- **Visual feedback** with color-coded tuning status

### Metronome
- **BPM range**: 40-240 beats per minute
- **Tap tempo** functionality for quick BPM setting
- **Time signatures**: 4/4, 3/4, 2/4, 6/8, 12/8
- **Subdivisions**: Quarter notes, eighth notes, triplets, sixteenth notes
- **Visual metronome** with beat indicators and downbeat emphasis
- **High-quality audio** with distinct downbeat and upbeat sounds

## Installation

### Prerequisites
- Node.js 16 or higher
- npm or yarn

### Development Setup

1. **Clone or extract the project:**
   ```bash
   cd "Guitar Utility windows"
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start development server:**
   ```bash
   npm start
   ```

### Building for Production

1. **Build the application:**
   ```bash
   npm run build
   ```

2. **Create Windows installer:**
   ```bash
   npm run dist
   ```

The installer will be created in the `release` folder.

## Usage

### First Run
1. Launch the application
2. Grant microphone permission when prompted (required for tuner)
3. Select the Tuner or Metronome tab

### Guitar Tuner
1. Select "Auto" mode for automatic string detection or "Manual" to choose a specific string
2. Play a string on your guitar
3. Watch the frequency display and tuning indicator
4. Tune your guitar until the indicator shows "In Tune" (green)

### Metronome
1. Set your desired BPM using the slider or +/- buttons
2. Use "Tap Tempo" to set BPM by tapping the beat
3. Choose your time signature (4/4, 3/4, etc.)
4. Select subdivision (quarter notes, eighth notes, etc.)
5. Press "Start" to begin the metronome

## Technical Details

### Architecture
- **Frontend**: React 18 with TypeScript
- **Desktop Framework**: Electron 28
- **Audio Processing**: Web Audio API with custom FFT analysis
- **UI**: Modern CSS with backdrop-filter effects

### Audio Features
- **Autocorrelation-based** pitch detection for accuracy
- **Parabolic interpolation** for sub-bin frequency precision
- **Low-latency processing** for real-time feedback
- **Noise filtering** to reduce false readings

## Development

### Project Structure
```
src/
├── components/          # React components
│   ├── TunerView.tsx   # Guitar tuner interface
│   ├── MetronomeView.tsx # Metronome interface
│   ├── TitleBar.tsx    # Custom window title bar
│   └── TabBar.tsx      # Tab navigation
├── hooks/              # Custom React hooks
│   ├── useTuner.ts     # Tuner logic and audio processing
│   └── useMetronome.ts # Metronome timing and audio
├── types/              # TypeScript definitions
└── App.tsx             # Main application component

electron/
├── main.ts             # Main Electron process
├── preload.ts          # Preload script for security
└── utils.ts            # Utility functions
```

### Scripts
- `npm start` - Start development server
- `npm run build` - Build for production
- `npm run dist` - Create Windows installer
- `npm run pack` - Package without installer

## Troubleshooting

### Microphone Issues
- Ensure microphone permissions are granted
- Check Windows privacy settings for microphone access
- Try restarting the application if audio stops working

### Performance
- Close other audio applications if experiencing latency
- Ensure your microphone is properly connected
- Use a direct USB microphone for best results

## License

MIT License - feel free to modify and distribute.

## Credits

Ported from the original macOS Guitar Utility app, maintaining all core functionality while adding Windows-specific optimizations.