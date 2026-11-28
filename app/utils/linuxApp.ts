/**
 * Linux デスクトップ版（Tauri）とのブリッジ。
 * 実装: src-tauri/src/main.rs, src-tauri/src/media.rs
 *
 * Web / PWA / Android / iOS では isLinuxApp() が false になり、ここの処理は一切動かない。
 * （Tauri の API は withGlobalTauri で注入される window.__TAURI__ を使うため、npm パッケージも追加していない）
 */

type MediaControlAction = 'play' | 'pause' | 'toggle' | 'next' | 'previous' | 'stop'

interface TauriGlobal {
  core: {
    invoke: <T = unknown>(cmd: string, args?: Record<string, unknown>) => Promise<T>
  }
  event: {
    listen: <T = unknown>(
      event: string,
      handler: (event: { payload: T }) => void
    ) => Promise<() => void>
  }
}

/** OS 側のメディアコントロール（MPRIS）から届くイベント名 */
const MEDIA_CONTROL_EVENT = 'castify://media-control'

let mediaControlsInitialized = false

function getTauri(): TauriGlobal | null {
  if (typeof window === 'undefined') return null
  return ((window as any).__TAURI__ as TauriGlobal | undefined) ?? null
}

/** Linux デスクトップ版（Tauri）で動いているか */
export function isLinuxApp(): boolean {
  return getTauri() !== null
}

async function invoke<T = unknown>(cmd: string, args?: Record<string, unknown>): Promise<T | null> {
  const tauri = getTauri()
  if (!tauri) return null
  try {
    return await tauri.core.invoke<T>(cmd, args)
  } catch (err) {
    console.warn(`[linux-app] ${cmd} failed:`, err)
    return null
  }
}

/** 外部 URL を OS の既定ブラウザで開く */
export async function openExternalUrl(url: string): Promise<void> {
  await invoke('open_external', { url })
}

/** OS の言語（例: "ja_JP.UTF-8"）。取得できなければ null */
export async function getLinuxOsLocale(): Promise<string | null> {
  return (await invoke<string | null>('get_os_locale')) || null
}

/** 再生中の曲情報を OS のメディアコントロールに反映 */
export function setLinuxMediaMetadata(metadata: {
  title: string
  artist: string
  album: string
  artUrl: string
}): void {
  const artUrl = /^https?:\/\//i.test(metadata.artUrl) ? metadata.artUrl : undefined
  invoke('media_set_metadata', { metadata: { ...metadata, artUrl } })
}

/** 再生状態を OS のメディアコントロールに反映 */
export function setLinuxMediaPlaybackState(state: 'playing' | 'paused' | 'none'): void {
  invoke('media_set_playback', { playback: state })
}

/**
 * OS のメディアコントロール（パネルのメディアプレイヤー・メディアキー・Bluetooth ボタン等）の
 * 操作を受け取る。複数回呼ばれても登録は 1 回だけ。
 */
export function initLinuxMediaControls(handlers: Record<MediaControlAction, () => void>): void {
  const tauri = getTauri()
  if (!tauri || mediaControlsInitialized) return
  mediaControlsInitialized = true
  tauri.event
    .listen<string>(MEDIA_CONTROL_EVENT, ({ payload }) => {
      const handler = handlers[payload as MediaControlAction]
      if (handler) handler()
    })
    .catch((err) => {
      mediaControlsInitialized = false
      console.warn('[linux-app] media control listen failed:', err)
    })
}
