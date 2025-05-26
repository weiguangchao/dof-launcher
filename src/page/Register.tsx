import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import ErrorMsgAlert from "../component/ErrorMsgAlert";
import SuccessMsgAlert from "../component/SuccessMsgAlert";
import dofService from "../service/dof";
import loginService from "../service/login";
import CommonUtils from "../utils/common";

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    cleanAlertMsg();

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
      if (response.code === 200) {
        setSuccessMsg("注册成功!即将跳转登录页面...");

        // 自动记住账号密码
        await dofService.saveAccount(username, password);
        await CommonUtils.sleep(1000);
        navigate("/login");
      } else {
        setErrorMsg(response.msg);
      }
    } catch (err: any) {
      setErrorMsg(err?.message ?? "注册失败!");
      setLoading(false);
    }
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
            <h2 className="card-title text-3xl font-bold">注册</h2>
            <button
              onClick={() => navigate("/login")}
              className="btn btn-ghost btn-circle tooltip tooltip-left"
              data-tip="登录"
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
                  d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"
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
      <div className="w-full">
        {errorMsg && <ErrorMsgAlert errorMsg={errorMsg} />}
        {successMsg && <SuccessMsgAlert successMsg={successMsg} />}
      </div>
    </div>
  );
};

export default Login;
