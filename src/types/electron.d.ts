export interface ElectronAPI {
  minimizeWindow: () => Promise<void>;
  closeWindow: () => Promise<void>;
  requestMicrophonePermission: () => Promise<boolean>;
  platform: string;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}