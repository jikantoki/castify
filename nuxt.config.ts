// https://nuxt.com/docs/api/configuration/nuxt-config
import { defineNuxtConfig } from 'nuxt/config'

export default defineNuxtConfig({
  // Nuxt 4 モードの有効化（app/ ディレクトリ構造などの新仕様を適用）
  future: {
    compatibilityVersion: 4,
  },

  modules: [
    '@nuxt/content',
    '@nuxt/eslint',
    '@nuxtjs/i18n',
    '@pinia/nuxt',
    '@pinia-plugin-persistedstate/nuxt',
    'vuetify-nuxt-module',
  ],

  // Pinia 永続化ストレージを Cookie から localStorage に変更（容量制限4KBの回避とネイティブ/Web対応）
  piniaPersistedstate: {
    storage: 'localStorage',
  },

  devtools: { enabled: true },

  // 最新の日付に更新
  compatibilityDate: '2026-11-03',

  // 多言語化 (日本語 / 英語)
  // アプリ内の表示言語は URL ではなく設定（settings.display.language）で切り替えるため no_prefix。
  // 検索エンジン・OGP 用に /en 配下へ英語版の SEO ページを別途生成する（下記 hooks / prerender 参照）
  i18n: {
    defaultLocale: 'ja',
    strategy: 'no_prefix',
    detectBrowserLanguage: false,
    langDir: 'locales',
    locales: [
      { code: 'ja', language: 'ja-JP', name: '日本語', file: 'ja.json' },
      { code: 'en', language: 'en-US', name: 'English', file: 'en.json' },
    ],
  },

  hooks: {
    /**
     * 英語版 SEO ページ用に、全ページを /en プレフィックス付きでも登録する
     * （例: /about → /en/about）。表示言語は app/plugins/i18n-locale.ts で決定
     */
    'pages:extend'(pages) {
      const toEnglish = (page: any, isChild = false): any => ({
        ...page,
        path: isChild ? page.path : page.path === '/' ? '/en' : `/en${page.path}`,
        name: page.name ? `${page.name}__seo_en` : undefined,
        children: page.children?.map((child: any) => toEnglish(child, true)),
      })
      const englishPages = pages
        .filter((page) => page.path !== '/en' && !page.path.startsWith('/en/'))
        .map((page) => toEnglish(page))
      pages.push(...englishPages)
    },
  },

  // Vuetify の設定
  vuetify: {
    moduleOptions: {
      // useLayout 等の衝突を防ぐためコンポーザブルにプレフィックス (vUseLayout) を付与
      prefixComposables: true,
      ssrClientHints: {
        reloadOnFirstRequest: false,
        prefersColorScheme: true,
        prefersColorSchemeOptions: {
          useBrowserThemeOnly: false,
        },
      },
    },
    vuetifyOptions: {
      theme: {
        defaultTheme: 'light',
        themes: {
          light: {
            dark: false,
          },
          dark: {
            dark: true,
          },
        },
      },
    },
  },

  runtimeConfig: {
    // サーバーサイド専用
    webpushPrivatekey: process.env.NUXT_WEBPUSH_PRIVATEKEY || '',
    public: {
      // クライアント参照可能
      webpushPublickey: process.env.NUXT_WEBPUSH_PUBLICKEY || '',
      apiId: process.env.NUXT_API_ID || 'default',
      apiToken: process.env.NUXT_API_TOKEN || '',
      apiAccesskey: process.env.NUXT_API_ACCESSKEY || '',
      apiHost: process.env.NUXT_API_HOST || '',
      // hreflang / canonical / sitemap 用のサイト URL
      siteUrl: process.env.NUXT_PUBLIC_SITE_URL || 'https://castify.enoki.xyz',
    },
  },

  ssr: true,

  app: {
    head: {
      title: 'Castify - つなぐ、ひろがる、あなただけの電波。',
      htmlAttrs: {
        lang: 'ja',
        prefix: 'og: http://ogp.me/ns#',
      },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          property: 'og:title',
          content: 'Castify - つなぐ、ひろがる、あなただけの電波。',
        },
        {
          name: 'description',
          content:
            'つなぐ、ひろがる、あなただけの電波。AzuraCastインターネットラジオをSpotifyライクなUIで快適に楽しむクロスプラットフォームプレイヤー。',
        },
        {
          property: 'og:description',
          content:
            'つなぐ、ひろがる、あなただけの電波。AzuraCastインターネットラジオをSpotifyライクなUIで快適に楽しむクロスプラットフォームプレイヤー。',
        },
        {
          property: 'og:image',
          content: '/thumbnail.jpg',
        },
        { name: 'format-detection', content: 'telephone=no' },
        { name: 'mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'black' },
        { name: 'apple-mobile-web-app-title', content: 'Castify' },
        { name: 'theme-color', content: '#121212' },
        { name: 'twitter:card', content: 'summary' },
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        { rel: 'manifest', href: '/manifest.json' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'stylesheet', href: '/style.css' },
        {
          rel: 'preconnect',
          href: 'https://fonts.gstatic.com',
          crossorigin: 'anonymous',
        },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Zen+Maru+Gothic:wght@400;500;700;900&display=swap',
        },
        {
          rel: 'alternate',
          type: 'application/rss+xml',
          title: 'Castify RSS Feed',
          href: '/rssfeed.xml',
        },
      ],
    },
  },

  nitro: {
    prerender: {
      routes: [
        '/sitemap.xml',
        '/rssfeed.xml',
        '/feed.xml',
        // 日本語版と英語版 (/en) の SEO ページ
        ...['', '/about', '/explore', '/settings', '/settings/display', '/qrcode', '/privacy', '/terms', '/tutorial'].flatMap(
          (path) => [path || '/', `/en${path}`],
        ),
      ],
    },
  },

  vite: {
    define: {
      'process.env.DEBUG': false,
    },
  },
})
