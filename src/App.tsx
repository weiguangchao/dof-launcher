import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import "./App.css";
import logo from "./assets/logo.png";
import Login from "./page/Login";

const Register = lazy(() => import("./page/Register"));

function App() {
  return (
    <div className="flex flex-col h-screen bg-base-200">
      <div className="flex justify-center items-center p-4 mt-2 mb-2">
        <div className="flex items-center gap-4">
          <img src={logo} alt="logo" className="w-15 h-15" />
          <h1 className="text-3xl font-bold text-primary">DOF Launcher</h1>
        </div>
      </div>

      <div className="flex-1 p-6 pt-0">
        <Suspense fallback={null}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/" element={<Navigate to="/login" replace />} />
          </Routes>
        </Suspense>
      </div>
      <div className="text-center text-gray-500 text-sm py-2">
        Version: {import.meta.env.VITE_APP_VERSION} ❤️ by{" "}
        <a
          href="https://github.com/weiguangchao"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-gray-700"
        >
          weiguangchao
        </a>
      </div>
    </div>
  );
}

export default App;
