import { invoke } from "@tauri-apps/api/core";
import * as aes from "ethereum-cryptography/aes.js";
import { bytesToUtf8, hexToBytes } from "ethereum-cryptography/utils.js";
import FileUtils from "../utils/file";

const DEFAULT_PORT = 8000;

const ACCOUNT_FILE = "account.json";
const CONFIG_0627 = "DNF.toml";

class DofService {
  async recoverLoginKey(loginKey: string, randKey: string, a: string) {
    // 还原randKey
    const combinedKeyBytes = aes.decrypt(
      hexToBytes(randKey),
      hexToBytes(import.meta.env.VITE_AES_KEY),
      hexToBytes(a),
      "aes-256-cbc"
    );

    // 获取前32个字节
    const key = combinedKeyBytes.slice(0, 32);
    // 获取后16个字节
    const iv = combinedKeyBytes.slice(-16);
    // 解密loginKey
    const decrypted = aes.decrypt(hexToBytes(loginKey), key, iv, "aes-256-cbc");

    return bytesToUtf8(decrypted);
  }

  async runDofClient(arg: string) {
    await invoke("run_dof_client", {
      exeName: "dnf.exe",
      arg,
    });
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

  async load0627ServerIp() {
    try {
      const content = await FileUtils.readFile(CONFIG_0627);
      if (content) {
        const regex =
          /"服务器地址"\s*=\s*"(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})"/;
        const match = content.match(regex);
        if (match) {
          return `${match[1]}:${DEFAULT_PORT}`;
        }
      }
    } catch (err) {}

    throw new Error("请使用0627大合集或检查大合集配置文件是否正确!");
  }
}

const dofService = new DofService();
export default dofService;
