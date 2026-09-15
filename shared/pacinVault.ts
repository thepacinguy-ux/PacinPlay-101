export type VaultTier = "free" | "silver" | "gold";
export type VaultView = "locked" | "dashboard" | "generator" | "health" | "edit";
export type VaultItemType = "password" | "note" | "media";

export type VaultItem = {
  id: string;
  type: VaultItemType;
  title: string;
  username?: string;
  content: string;
  strength?: number;
  updatedAt: number;
};

export type GenOptions = {
  length: number;
  upper: boolean;
  lower: boolean;
  numbers: boolean;
  symbols: boolean;
};

export type EncryptedVault = {
  version: 1;
  algorithm: "AES-GCM-256-PBKDF2-SHA-256";
  salt: string;
  iv: string;
  ciphertext: string;
};

const CHARSETS = {
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lower: "abcdefghijklmnopqrstuvwxyz",
  numbers: "0123456789",
  symbols: "!@#$%^&*()_+~`|}{[]:;?><,./-=",
} as const;

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

const bytesToBase64 = (bytes: Uint8Array) => {
  let binary = "";
  for (let index = 0; index < bytes.length; index += 0x8000) {
    const chunk = bytes.subarray(index, index + 0x8000);
    for (let offset = 0; offset < chunk.length; offset += 1) binary += String.fromCharCode(chunk[offset]);
  }
  return btoa(binary);
};

const base64ToBytes = (value: string) => {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
};

const getWebCrypto = () => {
  if (typeof globalThis.crypto === "undefined" || !globalThis.crypto.subtle) throw new Error("Web Crypto is unavailable in this environment.");
  return globalThis.crypto;
};

export const calculateVaultStrength = (password: string): number => {
  let score = 0;
  if (password.length > 8) score += 20;
  if (password.length > 15) score += 30;
  if (/[A-Z]/.test(password)) score += 15;
  if (/[a-z]/.test(password)) score += 15;
  if (/[0-9]/.test(password)) score += 10;
  if (/[^A-Za-z0-9]/.test(password)) score += 10;
  return Math.min(100, score);
};

export const generateVaultPassword = (options: GenOptions): string => {
  const pool = (Object.keys(CHARSETS) as Array<keyof typeof CHARSETS>).filter((key) => options[key]).map((key) => CHARSETS[key]).join("");
  if (!pool || options.length <= 0) return "";
  const randomValues = new Uint32Array(options.length);
  getWebCrypto().getRandomValues(randomValues);
  return Array.from(randomValues, (value) => pool[value % pool.length]).join("");
};

export const validateVaultItems = (value: unknown): VaultItem[] => {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is VaultItem => {
    if (!item || typeof item !== "object") return false;
    const candidate = item as Partial<VaultItem>;
    return typeof candidate.id === "string" && typeof candidate.title === "string" && typeof candidate.content === "string" && typeof candidate.updatedAt === "number" && (candidate.type === "password" || candidate.type === "note" || candidate.type === "media");
  });
};

const deriveKey = async (pin: string, salt: Uint8Array) => {
  const cryptoApi = getWebCrypto();
  const material = await cryptoApi.subtle.importKey("raw", textEncoder.encode(pin), "PBKDF2", false, ["deriveKey"]);
  return cryptoApi.subtle.deriveKey({ name: "PBKDF2", salt: salt as unknown as ArrayBuffer, iterations: 120_000, hash: "SHA-256" }, material, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
};

export const encryptVault = async (items: VaultItem[], pin: string): Promise<string> => {
  if (!pin) throw new Error("A master PIN is required.");
  const cryptoApi = getWebCrypto();
  const salt = cryptoApi.getRandomValues(new Uint8Array(16));
  const iv = cryptoApi.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(pin, salt);
  const ciphertext = await cryptoApi.subtle.encrypt({ name: "AES-GCM", iv: iv as unknown as ArrayBuffer }, key, textEncoder.encode(JSON.stringify(items)));
  const payload: EncryptedVault = { version: 1, algorithm: "AES-GCM-256-PBKDF2-SHA-256", salt: bytesToBase64(salt), iv: bytesToBase64(iv), ciphertext: bytesToBase64(new Uint8Array(ciphertext)) };
  return JSON.stringify(payload);
};

export const decryptVault = async (serialized: string, pin: string): Promise<VaultItem[]> => {
  if (!pin) throw new Error("A master PIN is required.");
  const payload = JSON.parse(serialized) as Partial<EncryptedVault>;
  if (payload.version !== 1 || payload.algorithm !== "AES-GCM-256-PBKDF2-SHA-256" || !payload.salt || !payload.iv || !payload.ciphertext) throw new Error("Unsupported or corrupt vault.");
  const cryptoApi = getWebCrypto();
  const key = await deriveKey(pin, base64ToBytes(payload.salt));
  const plaintext = await cryptoApi.subtle.decrypt({ name: "AES-GCM", iv: base64ToBytes(payload.iv) as unknown as ArrayBuffer }, key, base64ToBytes(payload.ciphertext) as unknown as ArrayBuffer);
  return validateVaultItems(JSON.parse(textDecoder.decode(plaintext)));
};

export const vaultLimits = (tier: VaultTier) => ({ maxItems: tier === "free" ? 3 : Number.POSITIVE_INFINITY, maxGenLength: tier === "free" ? 12 : tier === "silver" ? 32 : 64, canHealthScan: tier !== "free", canDecoy: tier === "gold" });

export const vaultHealth = (items: VaultItem[], now = Date.now()) => {
  const passwords = items.filter((item) => item.type === "password");
  const weak = passwords.filter((item) => (item.strength ?? calculateVaultStrength(item.content)) < 50).length;
  const old = passwords.filter((item) => now - item.updatedAt > 90 * 24 * 60 * 60 * 1000).length;
  const duplicates = passwords.length - new Set(passwords.map((item) => item.content)).size;
  return { total: passwords.length, weak, old, duplicates };
};
