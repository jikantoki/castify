import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'xyz.enoki.castify',
  appName: 'Castify',
  // dist/ は Linux 版の .deb 出力先（build.sh）に使うため、nuxt generate の出力を直接参照する
  webDir: '.output/public',
  plugins: {
    StatusBar: {
      overlaysWebView: false,
    },
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert'],
    },
    CapacitorHttp: {
      enabled: true,
    },
  },
  server: {
    androidScheme: 'https',
  },
  android: {
    // useLegacyBridge: true,
  },
}

export default config
