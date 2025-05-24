import { invoke } from "@tauri-apps/api/core";

class FileUtils {
  static async getExeDir() {
    const exePath: string = await invoke("get_exe_dir");
    return exePath;
  }

  static async readFile(fileName: string) {
    const content: string = await invoke("read_file", { fileName });
    return content;
  }

  static async writeFile(fileName: string, content: string) {
    await invoke("write_file", { fileName, content });
  }
}

export default FileUtils;
