// API Key Gate - shown when no key is configured
import { useState, useEffect } from "react";
import { getApiKey, setApiKey, clearApiKey } from "@/lib/apiKeyStore";
import { KeyRound, X, ExternalLink, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Props {
  children: React.ReactNode;
}

export default function ApiKeyGate({ children }: Props) {
  const [key, setKey] = useState(() => getApiKey());
  const [input, setInput] = useState("");
  const [showInput, setShowInput] = useState(false);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showKey, setShowKey] = useState(false);

  useEffect(() => {
    if (key) (window as any).__ANTHROPIC_KEY__ = key;
  }, [key]);

  const handleSave = () => {
    const trimmed = input.trim();
    if (!trimmed.startsWith("sk-ant-")) {
      setError("Key must start with sk-ant-");
      return;
    }
    setApiKey(trimmed);
    setKey(trimmed);
    setInput("");
    setError("");
    setShowModal(false);
  };

  const handleClear = () => {
    clearApiKey();
    setKey("");
  };

  // No key set — show full-screen gate
  if (!key) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f5f6f7]">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 max-w-md w-full mx-4">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: "#1B3A6B" }}>
              <KeyRound className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Anthropic API Key Required</h1>
              <p className="text-xs text-gray-500">SOW Generator — Improving</p>
            </div>
          </div>

          <p className="text-sm text-gray-600 mb-5">
            The AI features require an Anthropic API key. Your key is stored only in this browser session and is never sent to any server other than Anthropic.
          </p>

          <div className="space-y-3">
            <div className="relative">
              <Input
                type={showKey ? "text" : "password"}
                placeholder="sk-ant-api03-..."
                value={input}
                onChange={(e) => { setInput(e.target.value); setError(""); }}
                onKeyDown={(e) => e.key === "Enter" && handleSave()}
                className="pr-10 font-mono text-sm"
              />
              <button
                type="button"
                onClick={() => setShowKey(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {error && <p className="text-xs text-red-500">{error}</p>}
            <Button
              onClick={handleSave}
              className="w-full text-white font-medium"
              style={{ backgroundColor: "#1B3A6B" }}
            >
              Save and Continue
            </Button>
          </div>

          <div className="mt-4 pt-4 border-t border-gray-100">
            <a
              href="https://console.anthropic.com/settings/keys"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 text-xs text-[#00B0C8] hover:underline"
            >
              <ExternalLink className="h-3 w-3" />
              Get your API key from Anthropic Console
            </a>
          </div>
        </div>
      </div>
    );
  }

  // Key set — render children with a small settings button in corner
  return (
    <>
      {children}

      {/* Small API key indicator */}
      <button
        onClick={() => setShowModal(true)}
        className="fixed bottom-4 right-4 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow z-50 text-[11px] text-gray-500"
        title="API Key settings"
      >
        <KeyRound className="h-3 w-3 text-green-500" />
        API Key active
      </button>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 max-w-sm w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-gray-900">API Key Settings</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-gray-500 mb-4">
              Current key: <span className="font-mono">{key.slice(0, 16)}...{key.slice(-4)}</span>
            </p>
            <div className="space-y-2">
              <div className="relative">
                <Input
                  type={showKey ? "text" : "password"}
                  placeholder="Replace with new key..."
                  value={input}
                  onChange={(e) => { setInput(e.target.value); setError(""); }}
                  className="pr-10 font-mono text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowKey(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {error && <p className="text-xs text-red-500">{error}</p>}
              <Button onClick={handleSave} disabled={!input} className="w-full text-sm" style={{ backgroundColor: "#1B3A6B", color: "white" }}>
                Update Key
              </Button>
              <Button onClick={handleClear} variant="outline" className="w-full text-sm text-red-500 border-red-200 hover:bg-red-50">
                Clear Key (logout)
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
