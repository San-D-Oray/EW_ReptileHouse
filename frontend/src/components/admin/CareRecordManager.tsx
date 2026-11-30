"use client";

import { useState, type FormEvent } from "react";
import Notice from "@/components/ui/Notice";
import { apiRequest } from "@/services/apiClient";

interface CareRecord {
  id: string;
  type: string;
  notes: string;
  recordedAt: string;
}

interface CareRecordsResponse {
  data: CareRecord[];
}

export default function CareRecordManager({
  reptileId,
  token
}: {
  reptileId: string;
  token: string;
}) {
  const [records, setRecords] = useState<CareRecord[]>([]);
  const [type, setType] = useState("FEEDING");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadRecords() {
    setError("");
    try {
      const result = await apiRequest<CareRecordsResponse>(
        `/reptiles/${encodeURIComponent(reptileId)}/care-records`,
        {},
        token
      );
      setRecords(result.data);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Catatan perawatan gagal dimuat.");
    }
  }

  async function createRecord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await apiRequest(
        `/reptiles/${encodeURIComponent(reptileId)}/care-records`,
        { method: "POST", body: JSON.stringify({ type, notes }) },
        token
      );
      setNotes("");
      await loadRecords();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Catatan perawatan gagal disimpan.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <details className="care-record-manager" onToggle={(event) => {
      if (event.currentTarget.open) void loadRecords();
    }}>
      <summary>Riwayat perawatan internal</summary>
      {error ? <Notice tone="error">{error}</Notice> : null}
      {records.map((record) => (
        <p className="summary-note" key={record.id}>
          <strong>{record.type}</strong> · {new Date(record.recordedAt).toLocaleDateString("id-ID")} — {record.notes}
        </p>
      ))}
      <form className="form-stack" onSubmit={createRecord}>
        <label className="form-field">Jenis catatan<select value={type} onChange={(event) => setType(event.target.value)}><option value="FEEDING">Pakan</option><option value="SHEDDING">Shedding</option><option value="HEALTH">Kesehatan</option><option value="WEIGHT">Berat</option></select></label>
        <label className="form-field">Catatan<textarea required minLength={3} value={notes} onChange={(event) => setNotes(event.target.value)} /></label>
        <button className="button button-outline button-small" disabled={loading}>{loading ? "Menyimpan..." : "Simpan catatan internal"}</button>
      </form>
    </details>
  );
}
