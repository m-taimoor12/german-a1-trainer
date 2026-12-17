import type { CapacitorConfig } from '@capacitor/cli';

// Android app (APK). Build it with `npm run android:build`.
const config: CapacitorConfig = {
  appId: 'io.github.mtaimoor12.wortweg',
  appName: 'Wortweg',
  webDir: 'dist',
  android: {
    backgroundColor: '#faf7f0',
  },
};

export default config;
