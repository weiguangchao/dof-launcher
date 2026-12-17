import FileUtils from "../utils/file";

const CONFIG_FILE = "dof-launcher.json";

export interface DofConfig {
  username?: string;
  password?: string;
  ip?: string;
  port?: number;
}

const saveConfig = (config: DofConfig): Promise<void> =>
  FileUtils.writeFile(CONFIG_FILE, JSON.stringify(config));

const getConfig = async (): Promise<DofConfig> => {
  try {
    const content = await FileUtils.readFile(CONFIG_FILE);
    if (!content) {
      return {};
    }
    return JSON.parse(content);
  } catch {
    await saveConfig({});
    return {};
  }
};

export const configService = {
  getConfig,
  saveConfig,

  getAccount: async () => {
    const config = await getConfig();
    return {
      username: config?.username,
      password: config?.password,
    };
  },

  saveAccount: async (username: string, password: string) => {
    const existingConfig = await getConfig();
    return saveConfig({
      ...existingConfig,
      username,
      password,
    });
  },

  deleteAccount: async () => {
    const existingConfig = await getConfig();

    if (!existingConfig || Object.keys(existingConfig).length === 0) {
      return;
    }

    const { username, password, ...restConfig } = existingConfig;

    if (Object.keys(restConfig).length > 0) {
      return saveConfig(restConfig);
    }
    return FileUtils.deleteFile(CONFIG_FILE);
  },

  getEndpoint: async () => {
    const config = await getConfig();
    return {
      ip: config?.ip || "",
      port: config?.port || 8000,
    };
  },

  saveEndpoint: async (ip: string, port: number) => {
    const existingConfig = await getConfig();
    return saveConfig({
      ...existingConfig,
      ip,
      port,
    });
  },
};
