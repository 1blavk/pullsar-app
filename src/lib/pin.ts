const KEY = "pulsar-pin";
async function hash(pin: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("pulsar:" + pin));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
export const hasPin = () => typeof window !== "undefined" && !!localStorage.getItem(KEY);
export async function setPin(pin: string) { localStorage.setItem(KEY, await hash(pin)); }
export function clearPin() { localStorage.removeItem(KEY); }
export async function checkPin(pin: string) { return localStorage.getItem(KEY) === (await hash(pin)); }
