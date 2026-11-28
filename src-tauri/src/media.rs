//! MPRIS（Linux のメディアコントロール）
//!
//! KDE Plasma / GNOME のメディアコントローラー、キーボードのメディアキー、
//! Bluetooth ヘッドセットのボタン、playerctl などから Castify を操作できるようにする。
//! D-Bus 名: org.mpris.MediaPlayer2.castify
//!
//! - 画面側（app/utils/linuxApp.ts）→ 曲情報・再生状態を media_set_metadata / media_set_playback で受け取る
//! - OS 側の操作 → "castify://media-control" イベント（play / pause / toggle / next / previous / stop）で画面側へ通知

use std::path::Path;
use std::sync::Mutex;

use serde::Deserialize;
use souvlaki::{MediaControlEvent, MediaControls, MediaMetadata, MediaPlayback, PlatformConfig};
use tauri::{AppHandle, Emitter, Manager, State};

pub const MEDIA_CONTROL_EVENT: &str = "castify://media-control";

/// アートワークが無いときに表示するアプリアイコン（deb でインストールされる場所）
const FALLBACK_ICONS: [&str; 4] = [
    "/usr/share/icons/hicolor/512x512/apps/castify.png",
    "/usr/share/icons/hicolor/256x256@2/apps/castify.png",
    "/usr/share/icons/hicolor/128x128/apps/castify.png",
    "/usr/share/icons/hicolor/32x32/apps/castify.png",
];

pub struct MediaState(Mutex<Option<MediaControls>>);

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MetadataPayload {
    title: Option<String>,
    artist: Option<String>,
    album: Option<String>,
    art_url: Option<String>,
}

/// MPRIS サービスを登録する（失敗してもアプリ自体は動かす）
pub fn init(app: &AppHandle) {
    let config = PlatformConfig {
        dbus_name: "castify",
        display_name: "Castify",
        hwnd: None,
    };

    let controls = match MediaControls::new(config) {
        Ok(mut controls) => {
            let handle = app.clone();
            match controls.attach(move |event| handle_event(&handle, event)) {
                Ok(()) => Some(controls),
                Err(err) => {
                    eprintln!("[castify] MPRIS の登録に失敗しました: {err:?}");
                    None
                }
            }
        }
        Err(err) => {
            eprintln!("[castify] MPRIS を初期化できませんでした: {err:?}");
            None
        }
    };

    app.manage(MediaState(Mutex::new(controls)));
}

fn handle_event(app: &AppHandle, event: MediaControlEvent) {
    let action = match event {
        MediaControlEvent::Play => "play",
        MediaControlEvent::Pause => "pause",
        MediaControlEvent::Toggle => "toggle",
        MediaControlEvent::Next => "next",
        MediaControlEvent::Previous => "previous",
        MediaControlEvent::Stop => "stop",
        MediaControlEvent::Raise => {
            crate::show_main_window(app);
            return;
        }
        MediaControlEvent::Quit => {
            app.exit(0);
            return;
        }
        // ライブ配信のためシーク・音量などは非対応
        _ => return,
    };
    let _ = app.emit(MEDIA_CONTROL_EVENT, action);
}

fn fallback_icon_url() -> Option<String> {
    FALLBACK_ICONS
        .iter()
        .find(|path| Path::new(path).exists())
        .map(|path| format!("file://{path}"))
}

/// 他のアプリから読める URL だけを使う（tauri:// などの内部 URL はアイコンに置き換え）
fn usable_art_url(url: Option<String>) -> Option<String> {
    match url {
        Some(url)
            if (url.starts_with("https://") || url.starts_with("http://"))
                && !url.ends_with("/thumbnail.jpg") =>
        {
            Some(url)
        }
        _ => fallback_icon_url(),
    }
}

fn non_empty(value: &Option<String>) -> Option<&str> {
    value.as_deref().map(str::trim).filter(|v| !v.is_empty())
}

#[tauri::command]
pub fn media_set_metadata(state: State<'_, MediaState>, metadata: MetadataPayload) -> Result<(), String> {
    let mut guard = state.0.lock().map_err(|e| e.to_string())?;
    let Some(controls) = guard.as_mut() else {
        return Ok(());
    };
    let art_url = usable_art_url(metadata.art_url.clone());
    controls
        .set_metadata(MediaMetadata {
            title: non_empty(&metadata.title),
            artist: non_empty(&metadata.artist),
            album: non_empty(&metadata.album),
            cover_url: art_url.as_deref(),
            duration: None,
        })
        .map_err(|e| format!("{e:?}"))
}

#[tauri::command]
pub fn media_set_playback(state: State<'_, MediaState>, playback: String) -> Result<(), String> {
    let mut guard = state.0.lock().map_err(|e| e.to_string())?;
    let Some(controls) = guard.as_mut() else {
        return Ok(());
    };
    let playback = match playback.as_str() {
        "playing" => MediaPlayback::Playing { progress: None },
        "paused" => MediaPlayback::Paused { progress: None },
        _ => MediaPlayback::Stopped,
    };
    controls.set_playback(playback).map_err(|e| format!("{e:?}"))
}
