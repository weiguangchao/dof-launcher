import { invoke } from "@tauri-apps/api/core";
import * as aes from "ethereum-cryptography/aes.js";
import { bytesToUtf8, hexToBytes } from "ethereum-cryptography/utils.js";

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
}

const dofService = new DofService();
export default dofService;
