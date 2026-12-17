import React, { useEffect, useState } from "react";

import { configService } from "../service/config";
import { pingService } from "../service/ping";

interface ServerSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (ip: string, port: number) => void;
}

const ServerSettingsModal: React.FC<ServerSettingsModalProps> = ({
  isOpen,
  onClose,
  onSave,
}) => {
  const [ip, setIp] = useState("");
  const [port, setPort] = useState(8000);
  const [ipError, setIpError] = useState("");
  const [portError, setPortError] = useState("");
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const loadConfig = async () => {
      try {
        const { ip: savedIp, port: savedPort } =
          await configService.getEndpoint();
        setIp(savedIp);
        setPort(savedPort);
        setTestResult(null);
        setIpError("");
        setPortError("");
      } catch {
        // Ignore unreadable config; user can enter values manually.
      }
    };

    void loadConfig();
  }, [isOpen]);

  const validateIp = (value: string): boolean => {
    const ipPattern = /^(?:\d{1,3}\.){3}\d{1,3}$/u;
    if (!value.trim()) {
      setIpError("请输入服务器IP");
      return false;
    }
    if (!ipPattern.test(value)) {
      setIpError("请输入有效的IP地址");
      return false;
    }
    const parts = value.split(".");
    for (const part of parts) {
      const num = Math.trunc(Number(part));
      if (num < 0 || num > 255) {
        setIpError("IP地址每段必须在 0-255 之间");
        return false;
      }
    }
    setIpError("");
    return true;
  };

  const validatePort = (value: number): boolean => {
    if (!value || Number.isNaN(value)) {
      setPortError("请输入端口号");
      return false;
    }
    if (value < 1 || value > 65_535) {
      setPortError("端口号必须在 1-65535 之间");
      return false;
    }
    setPortError("");
    return true;
  };

  const handleIpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    setIp(value);
    setTestResult(null);
    validateIp(value);
  };

  const handlePortChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Math.trunc(Number(e.target.value));
    if (e.target.value === "") {
      setPort(0);
      setPortError("请输入端口号");
    } else {
      setPort(value);
      validatePort(value);
    }
    setTestResult(null);
  };

  const handleTestConnection = async () => {
    const ipValid = validateIp(ip);
    const portValid = validatePort(port);
    if (!ipValid || !portValid) {
      return;
    }

    setIsTesting(true);
    const result = await pingService.ping(ip, port);
    setTestResult(result);
    setIsTesting(false);
  };

  const handleSave = () => {
    const ipValid = validateIp(ip);
    const portValid = validatePort(port);
    if (!ipValid || !portValid) {
      return;
    }

    onSave(ip, port);
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
      <button
        type="button"
        aria-label="关闭弹窗"
        className="fixed inset-0 cursor-default"
        onClick={onClose}
      />
      <dialog
        open
        aria-modal="true"
        aria-labelledby="server-settings-title"
        className="rounded-box bg-base-100 relative z-10 m-0 w-full max-w-sm p-6 shadow-2xl"
      >
        <div className="mb-3 flex items-center justify-between">
          <h3 id="server-settings-title" className="text-lg font-bold">
            服务器设置
          </h3>
          <button
            type="button"
            aria-label="关闭"
            onClick={onClose}
            className="btn btn-sm btn-circle btn-ghost"
          >
            ✕
          </button>
        </div>

        <div className="form-control w-full">
          <label htmlFor="server-ip" className="label">
            <span className="label-text">服务器IP</span>
          </label>
          <div
            className={`input input-bordered flex items-center gap-2 ${ipError ? "input-error" : ""}`}
          >
            <input
              id="server-ip"
              type="text"
              value={ip}
              onChange={handleIpChange}
              className="grow"
              placeholder="仅支持 IP 地址格式，如 192.168.1.100"
            />
            <button
              type="button"
              onClick={handleTestConnection}
              className={`btn btn-sm ${isTesting ? "loading" : "btn-ghost"}`}
              disabled={isTesting || !ip || !!ipError || !!portError}
            >
              {isTesting ? "" : "测试连接"}
            </button>
          </div>
          <div className="label">
            {testResult && (
              <span
                className={`label-text-alt flex items-center gap-1 ${
                  testResult.success ? "text-success" : "text-error"
                }`}
              >
                {testResult.success ? (
                  <>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    连接成功
                  </>
                ) : (
                  <>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                    连接失败
                  </>
                )}
              </span>
            )}
          </div>
          {ipError && (
            <div className="label">
              <span className="label-text-alt text-error">{ipError}</span>
            </div>
          )}
        </div>

        <div className="form-control mt-4 w-full">
          <label htmlFor="server-port" className="label">
            <span className="label-text">服务器端口</span>
          </label>
          <input
            id="server-port"
            type="number"
            value={port}
            onChange={handlePortChange}
            className={`input input-bordered w-full ${portError ? "input-error" : ""}`}
            placeholder="8000"
            min={1}
            max={65_535}
          />
          {portError && (
            <div className="label">
              <span className="label-text-alt text-error">{portError}</span>
            </div>
          )}
        </div>

        <div className="modal-action">
          <button type="button" onClick={onClose} className="btn">
            取消
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="btn btn-primary"
            disabled={!ip || !!ipError || !!portError}
          >
            保存
          </button>
        </div>
      </dialog>
    </div>
  );
};

export default ServerSettingsModal;
