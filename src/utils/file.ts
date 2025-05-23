import { invoke } from "@tauri-apps/api/core";

class FileUtils {
  static async getExeDir() {
    const exePath: string = await invoke("get_exe_dir");
    return exePath as string;
  }
}

export default FileUtils;
