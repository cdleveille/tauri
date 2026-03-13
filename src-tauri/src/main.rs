// Prevents an extra console window on Windows in release mode. DO NOT REMOVE.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    // Disable WebKit's DMABUF renderer.
    //
    // The DMABUF path causes a blank white window on this GPU/driver
    // combination. The fallback compositor works correctly, at the cost of
    // capping requestAnimationFrame at ~60 Hz instead of the native display
    // refresh rate.
    #[cfg(target_os = "linux")]
    std::env::set_var("WEBKIT_DISABLE_DMABUF_RENDERER", "1");

    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
