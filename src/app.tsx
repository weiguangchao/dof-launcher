import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import "./App.css";
import logo from "./assets/logo.png";
import Login from "./page/login";

const Register = lazy(() => import("./page/register"));

const App = () => (
  <div className="bg-base-200 flex h-screen flex-col">
    <div className="mt-2 mb-2 flex items-center justify-center p-4">
      <div className="flex items-center gap-4">
        <img src={logo} alt="logo" className="h-15 w-15" />
        <h1 className="text-primary text-3xl font-bold">DOF Launcher</h1>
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
    <div className="py-2 text-center text-sm text-gray-500">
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

export default App;
