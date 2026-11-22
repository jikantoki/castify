import { watch } from 'vue'
import { useSettingsStore } from '@/stores/settings'
import {
  getSeoLocale,
  isCrawler,
  normalizeLanguageSetting,
  resolveAppLocale,
} from '@/utils/locale'

/**
 * 表示言語の決定
 * - サーバー（SSR / 静的生成）: URL で決める（/en 配下は英語、それ以外は日本語）→ 検索エンジン・OGP 用
 * - クライアント: 設定画面の言語設定を優先。未設定（auto）ならブラウザ / Android の言語、
 *   日本語以外は英語で表示する
 */
export default defineNuxtPlugin({
  name: 'castify:locale',
  async setup(nuxtApp) {
    const i18n = nuxtApp.$i18n as any

    if (import.meta.server) {
      const locale = getSeoLocale(useRequestURL().pathname)
      if (i18n.locale.value !== locale) {
        await i18n.setLocale(locale)
      }
      return
    }

    // ハイドレーションはサーバーと同じ言語で行う
    const seoLocale = getSeoLocale(window.location.pathname)
    if (i18n.locale.value !== seoLocale) {
      await i18n.setLocale(seoLocale)
    }

    const settings = useSettingsStore()
    // 旧バージョンの値（'日本語'）を auto に移行
    const normalized = normalizeLanguageSetting(settings.display?.language)
    if (settings.display && settings.display.language !== normalized) {
      settings.display.language = normalized
    }

    const apply = async () => {
      // クローラーには URL の言語のまま見せる（自動判定のときのみ）
      if (
        normalizeLanguageSetting(settings.display?.language) === 'auto' &&
        isCrawler()
      ) {
        return
      }
      const locale = await resolveAppLocale(settings.display?.language)
      if (i18n.locale.value !== locale) {
        await i18n.setLocale(locale)
      }
      document.documentElement.lang = locale
    }

    // ハイドレーション完了後に設定の言語へ切り替える（スプラッシュ表示中に完了）
    nuxtApp.hook('app:mounted', () => {
      apply()
    })
    watch(
      () => settings.display?.language,
      () => {
        apply()
      },
    )
  },
})
