//! Hülle der Desktop-App. Oberfläche und Logik laufen im WebView (Svelte,
//! siehe ../src). Hier steht nur, was das Betriebssystem betrifft:
//! Dateien öffnen, eine einzige laufende Instanz, das globale Tastenkürzel,
//! das Schnellfenster und das Symbol in der Menüleiste bzw. im Infobereich.

use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Mutex;

use tauri::menu::{Menu, MenuItem, PredefinedMenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{AppHandle, Emitter, Manager, RunEvent, WebviewUrl, WebviewWindowBuilder, WindowEvent};
use tauri_plugin_global_shortcut::{GlobalShortcutExt, Shortcut, ShortcutState};

const ENDUNG: &str = "werkflow-prompt";
const KUERZEL_VORGABE: &str = "CommandOrControl+Alt+P";
/// Größer ist keine Prompt-Datei, sondern ein Versehen.
const MAX_BYTES: u64 = 5 * 1024 * 1024;

/// Dateien, die geöffnet wurden, bevor die Oberfläche bereit war.
#[derive(Default)]
struct Offen {
    bereit: AtomicBool,
    warten: Mutex<Vec<String>>,
}

fn ist_prompt_datei(p: &Path) -> bool {
    p.extension().is_some_and(|e| e.eq_ignore_ascii_case(ENDUNG))
}

fn lesen(p: &Path) -> Option<String> {
    let meta = std::fs::metadata(p).ok()?;
    if !meta.is_file() || meta.len() > MAX_BYTES {
        return None;
    }
    std::fs::read_to_string(p).ok()
}

/// Inhalt an die Oberfläche geben, oder merken, bis sie bereit ist.
fn datei_geoeffnet(app: &AppHandle, pfad: &Path) {
    if !ist_prompt_datei(pfad) {
        return;
    }
    let Some(inhalt) = lesen(pfad) else { return };
    let offen = app.state::<Offen>();
    if offen.bereit.load(Ordering::SeqCst) {
        let _ = app.emit_to("main", "datei-geoeffnet", inhalt);
        hauptfenster_zeigen(app);
    } else {
        offen.warten.lock().unwrap().push(inhalt);
    }
}

fn dateien_aus_argumenten(app: &AppHandle, args: &[String]) {
    for a in args.iter().skip(1) {
        datei_geoeffnet(app, &PathBuf::from(a));
    }
}

fn hauptfenster_zeigen(app: &AppHandle) {
    if let Some(w) = app.get_webview_window("main") {
        let _ = w.unminimize();
        let _ = w.show();
        let _ = w.set_focus();
    }
}

fn schnellfenster_umschalten(app: &AppHandle) {
    let Some(w) = app.get_webview_window("schnell") else { return };
    if w.is_visible().unwrap_or(false) {
        let _ = w.hide();
    } else {
        auf_aktuellem_bildschirm(app, &w);
        let _ = w.show();
        let _ = w.set_focus();
        let _ = w.emit("schnell-zeigen", ());
    }
}

/// Mittig, etwas über der Mitte, auf dem Bildschirm mit dem Mauszeiger, wie Spotlight.
fn auf_aktuellem_bildschirm(app: &AppHandle, w: &tauri::WebviewWindow) {
    let monitor = app
        .cursor_position()
        .ok()
        .and_then(|p| app.monitor_from_point(p.x, p.y).ok().flatten())
        .or_else(|| w.current_monitor().ok().flatten());
    let (Some(m), Ok(groesse)) = (monitor, w.outer_size()) else {
        let _ = w.center();
        return;
    };
    let (pos, flaeche) = (m.position(), m.size());
    let x = pos.x + (flaeche.width as i32 - groesse.width as i32) / 2;
    let y = pos.y + (flaeche.height as i32 - groesse.height as i32) / 3;
    let _ = w.set_position(tauri::PhysicalPosition::new(x, y));
}

/// Die Oberfläche holt beim Start ab, was schon geöffnet wurde.
#[tauri::command]
fn offene_dateien(offen: tauri::State<'_, Offen>) -> Vec<String> {
    offen.bereit.store(true, Ordering::SeqCst);
    std::mem::take(&mut *offen.warten.lock().unwrap())
}

/// Aus dem Schnellfenster: Hauptfenster zeigen und dort etwas öffnen.
#[tauri::command]
fn im_hauptfenster_oeffnen(app: AppHandle, schluessel: String) {
    if let Some(s) = app.get_webview_window("schnell") {
        let _ = s.hide();
    }
    hauptfenster_zeigen(&app);
    let _ = app.emit_to("main", "oeffnen", schluessel);
}

#[tauri::command]
fn schnellfenster_schliessen(app: AppHandle) {
    if let Some(s) = app.get_webview_window("schnell") {
        let _ = s.hide();
    }
}

/// Globales Tastenkürzel setzen. Gibt einen Fehlertext zurück, wenn das
/// Kürzel ungültig ist oder ein anderes Programm es schon belegt.
#[tauri::command]
fn kuerzel_setzen(app: AppHandle, kuerzel: String) -> Result<(), String> {
    let neu: Shortcut = kuerzel.parse().map_err(|_| format!("„{kuerzel}“ ist kein gültiges Tastenkürzel."))?;
    let gs = app.global_shortcut();
    gs.unregister_all().map_err(|e| e.to_string())?;
    gs.register(neu).map_err(|_| format!("„{kuerzel}“ ist schon von einem anderen Programm belegt."))
}

fn tray_einrichten(app: &AppHandle) -> tauri::Result<()> {
    let oeffnen = MenuItem::with_id(app, "oeffnen", "Prompt-Generator öffnen", true, None::<&str>)?;
    let schnell = MenuItem::with_id(app, "schnell", "Schnellsuche", true, Some(KUERZEL_VORGABE))?;
    let trenner = PredefinedMenuItem::separator(app)?;
    let beenden = MenuItem::with_id(app, "beenden", "Beenden", true, None::<&str>)?;
    let menu = Menu::with_items(app, &[&oeffnen, &schnell, &trenner, &beenden])?;
    let mut tray = TrayIconBuilder::with_id("tray")
        .tooltip("Prompt-Generator")
        .menu(&menu)
        .show_menu_on_left_click(cfg!(target_os = "macos"))
        .on_menu_event(|app, e| match e.id.as_ref() {
            "oeffnen" => hauptfenster_zeigen(app),
            "schnell" => schnellfenster_umschalten(app),
            "beenden" => app.exit(0),
            _ => {}
        })
        .on_tray_icon_event(|tray, e| {
            // Windows und Linux: Linksklick öffnet das Fenster, rechts kommt das Menü.
            if let TrayIconEvent::Click { button: MouseButton::Left, button_state: MouseButtonState::Up, .. } = e {
                if !cfg!(target_os = "macos") {
                    hauptfenster_zeigen(tray.app_handle());
                }
            }
        });
    if cfg!(target_os = "macos") {
        // Einfarbige Vorlage: macOS färbt sie wie die übrigen Symbole der Menüleiste, hell wie dunkel.
        tray = tray.icon_templated(tauri::image::Image::from_bytes(include_bytes!("../icons/tray.png"))?);
    } else if let Some(icon) = app.default_window_icon() {
        tray = tray.icon(icon.clone());
    }
    tray.build(app)?;
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let app = tauri::Builder::default()
        // Zweiter Start (z. B. Doppelklick auf eine Datei): Datei an die laufende App geben.
        .plugin(tauri_plugin_single_instance::init(|app, args, _cwd| {
            dateien_aus_argumenten(app, &args);
            hauptfenster_zeigen(app);
        }))
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_handler(|app, _kuerzel, e| {
                    if e.state() == ShortcutState::Pressed {
                        schnellfenster_umschalten(app);
                    }
                })
                .build(),
        )
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_store::Builder::new().build())
        .plugin(tauri_plugin_clipboard_manager::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .manage(Offen::default())
        .invoke_handler(tauri::generate_handler![
            offene_dateien,
            im_hauptfenster_oeffnen,
            schnellfenster_schliessen,
            kuerzel_setzen
        ])
        .setup(|app| {
            let h = app.handle();
            WebviewWindowBuilder::new(h, "schnell", WebviewUrl::App("index.html?schnell".into()))
                .title("Schnellsuche")
                .inner_size(760.0, 560.0)
                .decorations(false)
                .resizable(false)
                .always_on_top(true)
                .skip_taskbar(true)
                .visible(false)
                .center()
                .build()?;
            tray_einrichten(h)?;
            // Die Oberfläche setzt beim Start das Kürzel aus den Einstellungen; bis dahin gilt die Vorgabe.
            let _ = h.global_shortcut().register(KUERZEL_VORGABE);
            dateien_aus_argumenten(h, &std::env::args().collect::<Vec<_>>());
            Ok(())
        })
        .on_window_event(|w, e| {
            // Schließen versteckt nur; beendet wird über das Menü oder ⌘Q.
            if let WindowEvent::CloseRequested { api, .. } = e {
                if w.label() == "main" {
                    api.prevent_close();
                    let _ = w.hide();
                }
            }
        })
        .build(tauri::generate_context!())
        .expect("Prompt-Generator konnte nicht starten");

    app.run(|app, e| match e {
        // macOS: Datei per Doppelklick oder aufs Dock-Symbol gezogen.
        #[cfg(target_os = "macos")]
        RunEvent::Opened { urls } => {
            for u in urls {
                if let Ok(p) = u.to_file_path() {
                    datei_geoeffnet(app, &p);
                }
            }
        }
        // macOS: Klick aufs Dock-Symbol, während das Fenster versteckt ist.
        #[cfg(target_os = "macos")]
        RunEvent::Reopen { .. } => hauptfenster_zeigen(app),
        _ => {}
    });
}
