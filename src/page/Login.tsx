import { exit } from "@tauri-apps/plugin-process";
import React, { useState } from "react";
import ErrorMsgAlert from "../component/ErrorMsgAlert";
import SuccessMsgAlert from "../component/SuccessMsgAlert";
import dofService from "../service/dof";
import loginService from "../service/login";
import CommonUtils from "../utils/common";

const Login: React.FC = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isRememberPassword, setIsRememberPassword] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (username.length < 6 || password.length < 8) {
      setErrorMsg("用户名长度至少6位，密码长度至少8位");
      return;
    }

    setLoading(true);

    let loginKey = "";
    let randKey = "";
    let a = "";

    try {
      const response = await loginService.login(username, password);
      if (response.code === 200) {
        loginKey = response.data.login_key;
        randKey = response.data.rand_key;
        a = response.data.a;
      } else {
        setErrorMsg(response.msg);
        setLoading(false);
        return;
      }
    } catch (err) {
      setErrorMsg(err as any);
      setLoading(false);
      return;
    }

    try {
      const arg = await dofService.recoverLoginKey(loginKey, randKey, a);
      await dofService.runDofClient(arg);
      setSuccessMsg("登录成功!");
    } catch (err) {
      setErrorMsg(err as any);
    }

    await CommonUtils.sleep(2000);
    setLoading(false);
    await exit(0);
  };

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="card w-full max-w-2xl bg-base-100 shadow-xl">
        <div className="card-body">
          <h2 className="card-title text-3xl font-bold text-center mb-6">
            登录
          </h2>
          <form onSubmit={handleSubmit}>
            <div className="form-control w-full">
              <label className="label">
                <span className="label-text">用户名</span>
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => {
                  setErrorMsg("");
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
                  setErrorMsg("");
                  setPassword(e.target.value);
                }}
                className="input input-bordered w-full"
                required
              />
            </div>
            {errorMsg && <ErrorMsgAlert errorMsg={errorMsg} />}
            {successMsg && <SuccessMsgAlert successMsg={successMsg} />}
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
    </div>
  );
};

export default Login;
