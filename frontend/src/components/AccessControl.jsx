import { useState } from "react";
import { getContract } from "../utils/contract";
import { friendlyError, isValidAddress } from "../utils/ui";

export default function AccessControl({ account }) {
  const [doctor, setDoctor] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  function getDoctorAddress() {
    const trimmed = doctor.trim();
    if (!isValidAddress(trimmed)) {
      setStatus("❌ Enter a valid doctor wallet address.");
      return null;
    }
    return trimmed;
  }

  async function grant() {
    const doctorAddress = getDoctorAddress();
    if (!doctorAddress) return;

    try {
      setLoading(true);
      setStatus("Granting access...");
      const c = await getContract();
      const tx = await c.grantAccess(doctorAddress);
      await tx.wait();
      setStatus("✅ Access granted to " + doctorAddress);
    } catch (e) {
      setStatus("❌ " + friendlyError(e));
    } finally {
      setLoading(false);
    }
  }

  async function revoke() {
    const doctorAddress = getDoctorAddress();
    if (!doctorAddress) return;

    try {
      setLoading(true);
      setStatus("Revoking access...");
      const c = await getContract();
      const tx = await c.revokeAccess(doctorAddress);
      await tx.wait();
      setStatus("🚫 Access revoked for " + doctorAddress);
    } catch (e) {
      setStatus("❌ " + friendlyError(e));
    } finally {
      setLoading(false);
    }
  }

  async function check() {
    const doctorAddress = getDoctorAddress();
    if (!doctorAddress) return;

    try {
      setLoading(true);
      setStatus("Checking access...");
      const c = await getContract();
      const has = await c.checkAccess(account, doctorAddress);
      setStatus(has ? "✅ Doctor HAS access" : "🚫 Doctor does NOT have access");
    } catch (e) {
      setStatus("❌ " + friendlyError(e));
    } finally {
      setLoading(false);
    }
  }

  const canSubmit = isValidAddress(doctor.trim()) && !loading;

  return (
    <div className="surface-card space-y-4">
      <h2 className="section-title">Manage Doctor Access</h2>
      <p className="section-subtitle">You control who can view your records.</p>
      <input className="input-field"
        placeholder="Doctor wallet address (0x...)"
        value={doctor} onChange={e => setDoctor(e.target.value)} />
      <div className="flex gap-3 flex-wrap">
        <button onClick={grant} disabled={!canSubmit}
          className="btn-positive">
          Grant Access
        </button>
        <button onClick={revoke} disabled={!canSubmit}
          className="btn-danger">
          Revoke Access
        </button>
        <button onClick={check} disabled={!canSubmit}
          className="btn-warning">
          Check Access
        </button>
      </div>
      {status && <p className="muted-status">{status}</p>}
    </div>
  );
}