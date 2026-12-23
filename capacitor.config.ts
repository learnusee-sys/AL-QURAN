const config = {
  appId: 'com.maipainttech.alquran20riwayat',
  appName: 'Al-Quran Al-Kareem',
  webDir: 'dist',
  bundledWebRuntime: false,
  backgroundColor: '#dcfce7',
  android: {
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1800,
      launchAutoHide: true,
      backgroundColor: '#dcfce7',
      androidSplashResourceName: 'splash',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
    },
    StatusBar: {
      backgroundColor: '#7ae89b',
      style: 'LIGHT',
    },
  },
};

export default config;
