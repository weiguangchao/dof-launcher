use std::env;

// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
#[tauri::command]
fn get_exe_dir() -> Result<String, String> {
    // 获取当前可执行文件路径
    let exe_path = env::current_exe().map_err(|e| e.to_string())?;
    // 获取父目录（文件夹）路径
    let parent_dir = exe_path
        .parent()
        .ok_or_else(|| "Failed to get parent directory".to_string())?;
    Ok(parent_dir.to_string_lossy().into_owned())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_http::init())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![get_exe_dir])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
