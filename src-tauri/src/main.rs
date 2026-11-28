//! Castify Linux 版（Tauri）
//!
//! 画面・再生処理は Web 版と同じ Nuxt アプリ（.output/public）をそのまま表示する。
//! ここでは Linux 固有の機能だけを提供する:
//! - MPRIS によるメディアコントロール（media.rs）
//! - OS の言語の取得
//! - 外部リンクを既定のブラウザで開く
//! - 二重起動の防止（2 回目の起動は既存ウィンドウを前面に出す）

mod media;

use tauri::Manager;

/// OS の表示言語（例: "ja_JP.UTF-8"）を返す。取得できない場合は None
#[tauri::command]
fn get_os_locale() -> Option<String> {
    for key in ["LANGUAGE", "LC_ALL", "LC_MESSAGES", "LANG"] {
        if let Ok(value) = std::env::var(key) {
            // LANGUAGE は "ja:en_US" のような優先順リスト
            let first = value.split(':').next().unwrap_or("").trim();
            if first.is_empty() || first == "C" || first == "POSIX" || first.starts_with("C.") {
                continue;
            }
            return Some(first.to_string());
        }
    }
    None
}

/// 外部 URL を OS の既定アプリ（ブラウザ・メーラー）で開く
#[tauri::command]
fn open_external(url: String) -> Result<(), String> {
    let lower = url.to_ascii_lowercase();
    if !(lower.starts_with("https://") || lower.starts_with("http://") || lower.starts_with("mailto:")) {
        return Err("unsupported url".into());
    }
    let mut child = std::process::Command::new("xdg-open")
        .arg(&url)
        .spawn()
        .map_err(|e| e.to_string())?;
    // ゾンビプロセスを残さないよう終了を待つ
    std::thread::spawn(move || {
        let _ = child.wait();
    });
    Ok(())
}

/// メインウィンドウを前面に出す
pub fn show_main_window(app: &tauri::AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.unminimize();
        let _ = window.show();
        let _ = window.set_focus();
    }
}

fn main() {
    // 一部の GPU / Wayland 環境で画面が真っ白になる WebKitGTK の既知の問題を回避
    if std::env::var_os("WEBKIT_DISABLE_DMABUF_RENDERER").is_none() {
        std::env::set_var("WEBKIT_DISABLE_DMABUF_RENDERER", "1");
    }

    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            show_main_window(app);
        }))
        .setup(|app| {
            // ウィンドウのアプリ ID（Wayland の app_id / X11 の WM_CLASS）を .desktop ファイル名
            // （Castify.desktop）と揃え、タイトルバーやタスクバーに Castify のアイコンが出るようにする。
            // GTK の初期化で実行ファイル名（castify）に設定されるため、その後・ウィンドウ作成前に上書きする
            #[cfg(target_os = "linux")]
            glib::set_prgname(Some("Castify"));

            // メインウィンドウ（tauri.conf.json の "create": false の設定）をここで作成
            if let Some(config) = app.config().app.windows.iter().find(|w| w.label == "main") {
                tauri::WebviewWindowBuilder::from_config(app.handle(), config)?.build()?;
            }

            media::init(app.handle());
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            get_os_locale,
            open_external,
            media::media_set_metadata,
            media::media_set_playback,
        ])
        .run(tauri::generate_context!())
        .expect("Castify の起動に失敗しました");
}
