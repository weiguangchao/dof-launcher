import { invoke } from "@tauri-apps/api/core";
import * as aes from "ethereum-cryptography/aes.js";
import { bytesToUtf8, hexToBytes } from "ethereum-cryptography/utils.js";

class DofService {
  async recoverLoginKey(loginKey: string, combinedKey: string, iv: string) {
    // 还原randKey
    const combinedKeyBytes = aes.decrypt(
      hexToBytes(combinedKey),
      hexToBytes(import.meta.env.VITE_AES_KEY),
      hexToBytes(iv),
      "aes-256-cbc",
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
      "aes-256-cbc",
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
}

export const dofService = new DofService();
