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

#[tauri::command]
fn run_dof_client(exe_name: String, arg: String) -> Result<(), String> {
    // 获取当前exe所在目录
    let exe_path = env::current_exe().map_err(|e| e.to_string())?;
    let parent_dir = exe_path
        .parent()
        .ok_or_else(|| "Failed to get parent directory".to_string())?;

    // 构建目标exe的完整路径
    let target_exe = parent_dir.join(exe_name);

    // 检查文件是否存在
    if !target_exe.exists() {
        return Err(format!("Executable not found: {}", target_exe.display()));
    }

    // 启动程序并传递参数
    std::process::Command::new(target_exe)
        .arg(arg) // 添加参数
        .spawn()
        .map_err(|e| e.to_string())?;

    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_process::init())
        .plugin(tauri_plugin_http::init())
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![get_exe_dir, run_dof_client])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
