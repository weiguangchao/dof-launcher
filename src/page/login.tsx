import React, { lazy, Suspense, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import MessageAlert from "../component/message-alert";
import { configService } from "../service/config";
import CommonUtils from "../utils/common";

const ServerSettingsModal = lazy(
  () => import("../component/server-settings-modal")
);

const loadLoginServices = () =>
  Promise.all([import("../service/login"), import("../service/dof")]);

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isRememberPassword, setIsRememberPassword] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    const loadAccount = async () => {
      try {
        const account = await configService.getAccount();
        setUsername(account.username ?? "");
        setPassword(account.password ?? "");
      } catch {
        // Ignore missing saved account on initial load.
      }
    };

    void loadAccount();
  }, []);

  const saveAccount = async () => {
    try {
      await configService.saveAccount(username, password);
    } catch {
      // Ignore account persistence errors after successful login.
    }
  };

  const cleanAlertMsg = () => {
    setErrorMsg("");
    setSuccessMsg("");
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
      const result = await loginService.login(username, password);
      if (result.kind === "error") {
        setErrorMsg(result.message);
        setLoading(false);
        return;
      }

      const { loginKey, combinedKey, iv } = result.keys;
      const arg = dofService.recoverLoginKey(loginKey, combinedKey, iv);
      await dofService.runDofClient(arg);

      await (isRememberPassword
        ? saveAccount()
        : configService.deleteAccount());

      setSuccessMsg("登录成功!");
    } catch (error) {
      setErrorMsg(
        error instanceof Error && error.message ? error.message : "登录失败!"
      );
      setLoading(false);
      return;
    }

    await CommonUtils.sleep(2500);
    setLoading(false);

    await window.launcher.quit();
  };

  const handleServerSave = async (ip: string, port: number) => {
    await configService.saveEndpoint(ip, port);
    setIsSettingsOpen(false);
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
            <div className="form-control w-full">
              <label htmlFor="login-username" className="label">
                <span className="label-text">用户名</span>
              </label>
              <input
                id="login-username"
                type="text"
                value={username}
                onChange={(e) => {
                  cleanAlertMsg();
                  setUsername(e.target.value);
                }}
                className="input input-bordered w-full"
                required
              />
            </div>
            <div className="form-control mt-4 w-full">
              <label htmlFor="login-password" className="label">
                <span className="label-text">密码</span>
              </label>
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => {
                  cleanAlertMsg();
                  setPassword(e.target.value);
                }}
                className="input input-bordered w-full"
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary mt-6 w-full"
              disabled={loading}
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
