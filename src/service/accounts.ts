export interface SavedAccount {
  username: string;
  /** 未勾选“记住密码”时不保存 */
  password?: string;
}

export interface DofConfig {
  /** 按最近登录排序，第一个是上次登录的账户 */
  accounts: SavedAccount[];
  ip?: string;
  port?: number;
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
  const { username, password } = input;
  return typeof password === "string" && password
    ? { username, password }
    : { username };
};

export const removeAccount = (
  accounts: SavedAccount[],
  username: string
): SavedAccount[] =>
  accounts.filter((account) => account.username !== username);

export const insertAccount = (
  accounts: SavedAccount[],
  account: SavedAccount,
  index = 0
): SavedAccount[] =>
  removeAccount(accounts, account.username).toSpliced(index, 0, account);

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
    if (account && !accounts.some((a) => a.username === account.username)) {
      accounts.push(account);
    }
  }

  const legacyAccount = parseAccount({ username, password });
  if (legacyAccount) {
    accounts = insertAccount(accounts, legacyAccount);
  }

  return { ...rest, accounts };
};
