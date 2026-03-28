import { useEffect, useState } from "react";
import { friendlyError, shortAddress } from "../utils/ui";

export default function ConnectWallet({ account, setAccount }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!window.ethereum) return;

    const syncConnectedAccount = async () => {
      try {
        const accounts = await window.ethereum.request({ method: "eth_accounts" });
        setAccount(accounts[0] || null);
      } catch {
        setAccount(null);
      }
    };

    const onAccountsChanged = (accounts) => {
      setAccount(accounts[0] || null);
      setError("");
    };

    syncConnectedAccount();
    window.ethereum.on("accountsChanged", onAccountsChanged);

    return () => {
      window.ethereum.removeListener("accountsChanged", onAccountsChanged);
    };
  }, [setAccount]);

  async function connect() {
    if (!window.ethereum) {
      setError("MetaMask is required to continue.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
      setAccount(accounts[0] || null);
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      {account ? (
        <p className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-emerald-300 font-mono text-sm">
          ✅ Connected: {shortAddress(account)}
        </p>
      ) : (
        <button
          onClick={connect}
          disabled={loading}
          className="btn-primary px-5"
        >
          {loading ? "Connecting..." : "Connect MetaMask"}
        </button>
      )}
      {error && <p className="text-sm text-red-300">{error}</p>}
    </div>
  );
}
