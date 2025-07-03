use encoding_rs::GBK;
use std::{env, fs};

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
    // 获取当前可执行文件路径
    let exe_path = env::current_exe().map_err(|e| e.to_string())?;
    // 获取父目录（文件夹）路径
    let parent_dir = exe_path
        .parent()
        .ok_or_else(|| "Failed to get parent directory".to_string())?;

    let target_exe = parent_dir.join(&exe_name);
    // 检查文件否存在
    if !target_exe.exists() {
        return Err(format!("{} 不在登陆器目录下!", exe_name));
    }

    // 启动程序并传递参数
    std::process::Command::new(target_exe)
        .arg(arg) // 添加参数
        .spawn()
        .map_err(|e| e.to_string())?;

    Ok(())
}

#[tauri::command]
fn write_file(file_name: String, content: String) -> Result<(), String> {
    let exe_path = env::current_exe().map_err(|e| e.to_string())?;
    let parent_dir = exe_path
        .parent()
        .ok_or_else(|| "Failed to get parent directory".to_string())?;

    let target_file = parent_dir.join(&file_name);
    fs::write(target_file, content).map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
fn read_file(file_name: String) -> Result<String, String> {
    let exe_path = env::current_exe().map_err(|e| e.to_string())?;
    let parent_dir = exe_path
        .parent()
        .ok_or_else(|| "Failed to get parent directory".to_string())?;

    let target_file = parent_dir.join(&file_name);
    let content = fs::read_to_string(target_file).map_err(|e| e.to_string())?;

    Ok(content)
}

#[tauri::command]
fn read_gbk_file(file_name: String) -> Result<String, String> {
    let exe_path = env::current_exe().map_err(|e| e.to_string())?;
    let parent_dir = exe_path
        .parent()
        .ok_or_else(|| "Failed to get parent directory".to_string())?;

    let target_file = parent_dir.join(&file_name);
    let bytes = fs::read(&target_file).map_err(|e| e.to_string())?;
    let (decoded, _, had_errors) = GBK.decode(&bytes);
    if had_errors {
        return Err("GBK 解码失败".to_string());
    } else {
        return Ok(decoded.into_owned());
    }
}

#[tauri::command]
fn delete_file(file_name: String) -> Result<(), String> {
    let exe_path = env::current_exe().map_err(|e| e.to_string())?;
    let target_file = exe_path.parent().unwrap().join(&file_name);
    fs::remove_file(target_file).map_err(|e| e.to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_process::init())
        .plugin(tauri_plugin_http::init())
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            get_exe_dir,
            run_dof_client,
            write_file,
            read_file,
            read_gbk_file,
            delete_file
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
