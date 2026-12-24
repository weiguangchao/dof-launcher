import React, {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";

import AccountInput from "../component/account-input";
import MessageAlert from "../component/message-alert";
import ServerGroupSelect from "../component/server-group-select";
import { useServerGroups } from "../hook/use-server-groups";
import { accountsInServerGroup } from "../service/accounts";
import type { SavedAccount } from "../service/accounts";
import { configService } from "../service/config";
import CommonUtils from "../utils/common";

const ServerSettingsModal = lazy(
  () => import("../component/server-settings-modal")
);

const loadLoginServices = () =>
  Promise.all([import("../service/login"), import("../service/dof")]);

const UNDO_TIMEOUT = 5000;
// 客户端启动需要时间，期间保持按钮不可用，避免重复启动
const LAUNCH_COOLDOWN = 2500;

interface RemovedAccount {
  account: SavedAccount;
  index: number;
  wasCurrent: boolean;
}

const Login: React.FC = () => {
  const navigate = useNavigate();
  const serverGroups = useServerGroups();
  const { isLoading: isLoadingGroups, selected: serverGroup } = serverGroups;
  const [savedAccounts, setSavedAccounts] = useState<SavedAccount[]>([]);
  const accounts = accountsInServerGroup(savedAccounts, serverGroup);
  const [removed, setRemoved] = useState<RemovedAccount | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isRememberPassword, setIsRememberPassword] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const passwordRef = useRef<HTMLInputElement>(null);
  const isEditedRef = useRef(false);

  const fillAccount = useCallback((account?: SavedAccount) => {
    isEditedRef.current = false;
    setUsername(account?.username ?? "");
    setPassword(account?.password ?? "");
    // 保留该账户上次的选择，避免没保存过的密码被默认存下来
    setIsRememberPassword(!account || Boolean(account.password));
  }, []);

  // 账户按大区区分，等大区确定后再填充
  useEffect(() => {
    if (isLoadingGroups) {
      return;
    }
    const loadAccounts = async () => {
      const saved = await configService.getAccounts();
      setSavedAccounts(saved);
      // 玩家已经输入的内容不覆盖
      if (!isEditedRef.current) {
        fillAccount(accountsInServerGroup(saved, serverGroup)[0]);
      }
    };

    void loadAccounts();
  }, [fillAccount, isLoadingGroups, serverGroup]);

  useEffect(() => {
    if (!removed) {
      return;
    }
    const timer = setTimeout(() => setRemoved(null), UNDO_TIMEOUT);
    return () => clearTimeout(timer);
  }, [removed]);

  const saveAccount = async () => {
    try {
      setSavedAccounts(
        await configService.saveAccount({
          username,
          ...(isRememberPassword ? { password } : {}),
          ...(serverGroup === undefined ? {} : { serverGroup }),
        })
      );
      isEditedRef.current = false;
    } catch {
      // Ignore account persistence errors after successful login.
    }
  };

  const cleanAlertMsg = () => {
    setErrorMsg("");
    setSuccessMsg("");
  };

  const handleUsernameChange = (value: string) => {
    cleanAlertMsg();
    // 密码是自动填充的，换用户名后不再适用
    const isAutofilled = accounts.some(
      (account) =>
        account.username === username && account.password === password
    );
    if (isAutofilled) {
      setPassword("");
    }
    isEditedRef.current = value !== "";
    setUsername(value);
  };

  const handleSelectAccount = (account: SavedAccount) => {
    cleanAlertMsg();
    fillAccount(account);
    if (!account.password) {
      passwordRef.current?.focus();
    }
  };

  const handleRemoveAccount = async (account: SavedAccount) => {
    cleanAlertMsg();
    const index = savedAccounts.indexOf(account);
    const wasCurrent = account.username === username;
    try {
      const rest = await configService.removeAccount(account);
      setSavedAccounts(rest);
      setRemoved({ account, index, wasCurrent });
      if (wasCurrent) {
        fillAccount(accountsInServerGroup(rest, serverGroup)[0]);
      }
    } catch {
      setErrorMsg("移除账户失败!");
    }
  };

  const handleUndoRemove = async ({
    account,
    index,
    wasCurrent,
  }: RemovedAccount) => {
    setRemoved(null);
    try {
      setSavedAccounts(await configService.restoreAccount(account, index));
      // 撤销前可能已切换到其他大区
      const isAvailable =
        accountsInServerGroup([account], serverGroup).length > 0;
      if (wasCurrent && isAvailable) {
        fillAccount(account);
      }
    } catch {
      setErrorMsg("恢复账户失败!");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    cleanAlertMsg();

    if (username.length < 6 || password.length < 8) {
      setErrorMsg("用户名长度至少6位，密码长度至少8位");
      return;
    }

    setLoading(true);

    try {
      const [{ default: loginService }, { dofService }] =
        await loadLoginServices();
      const result = await loginService.login(username, password, serverGroup);
      if (result.kind === "error") {
        setErrorMsg(result.message);
        setLoading(false);
        passwordRef.current?.select();
        return;
      }

      const { loginKey, combinedKey, iv, serverIp } = result.keys;
      const arg = dofService.recoverLoginKey(loginKey, combinedKey, iv);
      // 客户端启动时从配置读取服务器地址，必须先写好
      await configService.saveGameServer(serverIp);
      await dofService.runDofClient(arg);

      await saveAccount();

      setSuccessMsg("登录成功! 可切换账户继续登录");
    } catch (error) {
      setErrorMsg(
        error instanceof Error && error.message ? error.message : "登录失败!"
      );
      setLoading(false);
      return;
    }

    await CommonUtils.sleep(LAUNCH_COOLDOWN);
    setLoading(false);
  };

  const handleServerSave = async (ip: string, port: number) => {
    await configService.saveEndpoint(ip, port);
    setIsSettingsOpen(false);
    serverGroups.reload();
  };

  return (
    <div className="flex w-full min-w-0 flex-col items-center justify-center">
      <div className="card bg-base-100 w-full max-w-2xl min-w-0 shadow-xl">
        <div className="card-body">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="card-title text-3xl font-bold">登录</h2>
            <div className="flex gap-2">
              <button
                type="button"
                aria-label="服务器设置"
                onClick={() => setIsSettingsOpen(true)}
                className="btn btn-ghost btn-circle tooltip tooltip-left"
                data-tip="服务器设置"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
              </button>
              <button
                type="button"
                aria-label="注册"
                onClick={() => navigate("/register")}
                className="btn btn-ghost btn-circle tooltip tooltip-left"
                data-tip="注册"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
                  />
                </svg>
              </button>
            </div>
          </div>
          <form onSubmit={handleSubmit}>
            <ServerGroupSelect
              id="login-server-group"
              serverGroups={serverGroups}
              disabled={loading}
              onChange={cleanAlertMsg}
            />
            <div className="form-control w-full">
              <label htmlFor="login-username" className="label">
                <span className="label-text">用户名</span>
              </label>
              <AccountInput
                id="login-username"
                accounts={accounts}
                value={username}
                onChange={handleUsernameChange}
                onSelect={handleSelectAccount}
                onRemove={handleRemoveAccount}
              />
            </div>
            <div className="form-control mt-4 w-full">
              <label htmlFor="login-password" className="label">
                <span className="label-text">密码</span>
              </label>
              <input
                ref={passwordRef}
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => {
                  cleanAlertMsg();
                  isEditedRef.current = true;
                  setPassword(e.target.value);
                }}
                className="input input-bordered w-full"
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary mt-6 w-full"
              disabled={loading || isLoadingGroups}
            >
              {loading && <span className="loading loading-spinner" />}
              登录
            </button>
            <div className="mt-4 flex items-center justify-end">
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  className="checkbox checkbox-primary"
                  checked={isRememberPassword}
                  onChange={(e) => {
                    setIsRememberPassword(e.target.checked);
                  }}
                />
                <span>记住密码</span>
              </label>
            </div>
          </form>
        </div>
      </div>
      <div className="w-full">
        {errorMsg && <MessageAlert message={errorMsg} success={false} />}
        {successMsg && <MessageAlert message={successMsg} success={true} />}
      </div>

      {removed && (
        <output className="alert fixed inset-x-6 bottom-12 z-20 flex justify-between shadow-xl">
          <span className="min-w-0 truncate">
            已移除 {removed.account.username}
          </span>
          <button
            type="button"
            onClick={() => handleUndoRemove(removed)}
            className="btn btn-ghost btn-sm"
          >
            撤销
          </button>
        </output>
      )}

      {isSettingsOpen && (
        <Suspense fallback={null}>
          <ServerSettingsModal
            isOpen={isSettingsOpen}
            onClose={() => setIsSettingsOpen(false)}
            onSave={handleServerSave}
          />
        </Suspense>
      )}
    </div>
  );
};

export default Login;
