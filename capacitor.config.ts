import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.okuyaz.app',
  appName: 'OkuYaz',
  webDir: 'dist',
  android: {
    // Mikrofon/kamera izinleri AndroidManifest.xml'e eklenmelidir (README'ye bakınız)
    allowMixedContent: false,
  },
};

export default config;
