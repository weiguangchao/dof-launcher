import React, { useState } from "react";
import ErrorMsgAlert from "../component/ErrorMsgAlert";
import SuccessMsgAlert from "../component/SuccessMsgAlert";
import loginService from "../service/login";

const Login: React.FC = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (username.length < 6 || password.length < 8) {
      setErrorMsg("用户名长度至少6位，密码长度至少8位");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg("两次密码不一致");
      return;
    }

    setLoading(true);

    try {
      const response = await loginService.register(username, password);
      if (response.ok && response?.code === 200) {
        setSuccessMsg("注册成功!");
      } else {
        setErrorMsg(response.msg);
      }
    } catch (error) {
      setErrorMsg("服务器连接失败!");
    }

    setLoading(false);
  };

  const cleanAlertMsg = () => {
    setErrorMsg("");
    setSuccessMsg("");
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
            <div className="form-control w-full mt-4">
              <label className="label">
                <span className="label-text">确认密码</span>
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => {
                  cleanAlertMsg();
                  setConfirmPassword(e.target.value);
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
              注册
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
