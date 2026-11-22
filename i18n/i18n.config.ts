/**
 * vue-i18n の設定
 * 翻訳ファイルは i18n/locales/ja.json, i18n/locales/en.json
 */
export default defineI18nConfig(() => ({
  legacy: false,
  // 英語に訳が無いキーは日本語、日本語に無いキーは英語で表示
  fallbackLocale: {
    en: ['ja'],
    ja: ['en'],
    default: ['en'],
  },
}))
