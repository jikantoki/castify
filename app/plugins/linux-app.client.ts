import { defineNuxtPlugin } from '#app'
import { isPwaInstalled } from './pwa-prompt.client'
import { isLinuxApp, openExternalUrl } from '@/utils/linuxApp'

/**
 * Linux デスクトップ版（Tauri）専用の調整。Web / Android では何もしない。
 * - 外部リンク（window.open / target="_blank" のリンク）を OS の既定ブラウザで開く
 * - PWA インストール・ストアへの誘導はアプリ版では不要なので出さない
 */
export default defineNuxtPlugin(() => {
  if (!isLinuxApp()) return

  // アプリとしてインストール済みの扱いにする（PWA インストールボタン・アプリ紹介バナーを非表示）
  isPwaInstalled.value = true

  const isExternal = (url: string): boolean => {
    try {
      const target = new URL(url, window.location.href)
      if (!['http:', 'https:', 'mailto:'].includes(target.protocol)) return false
      return target.origin !== window.location.origin
    } catch {
      return false
    }
  }

  const originalOpen = window.open.bind(window)
  window.open = ((url?: string | URL, target?: string, features?: string) => {
    const href = url ? String(url) : ''
    if (href && isExternal(href)) {
      openExternalUrl(new URL(href, window.location.href).href)
      return null
    }
    return originalOpen(url, target, features)
  }) as typeof window.open

  document.addEventListener(
    'click',
    (event) => {
      if (event.defaultPrevented || event.button !== 0) return
      const anchor = (event.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
      if (!anchor || !isExternal(anchor.href)) return
      event.preventDefault()
      openExternalUrl(anchor.href)
    },
    true
  )
})
