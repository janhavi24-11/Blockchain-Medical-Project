import { useState } from "react";
import { getContract } from "../utils/contract";
import { getIPFSUrl } from "../utils/ipfs";
import { friendlyError, isValidAddress, shortAddress } from "../utils/ui";

export default function ViewRecords({ account, role }) {
  const [records, setRecords] = useState([]);
  const [target,  setTarget]  = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");

  async function fetchRecords() {
    const addr = role === "Patient" ? account : target.trim();
    if (!isValidAddress(addr)) {
      setStatus("❌ Enter a valid patient wallet address.");
      return;
    }

    try {
      setLoading(true);
      setStatus("Fetching records from blockchain...");
      const contract = await getContract();
      const data  = await contract.getRecords(addr);
      setRecords(data.map(r => ({
        ipfsHash:    r.ipfsHash,
        uploadedBy:  r.uploadedBy,
        timestamp:   Number(r.timestamp),
        description: r.description,
      })));
      setStatus(`✅ Loaded ${data.length} record${data.length === 1 ? "" : "s"}.`);
    } catch (e) {
      setStatus(`❌ ${friendlyError(e)}`);
    }
    finally { setLoading(false); }
  }

  const canFetch = role === "Patient" || isValidAddress(target.trim());

  return (
    <div className="surface-card space-y-4">
      <h2 className="section-title">Medical Records</h2>
      {role === "Doctor" && (
        <input className="input-field"
          placeholder="Enter patient wallet address"
          value={target} onChange={e => setTarget(e.target.value)} />
      )}
      <button onClick={fetchRecords} disabled={loading || !canFetch}
        className="btn-primary">
        {loading ? "Loading..." : "Fetch Records"}
      </button>
      {status && <p className="muted-status">{status}</p>}
      {records.length === 0 && !loading && (
        <p className="text-slate-500 text-sm">No records found.</p>
      )}
      {records.map((rec, i) => (
        <div key={i} className="rounded-xl border border-slate-700/80 bg-slate-800/80 p-4 space-y-2 text-sm">
          <p className="font-semibold text-white text-base">{rec.description}</p>
          <p className="text-slate-400">
            By: <span className="font-mono text-xs">{shortAddress(rec.uploadedBy)}</span>
          </p>
          <p className="text-slate-400">
            Date: {new Date(rec.timestamp * 1000).toLocaleString()}
          </p>
          <a href={getIPFSUrl(rec.ipfsHash)} target="_blank" rel="noreferrer"
            className="text-cyan-400 hover:underline break-all">
            📄 View File (IPFS)
          </a>
        </div>
      ))}
    </div>
  );
}