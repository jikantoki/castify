import { Capacitor } from '@capacitor/core'
import { Device } from '@capacitor/device'
import { getLinuxOsLocale, isLinuxApp } from '@/utils/linuxApp'

/** アプリが対応している言語 */
export type AppLocale = 'ja' | 'en'
/** 設定画面で選べる言語（auto = 端末・ブラウザの言語に合わせる） */
export type LanguageSetting = 'auto' | AppLocale

export const SUPPORTED_LOCALES: AppLocale[] = ['ja', 'en']

/** 英語版 SEO ページ（/en, /en/...）のパスかどうか */
export function isEnglishSeoPath(path: string): boolean {
  return path === '/en' || path.startsWith('/en/') || path.startsWith('/en?')
}

/** /en プレフィックスを取り除いたパスを返す（/en/about → /about） */
export function stripLocalePrefix(path: string): string {
  if (path === '/en' || path === '/en/') return '/'
  if (path.startsWith('/en/')) return path.slice(3)
  return path
}

/** URL から決まる SEO 用の言語 */
export function getSeoLocale(path: string): AppLocale {
  return isEnglishSeoPath(path) ? 'en' : 'ja'
}

/** 保存されている言語設定を正規化（旧バージョンの「日本語」などは auto 扱い） */
export function normalizeLanguageSetting(value: unknown): LanguageSetting {
  return value === 'ja' || value === 'en' ? value : 'auto'
}

/** 言語コード（ja-JP, en-US など）をアプリの言語に変換。日本語以外はすべて英語 */
export function toAppLocale(code: string | null | undefined): AppLocale {
  return String(code || '').toLowerCase().startsWith('ja') ? 'ja' : 'en'
}

/** 検索エンジンのクローラーかどうか（クローラーには URL の言語のまま見せる） */
export function isCrawler(): boolean {
  if (typeof navigator === 'undefined') return false
  return /bot|crawl|spider|slurp|facebookexternalhit|embedly|preview|lighthouse/i.test(
    navigator.userAgent || '',
  )
}

/** ブラウザ / Android 端末の言語を取得 */
export async function detectDeviceLocale(): Promise<AppLocale> {
  // Linux 版（Tauri）: OS の言語設定（LANG など）に合わせる
  if (isLinuxApp()) {
    const osLocale = await getLinuxOsLocale()
    if (osLocale) return toAppLocale(osLocale)
  }
  if (Capacitor.isNativePlatform()) {
    try {
      const { value } = await Device.getLanguageCode()
      if (value) return toAppLocale(value)
    } catch {
      // ブラウザの言語にフォールバック
    }
  }
  if (typeof navigator !== 'undefined') {
    const lang = navigator.languages?.[0] || navigator.language
    return toAppLocale(lang)
  }
  return 'ja'
}

/** 言語設定から実際に表示する言語を決める */
export async function resolveAppLocale(setting: unknown): Promise<AppLocale> {
  const normalized = normalizeLanguageSetting(setting)
  if (normalized !== 'auto') return normalized
  return detectDeviceLocale()
}
