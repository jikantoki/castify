<template lang="pug">
v-app
  common-splash-vue(v-show="splashScreen")
  main(style="height: 100vh; height: 100dvh; min-width: 320px;")
    .status-bar-padding(:class="settings.hidden.isAndroid15OrHigher ? 'android-15-or-higher' : ''")
    NuxtPage(:style="settings.hidden.isAndroid15OrHigher ? 'height: calc(100vh - 40px - 16px); height: calc(100dvh - 40px - 16px);' : ''")
    MiniPlayer(v-if="!['/player', '/tutorial'].includes(basePath) && !player.isFullPlayerOpen")
    BottomNav(v-if="!['/player', '/tutorial'].includes(basePath)")
    FullPlayer
    .nav-bar-padding(:class="settings.hidden.isAndroid15OrHigher ? 'android-15-or-higher' : ''")
</template>

<script lang="ts">
import { Capacitor } from '@capacitor/core'
import { StatusBar, Style } from '@capacitor/status-bar'
import commonSplashVue from '@/components/common/commonSplash.vue'
import BottomNav from '@/components/common/BottomNav.vue'
import MiniPlayer from '@/components/player/MiniPlayer.vue'
import FullPlayer from '@/components/player/FullPlayer.vue'
import mixins from '@/mixins/mixins'
import { useMyProfileStore } from '@/stores/myProfile'
import { useSettingsStore } from '@/stores/settings'
import { usePlayerStore } from '@/stores/player'
import { useMetaStore } from '@/stores/meta'
import {
  applyKeepScreenOn,
  initKeepScreenOnWatcher,
} from '@/utils/keepScreenOn'
import { getSeoLocale, stripLocalePrefix } from '@/utils/locale'

