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
  const [testSuccess, setTestSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadConfig();
    }
  }, [isOpen]);

  const loadConfig = async () => {
    try {
      const { ip: savedIp, port: savedPort } = await configService.getEndpoint();
      setIp(savedIp);
      setPort(savedPort);
      setTestResult(null);
      setTestSuccess(false);
      setIpError("");
      setPortError("");
    } catch (_) {}
  };

  const validateIp = (value: string): boolean => {
    // IP 地址格式验证
    const ipPattern =
      /^(\d{1,3}\.){3}\d{1,3}$/;
    if (!value.trim()) {
      setIpError("请输入服务器IP");
      return false;
    }
    if (!ipPattern.test(value)) {
      setIpError("请输入有效的IP地址");
      return false;
    }
    // 验证每个段是否在 0-255 范围内
    const parts = value.split(".");
    for (const part of parts) {
      const num = parseInt(part, 10);
      if (num < 0 || num > 255) {
        setIpError("IP地址每段必须在 0-255 之间");
        return false;
      }
    }
    setIpError("");
    return true;
  };

  const validatePort = (value: number): boolean => {
    if (!value || isNaN(value)) {
      setPortError("请输入端口号");
      return false;
    }
    if (value < 1 || value > 65535) {
      setPortError("端口号必须在 1-65535 之间");
      return false;
    }
    setPortError("");
    return true;
  };

  const handleIpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setIp(value);
    setTestResult(null);
    validateIp(value);
  };

  const handlePortChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10);
    if (e.target.value === "") {
      setPort(0 as any);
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
    if (!ipValid || !portValid) return;

    setIsTesting(true);
    setTestSuccess(false);
    const result = await pingService.ping(ip, port);
    setTestResult(result);
    setIsTesting(false);

    if (result.success) {
      setTestSuccess(true);
      setTimeout(() => setTestSuccess(false), 2000);
    }
  };

  const handleSave = async () => {
    const ipValid = validateIp(ip);
    const portValid = validatePort(port);
    if (!ipValid || !portValid) return;

    onSave(ip, port);
  };

  if (!isOpen) return null;

  return (
    <dialog className="modal modal-open">
      <div className="modal-box w-11/12 max-w-md">
        {/* 标题 */}
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-bold text-lg">服务器设置</h3>
          <button
            onClick={onClose}
            className="btn btn-sm btn-circle btn-ghost"
          >
            ✕
          </button>
        </div>

        {/* IP 输入 */}
        <div className="form-control">
          <label className="label">
            <span className="label-text">服务器IP</span>
          </label>
          <input
            type="text"
            value={ip}
            onChange={handleIpChange}
            className={`input input-bordered w-full ${ipError ? "input-error" : ""}`}
            placeholder="192.168.1.100"
          />
          <label className="label">
            <span className="label-text-alt text-base-content/60">
              仅支持 IP 地址格式
            </span>
          </label>
          {ipError && (
            <label className="label">
              <span className="label-text-alt text-error">{ipError}</span>
            </label>
          )}
        </div>

        {/* 端口输入 */}
        <div className="form-control mt-4">
          <label className="label">
            <span className="label-text">服务器端口</span>
          </label>
          <input
            type="number"
            value={port}
            onChange={handlePortChange}
            className={`input input-bordered w-full ${portError ? "input-error" : ""}`}
            placeholder="8000"
            min={1}
            max={65535}
          />
          {portError && (
            <label className="label">
              <span className="label-text-alt text-error">{portError}</span>
            </label>
          )}
        </div>

        {/* 测试结果 */}
        {testResult && (
          <div
            className={`alert mt-4 ${testResult.success ? "alert-success" : "alert-error"}`}
          >
            <span>{testResult.message}</span>
          </div>
        )}

        {/* 操作按钮 */}
        <div className="modal-action">
          <button onClick={onClose} className="btn">
            取消
          </button>
          <button
            onClick={handleTestConnection}
            className={`btn btn-outline ${testSuccess ? "btn-success" : ""}`}
            disabled={isTesting || !ip || !!ipError || !!portError}
          >
            {isTesting && (
              <span className="loading loading-spinner loading-sm"></span>
            )}
            测试连接
          </button>
          <button
            onClick={handleSave}
            className="btn btn-primary"
            disabled={!ip || !!ipError || !!portError}
          >
            保存
          </button>
        </div>
      </div>
    </dialog>
  );
};

export default ServerSettingsModal;
