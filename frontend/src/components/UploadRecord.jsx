import { useState } from "react";
import { getContract } from "../utils/contract";
import { uploadToIPFS } from "../utils/ipfs";
import { friendlyError, isValidAddress } from "../utils/ui";

export default function UploadRecord() {
  const [patient, setPatient] = useState("");
  const [desc,    setDesc]    = useState("");
  const [file,    setFile]    = useState(null);
  const [status,  setStatus]  = useState("");
  const [loading, setLoading] = useState(false);
  const [fileInputKey, setFileInputKey] = useState(0);

  async function handleUpload() {
    const patientAddress = patient.trim();
    const description = desc.trim();

    if (!file || !patientAddress || !description) {
      setStatus("❌ Fill all fields before upload.");
      return;
    }
    if (!isValidAddress(patientAddress)) {
      setStatus("❌ Enter a valid patient wallet address.");
      return;
    }

    try {
      setLoading(true);
      setStatus("⏳ Uploading to IPFS...");
      const cid = await uploadToIPFS(file);
      setStatus("⏳ Storing on blockchain...");
      const contract = await getContract();
      const tx = await contract.addRecord(patientAddress, cid, description);
      await tx.wait();
      setStatus("✅ Done! CID: " + cid);
      setFile(null);
      setDesc("");
      setPatient("");
      setFileInputKey((k) => k + 1);
    } catch (e) {
      setStatus("❌ " + friendlyError(e));
    } finally {
      setLoading(false);
    }
  }

  const canSubmit = Boolean(file) && isValidAddress(patient.trim()) && desc.trim().length > 0 && !loading;

  return (
    <div className="surface-card space-y-4">
      <h2 className="section-title">Upload Medical Record</h2>
      <input className="input-field"
        placeholder="Patient wallet address (0x...)"
        value={patient} onChange={e => setPatient(e.target.value)} />
      <input className="input-field"
        placeholder="Description (e.g. Blood Test Report)"
        value={desc} onChange={e => setDesc(e.target.value)} />
      <input key={fileInputKey} type="file" accept=".pdf,.png,.jpg,.jpeg"
        onChange={e => setFile(e.target.files[0])}
        className="text-sm text-slate-300" />
      {file && <p className="text-xs text-slate-400">Selected: {file.name}</p>}
      <button onClick={handleUpload} disabled={!canSubmit}
        className="btn-positive px-5">
        {loading ? "Processing..." : "Upload Record"}
      </button>
      {status && <p className="text-sm text-yellow-300 break-all">{status}</p>}
    </div>
  );
}