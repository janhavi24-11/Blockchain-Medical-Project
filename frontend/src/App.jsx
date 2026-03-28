import { useState, useEffect, useMemo } from "react";
import ConnectWallet  from "./components/ConnectWallet";
import RegisterRole   from "./components/RegisterRole";
import UploadRecord   from "./components/UploadRecord";
import ViewRecords    from "./components/ViewRecords";
import AccessControl  from "./components/AccessControl";
import { getContract } from "./utils/contract";
import { friendlyError } from "./utils/ui";
import "./index.css";

export default function App() {
  const [account, setAccount] = useState(null);
  const [role,    setRole]    = useState("None");
  const [tab,     setTab]     = useState("records");
  const [loadingRole, setLoadingRole] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (!account) {
      setRole("None");
      setStatus("");
      return;
    }
    fetchRole();
  }, [account]);

  async function fetchRole() {
    try {
      setLoadingRole(true);
      setStatus("Checking role...");
      const c = await getContract();
      const r = await c.getRole(account);
      setRole(r);
      setStatus("");
    } catch (e) {
      console.error(e);
      setStatus(`❌ ${friendlyError(e)}`);
    } finally {
      setLoadingRole(false);
    }
  }

  const tabs = useMemo(() => (
    role === "Patient"
      ? ["records", "access"]
      : role === "Doctor"
      ? ["records", "upload"]
      : []
  ), [role]);

  useEffect(() => {
    if (tabs.length === 0) {
      setTab("records");
      return;
    }
    if (!tabs.includes(tab)) {
      setTab(tabs[0]);
    }
  }, [role, tab, tabs]);

  return (
    <div className="app-shell">
      <div className="app-container">
        <header className="surface-card">
          <h1 className="text-2xl sm:text-3xl font-bold text-cyan-300 tracking-tight">
            🏥 MedChain
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-xl">
            Secure medical records with patient-controlled access.
          </p>

          <div className="mt-4">
            <ConnectWallet account={account} setAccount={setAccount} />
          </div>

          {account && (
            <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
              <span className="text-slate-400">Role</span>
              <span className="inline-flex items-center rounded-full border border-yellow-500/40 bg-yellow-500/10 px-3 py-1 font-semibold text-yellow-300">
                {loadingRole ? "Loading..." : role}
              </span>
            </div>
          )}

          {status && <p className="mt-3 muted-status">{status}</p>}
        </header>

        {account && role === "None" && <RegisterRole onRegistered={fetchRole} />}

        {account && role !== "None" && (
          <section className="surface-card space-y-5">
            <div className="flex flex-wrap gap-2 rounded-xl bg-slate-800/70 p-1.5 border border-slate-700/70">
              {tabs.map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`btn-base px-5 capitalize
                    ${tab === t
                      ? "bg-cyan-500 text-white"
                      : "text-slate-300 hover:bg-slate-700/80"}`}
                >
                  {t}
                </button>
              ))}
            </div>

            {tab === "records" && <ViewRecords account={account} role={role} />}
            {tab === "access" && <AccessControl account={account} />}
            {tab === "upload" && <UploadRecord />}
          </section>
        )}
      </div>
    </div>
  );
}