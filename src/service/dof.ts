import { invoke } from "@tauri-apps/api/core";
import * as aes from "ethereum-cryptography/aes.js";
import { bytesToUtf8, hexToBytes } from "ethereum-cryptography/utils.js";
import FileUtils from "../utils/file";

const DEFAULT_PORT = 8000;

const ACCOUNT_FILE = "account.json";
const CONFIG_FILE = "dnf.ini";

class DofService {
  async recoverLoginKey(loginKey: string, combinedKey: string, iv: string) {
    // 还原randKey
    const combinedKeyBytes = aes.decrypt(
      hexToBytes(combinedKey),
      hexToBytes(import.meta.env.VITE_AES_KEY),
      hexToBytes(iv),
      "aes-256-cbc"
    );

    // 获取前32个字节
    const randKey = combinedKeyBytes.slice(0, 32);
    // 获取后16个字节
    const randIv = combinedKeyBytes.slice(-16);
    // 解密loginKey
    const decrypted = aes.decrypt(
      hexToBytes(loginKey),
      randKey,
      randIv,
      "aes-256-cbc"
    );

    return bytesToUtf8(decrypted);
  }

  async runDofClient(arg: string) {
    try {
      await invoke("run_dof_client", {
        exeName: "dnf.exe",
        arg,
      });
    } catch (err) {
      throw new Error(err?.toString());
    }
  }

  async loadAccount() {
    const content = await FileUtils.readFile(ACCOUNT_FILE);
    if (!content) {
      return {};
    }

    const account = JSON.parse(content);
    const username: string = account?.username;
    const password: string = account?.password;
    return {
      username,
      password,
    };
  }

  async saveAccount(username: string, password: string) {
    return FileUtils.writeFile(
      ACCOUNT_FILE,
      JSON.stringify({ username, password })
    );
  }

  async deleteAccount() {
    return FileUtils.deleteFile(ACCOUNT_FILE);
  }

  async loadServerIp() {
    try {
      const content = await FileUtils.readGbkFile(CONFIG_FILE);
      if (content) {
        const regex = /服务器IP\s*=\s*(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})/;
        const match = content.match(regex);
        const ip = match?.[1];
        if (ip) {
          return `${ip}:${DEFAULT_PORT}`;
        }
      }
    } catch (err) {
      throw new Error(err?.toString());
    }

    throw new Error("请用配套客户端!");
  }
}

const dofService = new DofService();
export default dofService;
