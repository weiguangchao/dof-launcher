import { Link, Navigate, Route, Routes } from "react-router-dom";
import "./App.css";
import Login from "./page/Login";
import Register from "./page/Register";

function App() {
  return (
    <div className="flex h-screen bg-base-200">
      {/* 左侧导航栏 */}
      <ul className="menu bg-base-200 rounded-box w-56">
        <li className="menu-title">功能</li>
        <li>
          <Link to="/login">登录</Link>
        </li>
        <li>
          <Link to="/register">注册</Link>
        </li>
      </ul>

      {/* 主内容区域 */}
      <div className="flex-1 p-8 overflow-auto">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<Navigate to="/login" replace />} />
        </Routes>
      </div>
    </div>
  );
}

export default App;
