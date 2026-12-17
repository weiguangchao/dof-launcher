const FileUtils = {
  readFile: (fileName: string): Promise<string> =>
    window.launcher.readFile({ fileName }),

  writeFile: (fileName: string, content: string): Promise<void> =>
    window.launcher.writeFile({ fileName, content }),

  deleteFile: (fileName: string): Promise<void> =>
    window.launcher.deleteFile({ fileName }),
};

export default FileUtils;
