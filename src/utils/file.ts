import { invoke } from "@tauri-apps/api/core";

class FileUtils {
  static async getExeDir() {
    try {
      const exePath: string = await invoke("get_exe_dir");
      return exePath;
    } catch (err) {
      throw new Error(err?.toString());
    }
  }

  static async readFile(fileName: string) {
    try {
      const content: string = await invoke("read_file", { fileName });
      return content;
    } catch (err) {
      throw new Error(err?.toString());
    }
  }

  static async readGbkFile(fileName: string) {
    try {
      const content: string = await invoke("read_gbk_file", { fileName });
      return content;
    } catch (err) {
      throw new Error(err?.toString());
    }
  }

  static async writeFile(fileName: string, content: string) {
    try {
      await invoke("write_file", { fileName, content });
    } catch (err) {
      throw new Error(err?.toString());
    }
  }

  static async deleteFile(fileName: string) {
    try {
      await invoke("delete_file", { fileName });
    } catch (err) {
      throw new Error(err?.toString());
    }
  }
}

export default FileUtils;
