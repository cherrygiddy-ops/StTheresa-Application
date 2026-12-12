import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.cashbook.app',
  appName: 'Cashbook',
  webDir: 'dist',
  server: {
    url: 'https://cashbook.hotelpos.top',
    cleartext: false
  }
};

export default config;