export default {
  name: 'App',
  components: {
    commonSplashVue,
    BottomNav,
    MiniPlayer,
    FullPlayer,
  },
  mixins: [mixins],
  setup() {
    const { t, locale } = useI18n()
    const route = useRoute()
    const config = useRuntimeConfig()

    // <html lang> は表示中の言語に合わせる
    useHead({
      htmlAttrs: {
        lang: () => locale.value,
      },
    })

    // 検索エンジン・OGP 用（サーバー側で URL に応じて 日本語 / 英語 を出し分け）
    const seoLocale = getSeoLocale(route.path)
    const siteUrl = String(config.public.siteUrl || '').replace(/\/+$/, '')
    const basePath = stripLocalePrefix(route.path)
    const jaUrl = `${siteUrl}${basePath}`
    const enUrl = `${siteUrl}/en${basePath === '/' ? '' : basePath}`
    useServerSeoMeta({
      title: t('meta.siteTitle'),
      ogTitle: t('meta.siteTitle'),
      description: t('meta.description'),
      ogDescription: t('meta.description'),
      ogLocale: seoLocale === 'en' ? 'en_US' : 'ja_JP',
      ogLocaleAlternate: seoLocale === 'en' ? 'ja_JP' : 'en_US',
      ogUrl: seoLocale === 'en' ? enUrl : jaUrl,
      ogSiteName: 'Castify',
      appleMobileWebAppTitle: 'Castify',
    })
    if (siteUrl) {
      useServerHead({
        link: [
          { rel: 'canonical', href: seoLocale === 'en' ? enUrl : jaUrl },
          { rel: 'alternate', hreflang: 'ja', href: jaUrl },
          { rel: 'alternate', hreflang: 'en', href: enUrl },
          { rel: 'alternate', hreflang: 'x-default', href: jaUrl },
        ],
      })
    }
  },
  data() {
    return {
      splashScreen: true,
      myProfile: useMyProfileStore(),
      settings: useSettingsStore(),
      player: usePlayerStore(),
    }
  },
  computed: {
    hasBottomNav(): boolean {
      return true
    },
    /** 英語版 SEO ページ（/en/...）でも同じ判定ができるよう /en を取り除いたパス */
    basePath(): string {
      return stripLocalePrefix(this.$route.path)
    },
  },
  methods: {
    applyTheme(theme: 'system' | 'light' | 'dark') {
      const isDark =
        theme === 'dark' ||
        (theme === 'system' &&
          window.matchMedia('(prefers-color-scheme: dark)').matches)
      const targetTheme = isDark ? 'dark' : 'light'

      this.$vuetify.theme.change(targetTheme)

      if (Capacitor.getPlatform() !== 'web') {
        StatusBar.setStyle({ style: isDark ? Style.Dark : Style.Light })
      }
    },
  },
  watch: {
    'settings.display.theme'(newTheme: 'system' | 'light' | 'dark') {
      this.applyTheme(newTheme)
    },
    'settings.display.keepScreenOn'(enabled: boolean) {
      applyKeepScreenOn(enabled)
    },
    /** 言語が切り替わったらページタイトルも翻訳し直す */
    '$i18n.locale'() {
      const title = useMetaStore().title
      if (title) this.setTitle(title)
    },
  },
  async mounted() {
    // 開発者オプション
    if (this.settings.developerOptions.statusBarNotch !== 'default') {
      this.settings.hidden.isAndroid15OrHigher =
        this.settings.developerOptions.statusBarNotch == 'true'
    }

    /** ログイン情報 */
    if (this.myProfile.$state.guest == false) {
      setTimeout(async () => {
        const token = this.myProfile.userToken
        const profile = await this.getProfile(this.myProfile.userId ?? '')
        if (profile) {
          profile.userToken = token
          profile.guest = false
          this.myProfile = {
            ...this.myProfile,
            ...profile,
          }
        }
      }, 100)
    } else {
      this.myProfile.$reset()
    }

    // テーマの初期化と適用
    this.applyTheme(this.settings.display.theme)
    this.player.initAudio()

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    mediaQuery.addEventListener('change', () => {
      if (this.settings.display.theme === 'system') {
        this.applyTheme('system')
      }
    })

    // 画面常時点灯（スリープ防止）の適用とウォッチャー初期化
    applyKeepScreenOn(this.settings.display.keepScreenOn !== false)
    initKeepScreenOnWatcher(() => this.settings.display.keepScreenOn !== false)

    // 初回起動時のチュートリアル自動案内
    if (!this.settings.hasSeenTutorial && this.basePath === '/') {
      this.$router.replace('/tutorial')
    }

    /**
     * mountedの最後に記述
     */
    window.setTimeout(() => {
      this.splashScreen = false
    }, 300)
  },
}
</script>

<style lang="scss">
@use 'sass:map';
// フォントをZen Maru Gothicに統一
* {
  font-family: 'Zen Maru Gothic', sans-serif !important;
}

.status-bar-padding.android-15-or-higher {
  height: 40px;
  width: 100vw;
  background-color: rgb(var(--v-theme-surface));
}
.nav-bar-padding.android-15-or-higher {
  height: 16px;
  width: 100vw;
}

html,
body,
#__nuxt,
.v-application {
  min-height: 100vh;
  min-height: 100dvh;
}

// body {
//   user-select: none;
// }

hr {
  border-color: rgba(var(--v-theme-on-surface), 0.3);
  margin: 0.5em 1em;
}

main {
  height: 100vh;
  height: 100dvh;
  overflow: hidden;
}

//テーマカラーの変更
//青紫がテーマカラー！
.v-theme--dark {
  --v-theme-primary: 84, 217, 250 !important;
}
.v-theme--light {
  --v-theme-primary: 84, 217, 250 !important;
}
:root {
  --v-theme-primary: 84, 217, 250 !important;
}

:root {
  font-size: 16px;
  --color-allow: #cceeff;
  --color-error: #ffcccc;
  --color-error: #cc2222;
  --color-success: #338833;
  /** アプリの色 */
  --accent-color: rgb(var(--v-theme-primary));
  /** アプリの色に合わせた文字色 */
  --accent-text-color: #ffffff;
  /** デフォルトのボーダー角の大きさ */
  --border-radius: 16px;

  user-select: none;
}

