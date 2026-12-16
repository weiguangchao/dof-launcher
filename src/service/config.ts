import FileUtils from "../utils/file";

const CONFIG_FILE = "dof-launcher.json";

export interface DofConfig {
  username?: string;
  password?: string;
  ip?: string;
  port?: number;
}

class ConfigService {
  async getConfig(): Promise<DofConfig> {
    try {
      const content = await FileUtils.readFile(CONFIG_FILE);
      if (!content) {
        return {};
      }
      return JSON.parse(content);
    } catch (err) {
      await this.saveConfig({});
      return {};
    }
  }

  async saveConfig(config: DofConfig) {
    return FileUtils.writeFile(CONFIG_FILE, JSON.stringify(config));
  }

  async getAccount() {
    const config = await this.getConfig();
    return {
      username: config?.username,
      password: config?.password,
    };
  }

  async saveAccount(username: string, password: string) {
    const existingConfig = await this.getConfig();
    return this.saveConfig({
      ...existingConfig,
      username,
      password,
    });
  }

  async deleteAccount() {
    const existingConfig = await this.getConfig();

    if (!existingConfig || Object.keys(existingConfig).length === 0) {
      return;
    }

    const { username, password, ...restConfig } = existingConfig;

    if (Object.keys(restConfig).length > 0) {
      return this.saveConfig(restConfig);
    } else {
      return FileUtils.deleteFile(CONFIG_FILE);
    }
  }

  async getEndpoint() {
    const config = await this.getConfig();
    return {
      ip: config?.ip || "",
      port: config?.port || 8000,
    };
  }

  async saveEndpoint(ip: string, port: number) {
    const existingConfig = await this.getConfig();
    return this.saveConfig({
      ...existingConfig,
      ip,
      port,
    });
  }
}

export const configService = new ConfigService();
