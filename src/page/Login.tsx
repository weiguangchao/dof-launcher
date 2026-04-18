import { exit } from "@tauri-apps/plugin-process";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import MessageAlert from "../component/MessageAlert";
import { dofService } from "../service/dof";
import { configService } from "../service/config";
import loginService from "../service/login";
import CommonUtils from "../utils/common";

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isRememberPassword, setIsRememberPassword] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const init = async () => {
      await loadAccount();
    };

    init();
  }, []);

  const loadAccount = async () => {
    try {
      const { username, password } = await configService.getAccount();
      setUsername(username ?? "");
      setPassword(password ?? "");
    } catch (_) {}
  };

  const saveAccount = async () => {
    try {
      await configService.saveAccount(username, password);
    } catch (_) {}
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
      let loginKey = "";
      let combinedKey = "";
      let iv = "";

      const response = await loginService.login(username, password);
      if (response.code === 0) {
        loginKey = response.data.login_key;
        combinedKey = response.data.combined_key;
        iv = response.data.iv;
      } else {
        setErrorMsg(response.msg);
        setLoading(false);
        return;
      }

      // 调用客户端执行登录操作
      const arg = await dofService.recoverLoginKey(loginKey, combinedKey, iv);
      await dofService.runDofClient(arg);

      // 记住密码
      if (isRememberPassword) {
        await saveAccount();
      } else {
        await configService.deleteAccount();
      }

      setSuccessMsg("登录成功!");
    } catch (err: any) {
      setErrorMsg(err?.message || "登录失败!");
      setLoading(false);
      return;
    }

    await CommonUtils.sleep(2500);
    setLoading(false);

    await exit(0);
  };

  const cleanAlertMsg = () => {
    setErrorMsg("");
    setSuccessMsg("");
  };

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="card w-full max-w-2xl bg-base-100 shadow-xl">
        <div className="card-body">
          <div className="flex justify-between items-center mb-6">
            <h2 className="card-title text-3xl font-bold">登录</h2>
            <button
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
          <form onSubmit={handleSubmit}>
            <div className="form-control w-full">
              <label className="label">
                <span className="label-text">用户名</span>
              </label>
              <input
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
            <div className="form-control w-full mt-4">
              <label className="label">
                <span className="label-text">密码</span>
              </label>
              <input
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
              className="btn btn-primary w-full mt-6"
              disabled={loading}
            >
              {loading && <span className="loading loading-spinner"></span>}
              登录
            </button>
            <div className="flex items-center justify-end mt-4">
              <label className="flex items-center gap-2 cursor-pointer">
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
    </div>
  );
};

export default Login;
