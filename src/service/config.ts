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
      // 文件不存在时，创建空配置文件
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
    // 读取现有配置，保留服务器地址
    const existingConfig = await this.getConfig();
    return this.saveConfig({
      ...existingConfig,
      username,
      password,
    });
  }

  async deleteAccount() {
    // 读取现有配置，保留服务器地址
    const existingConfig = await this.getConfig();

    // 如果配置为空，无需删除
    if (!existingConfig || Object.keys(existingConfig).length === 0) {
      return;
    }

    // 删除用户名和密码，保留其他配置（如服务器地址）
    const { username, password, ...restConfig } = existingConfig;

    // 如果还有其他配置，则写入；否则删除文件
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
