import FileUtils from "../utils/file";
import {
  getGatewayIp,
  insertAccount,
  parseConfig,
  removeAccount,
  saveLoggedInAccount,
  setGameServer,
} from "./accounts";
import type { DofConfig, SavedAccount } from "./accounts";

const CONFIG_FILE = "dof-launcher.json";

const getConfig = async (): Promise<DofConfig> => {
  try {
    return parseConfig(JSON.parse(await FileUtils.readFile(CONFIG_FILE)));
  } catch {
    // Missing or unreadable config; it is created on the next save.
    return parseConfig(null);
  }
};

let lastUpdate: Promise<unknown> = Promise.resolve();

/** 读、改、写依次排队，避免连续操作互相覆盖 */
const updateConfig = (
  change: (config: DofConfig) => DofConfig
): Promise<DofConfig> => {
  const previous = lastUpdate;
  const run = async () => {
    try {
      await previous;
    } catch {
      // The failed update was already reported to its own caller.
    }
    const config = change(await getConfig());
    await FileUtils.writeFile(CONFIG_FILE, JSON.stringify(config));
    return config;
  };
  const update = run();
  lastUpdate = update;
  return update;
};

const updateAccounts = async (
  change: (accounts: SavedAccount[]) => SavedAccount[]
): Promise<SavedAccount[]> => {
  const { accounts } = await updateConfig((config) => ({
    ...config,
    accounts: change(config.accounts),
  }));
  return accounts;
};

export const configService = {
  getAccounts: async (): Promise<SavedAccount[]> => {
    const { accounts } = await getConfig();
    return accounts;
  },

  /** 放到最前，即最近登录的位置 */
  saveAccount: (account: SavedAccount) =>
    updateAccounts((accounts) => saveLoggedInAccount(accounts, account)),

  restoreAccount: (account: SavedAccount, index: number) =>
    updateAccounts((accounts) => insertAccount(accounts, account, index)),

  removeAccount: (account: SavedAccount) =>
    updateAccounts((accounts) => removeAccount(accounts, account)),

  getServerGroup: async (): Promise<number | undefined> => {
    const { serverGroup } = await getConfig();
    return serverGroup;
  },

  saveServerGroup: async (serverGroup: number): Promise<void> => {
    await updateConfig((config) => ({ ...config, serverGroup }));
  },

  saveGameServer: async (serverIp?: string): Promise<void> => {
    await updateConfig((config) => setGameServer(config, serverIp));
  },

  getEndpoint: async () => {
    const config = await getConfig();
    return {
      ip: getGatewayIp(config),
      port: config.port || 8000,
    };
  },

  saveEndpoint: async (ip: string, port: number): Promise<void> => {
    await updateConfig((config) => ({
      ...config,
      ip,
      gatewayIp: ip,
      port,
    }));
  },
};