button {
  text-transform: none !important;
  padding: 1em;
}

/** URLや日報をコピー用 */
pre {
  background: #cccccc;
  color: #000000;
  user-select: all;
  overflow-x: auto;
}

img {
  object-fit: cover;
  object-position: center;
}

// 表示バグ対策
.v-dialog > .v-overlay__content,
.v-dialog > .v-overlay__content > form {
  align-items: center;
}

/* --- 旧default.vueから復元した共通レイアウトスタイル --- */
$breakpoints: (
  'smartPhone': 'screen and (max-width:900px)',
  'tablet': 'screen and (max-width:1400px)',
  'pwa': '(display-mode: standalone)',
) !default;

@mixin mq($breakpoint) {
  @media #{map.get($breakpoints, $breakpoint)} {
    @content;
  }
}

.center {
  width: 60%;
  margin: auto;
  @include mq('tablet') {
    width: 80%;
  }
  @include mq('smartPhone') {
    width: 100%;
  }
}

.wrap {
  display: flex;
  justify-content: center;
  padding: 8px 0px;
  flex-direction: column;
  align-items: center;
}

.content {
  width: 95%;
  display: flex;
  flex-direction: column;
  padding: 8px 16px;
  border-radius: var(--border-radius);
  overflow: hidden;
}

.wrap100vh {
  min-height: 100vh !important;
  min-height: 100dvh !important;
}

.top-android-15-or-higher {
  height: calc(100vh - 40px - 16px) !important;
  height: calc(100dvh - 40px - 16px) !important;
}

.big-img {
  max-height: 300px;
  object-fit: cover;
  width: 100%;
}

.img-wrap {
  position: relative;
  background-color: #000000;
  p {
    position: absolute;
    top: 50%;
    left: 50%;
    -ms-transform: translate(-50%, -50%);
    -webkit-transform: translate(-50%, -50%);
    transform: translate(-50%, -50%);
    margin: 0;
    padding: 0;
    color: white;
    white-space: nowrap;
  }
  img {
    opacity: 0.7;
  }
}

.relative {
  position: relative;
}

.absolute {
  position: absolute;
}

.allow-select {
  user-select: auto;
}

.allow-select-all {
  user-select: all;
}

.underline {
  text-decoration: underline;
}

.ontext {
  height: 1em;
  vertical-align: middle;
  object-fit: cover;
}

/** 見出し・テキストスタイル */
.text-h0 {
  font-size: 4em !important;
}
.text-h1 {
  font-size: 3em !important;
}
.text-h2 {
  font-size: 2.8em !important;
}
.text-h3 {
  font-size: 2.4em !important;
}
.text-h4 {
  font-size: 2.2em !important;
}
.text-h5 {
  font-size: 2em !important;
}
.text-h6,
.text {
  font-size: 1.5em !important;
}
.text-h7,
.text-small {
  font-size: 1em !important;
}

.text-h0,
.text-h1,
.text-h2,
.text-h3 {
  white-space: nowrap;
  overflow: hidden;
}

.text-h0,
.text-h1,
.text-h2,
.text-h3,
.text-h4,
.text-h5,
.text-h6 {
  margin-top: 0.2em;
  margin-bottom: 0.2em;
}

/** レスポンシブ表示切り替え */
.is-mobile {
  display: none;
  @include mq('smartPhone') {
    display: initial;
  }
}

.is-not-mobile {
  display: initial;
  @include mq('smartPhone') {
    display: none;
  }
}

.is-pwa {
  display: none;
  @include mq('pwa') {
    display: initial;
  }
}

.is-not-pwa {
  display: initial;
  @include mq('pwa') {
    display: none;
  }
}

.v-card-text {
  padding: 1em;
}

.v-chip {
  padding: 0.5em 0.7em;
  margin: 0 0.2em;
}

html {
  overflow: auto;
}

.wrapper {
  .toast {
    z-index: 99999;
  }
}
pwa-toast {
  z-index: 99999;
}
</style>
