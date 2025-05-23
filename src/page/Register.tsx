import React, { useState } from "react";
import FileUtils from "../utils/file";

const Login: React.FC = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const exeDir = await FileUtils.getExeDir();
    setErrorMsg(exeDir);

    if (username.length < 6 || password.length < 8) {
      setErrorMsg("用户名长度至少6位，密码长度至少8位");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg("两次密码不一致");
      return;
    }

    try {
      // TODO: 实现实际的登录逻辑
      console.log("Login attempt with:", { username, password });
    } catch (err) {
      setErrorMsg("用户名或密码错误");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="card w-full max-w-2xl bg-base-100 shadow-xl">
        <div className="card-body">
          <h2 className="card-title text-3xl font-bold text-center mb-6">
            注册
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
            <div className="form-control w-full mt-4">
              <label className="label">
                <span className="label-text">确认密码</span>
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => {
                  setErrorMsg("");
                  setConfirmPassword(e.target.value);
                }}
                className="input input-bordered w-full"
                required
              />
            </div>
            {errorMsg && (
              <div className="alert alert-error mt-4">
                <span>{errorMsg}</span>
              </div>
            )}
            <button type="submit" className="btn btn-primary w-full mt-6">
              注册
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
