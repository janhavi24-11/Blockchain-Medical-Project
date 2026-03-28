import { useState } from "react";
import { getContract } from "../utils/contract";
import { friendlyError } from "../utils/ui";

export default function RegisterRole({ onRegistered }) {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");

  async function register(roleNum) {
    try {
      setLoading(true);
      setStatus("Submitting role registration...");
      const contract = await getContract();
      const tx = await contract.registerRole(roleNum);
      await tx.wait();
      setStatus("✅ Role registered successfully.");
      onRegistered();
    } catch (e) {
      setStatus(`❌ ${friendlyError(e)}`);
    }
    finally { setLoading(false); }
  }

  return (
    <div className="surface-card">
      <h2 className="section-title mb-2">Register Your Role</h2>
      <p className="section-subtitle mb-5">
        Choose once — stored permanently on blockchain.
      </p>
      <div className="flex flex-wrap gap-3">
        <button onClick={() => register(1)} disabled={loading}
          className="btn-base bg-blue-600 text-white hover:bg-blue-500 px-6">
          I'm a Patient
        </button>
        <button onClick={() => register(2)} disabled={loading}
          className="btn-base bg-purple-600 text-white hover:bg-purple-500 px-6">
          I'm a Doctor
        </button>
      </div>
      {status && <p className="muted-status mt-3">{status}</p>}
    </div>
  );
}
