import React from 'react';

const TitleBar: React.FC = () => {
  const handleMinimize = () => {
    if (window.electronAPI) {
      window.electronAPI.minimizeWindow();
    }
  };

  const handleClose = () => {
    if (window.electronAPI) {
      window.electronAPI.closeWindow();
    }
  };

  return (
    <div className="title-bar">
      <div className="title-bar-controls">
        <button 
          className="title-bar-button close-button" 
          onClick={handleClose}
          aria-label="Close"
        />
        <button 
          className="title-bar-button minimize-button" 
          onClick={handleMinimize}
          aria-label="Minimize"
        />
      </div>
      <div className="title-bar-title">Guitar Utility</div>
      <div style={{ width: '28px' }} /> {/* Spacer for centering */}
    </div>
  );
};

export default TitleBar;