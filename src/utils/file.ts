class FileUtils {
  static async readFile(fileName: string): Promise<string> {
    return window.launcher.readFile({ fileName });
  }

  static async writeFile(fileName: string, content: string): Promise<void> {
    return window.launcher.writeFile({ fileName, content });
  }

  static async deleteFile(fileName: string): Promise<void> {
    return window.launcher.deleteFile({ fileName });
  }
}

export default FileUtils;
