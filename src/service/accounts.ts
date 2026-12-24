export interface SavedAccount {
  username: string;
  /** 未勾选“记住密码”时不保存 */
  password?: string;
  /** 账户所属大区；网关没有大区或旧版保存的账户没有此项 */
  serverGroup?: number;
}

export interface DofConfig {
  /** 按最近登录排序，第一个是上次登录的账户 */
  accounts: SavedAccount[];
  /** 游戏服务器地址，客户端启动时读取，登录后更新为所选大区的地址 */
  ip?: string;
  /** 网关地址；旧版配置没有此项，网关与游戏服务器同为 ip */
  gatewayIp?: string;
  /** 网关端口 */
  port?: number;
  /** 上次选择的大区 */
  serverGroup?: number;
}

type Fields = Record<string, unknown>;

const isFields = (input: unknown): input is Fields =>
  typeof input === "object" && input !== null && !Array.isArray(input);

const parseAccount = (input: unknown): SavedAccount | null => {
  if (
    !isFields(input) ||
    typeof input.username !== "string" ||
    !input.username
  ) {
    return null;
  }
  const { username, password, serverGroup } = input;
  return {
    username,
    ...(typeof password === "string" && password ? { password } : {}),
    ...(typeof serverGroup === "number" ? { serverGroup } : {}),
  };
};

const isSameAccount = (a: SavedAccount, b: SavedAccount): boolean =>
  a.username === b.username && a.serverGroup === b.serverGroup;

export const removeAccount = (
  accounts: SavedAccount[],
  removed: SavedAccount
): SavedAccount[] =>
  accounts.filter((account) => !isSameAccount(account, removed));

export const insertAccount = (
  accounts: SavedAccount[],
  account: SavedAccount,
  index = 0
): SavedAccount[] =>
  removeAccount(accounts, account).toSpliced(index, 0, account);

/** 登录成功即可确定账户属于哪个大区，之前保存的无大区同名账户随之归入 */
export const saveLoggedInAccount = (
  accounts: SavedAccount[],
  account: SavedAccount
): SavedAccount[] =>
  insertAccount(
    removeAccount(accounts, { username: account.username }),
    account
  );

/** 所选大区可用的账户，包括还不知道属于哪个大区的；同名只保留最近登录的 */
export const accountsInServerGroup = (
  accounts: SavedAccount[],
  serverGroup?: number
): SavedAccount[] => {
  const usernames = new Set<string>();
  return accounts.filter((account) => {
    const isAvailable =
      serverGroup === undefined ||
      account.serverGroup === undefined ||
      account.serverGroup === serverGroup;
    if (!isAvailable || usernames.has(account.username)) {
      return false;
    }
    usernames.add(account.username);
    return true;
  });
};

export const getGatewayIp = (config: DofConfig): string =>
  config.gatewayIp || config.ip || "";

/** 客户端连接所选大区；网关没有返回地址时，游戏服务器与网关同机 */
export const setGameServer = (
  config: DofConfig,
  serverIp?: string
): DofConfig => {
  const gatewayIp = getGatewayIp(config);
  return { ...config, gatewayIp, ip: serverIp ?? gatewayIp };
};

/**
 * 旧版配置只有顶层的 username / password，这里并入 accounts。
 * 两者同时存在说明新版之后又运行过旧版，此时顶层账户才是最近登录的。
 */
export const parseConfig = (input: unknown): DofConfig => {
  if (!isFields(input)) {
    return { accounts: [] };
  }
  const { username, password, accounts: rawAccounts, ...rest } = input;

  let accounts: SavedAccount[] = [];
  for (const raw of Array.isArray(rawAccounts) ? rawAccounts : []) {
    const account = parseAccount(raw);
    if (account && !accounts.some((a) => isSameAccount(a, account))) {
      accounts.push(account);
    }
  }

  const legacyAccount = parseAccount({ username, password });
  if (legacyAccount) {
    accounts = insertAccount(accounts, legacyAccount);
  }

  return { ...rest, accounts };
};
