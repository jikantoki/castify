/**
 * ストアやユーティリティなど、コンポーネント外で翻訳するためのヘルパー
 * （$t が使えない場所用。Nuxt のコンテキスト外では翻訳キーをそのまま返す）
 */
export function tr(key: string, params?: Record<string, unknown>): string {
  try {
    const i18n = useNuxtApp().$i18n as any
    return params ? i18n.t(key, params) : i18n.t(key)
  } catch {
    return key
  }
}
