//! NeoFin — Rust qismi juda yupqa: oynani ochadi, plaginlarni ulaydi.
//! Darsliklarning butun mantig'i va 3D sahnalar frontendda (src/) yashaydi.

#[tauri::command]
fn app_version() -> String {
    env!("CARGO_PKG_VERSION").to_string()
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    #[allow(unused_mut)] // telefonda (Android) qo'shimcha plagin qo'shilmaydi
    let mut builder = tauri::Builder::default().plugin(tauri_plugin_opener::init());

    #[cfg(desktop)]
    {
        builder = builder
            .plugin(tauri_plugin_updater::Builder::new().build())
            .plugin(tauri_plugin_process::init());
    }

    builder
        .invoke_handler(tauri::generate_handler![app_version])
        .run(tauri::generate_context!())
        .expect("NeoFin ishga tushmadi");
}
