import React, { useState } from 'react';
import TitleBar from './components/TitleBar';
import TabBar from './components/TabBar';
import TunerView from './components/TunerView';
import MetronomeView from './components/MetronomeView';

export type AppTab = 'tuner' | 'metronome';

const App: React.FC = () => {
  const [selectedTab, setSelectedTab] = useState<AppTab>('tuner');

  return (
    <div className="app">
      <TitleBar />
      <div className="content">
        <div className="tab-content">
          {selectedTab === 'tuner' && <TunerView />}
          {selectedTab === 'metronome' && <MetronomeView />}
        </div>
        <TabBar selectedTab={selectedTab} onTabChange={setSelectedTab} />
      </div>
    </div>
  );
};

export default App;