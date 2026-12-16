import * as aes from "ethereum-cryptography/aes.js";
import { bytesToUtf8, hexToBytes } from "ethereum-cryptography/utils.js";

class DofService {
  async recoverLoginKey(loginKey: string, combinedKey: string, iv: string) {
    const combinedKeyBytes = aes.decrypt(
      hexToBytes(combinedKey),
      hexToBytes(import.meta.env.VITE_AES_KEY),
      hexToBytes(iv),
      "aes-256-cbc",
    );

    const randKey = combinedKeyBytes.slice(0, 32);
    const randIv = combinedKeyBytes.slice(-16);
    const decrypted = aes.decrypt(
      hexToBytes(loginKey),
      randKey,
      randIv,
      "aes-256-cbc",
    );

    return bytesToUtf8(decrypted);
  }

  async runDofClient(arg: string): Promise<void> {
    await window.launcher.launchClient({ arg });
  }
}

export const dofService = new DofService();
