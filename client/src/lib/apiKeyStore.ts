// API Key management - stored in sessionStorage (cleared on tab close)
const KEY = "improving_sow_api_key";

export function getApiKey(): string {
  return sessionStorage.getItem(KEY) ?? "";
}

export function setApiKey(key: string): void {
  sessionStorage.setItem(KEY, key);
  (window as any).__ANTHROPIC_KEY__ = key;
}

export function clearApiKey(): void {
  sessionStorage.removeItem(KEY);
  delete (window as any).__ANTHROPIC_KEY__;
}

export function initApiKey(): void {
  const stored = sessionStorage.getItem(KEY);
  if (stored) (window as any).__ANTHROPIC_KEY__ = stored;
}
