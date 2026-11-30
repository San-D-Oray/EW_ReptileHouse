"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Notice from "@/components/ui/Notice";
import {
  getAdminCareGuides,
  saveCareGuide,
  setCareGuidePublished
} from "@/services/reptileService";
import { useAuthStore } from "@/store/useAuthStore";
import type { CareGuide } from "@/types/reptile";

const initialForm = {
  slug: "",
  title: "",
  category: "",
  excerpt: "",
  content: "",
  readMinutes: "5"
};

export default function AdminEducationPage() {
  const { session } = useAuthStore();
  const [guides, setGuides] = useState<CareGuide[]>([]);
  const [values, setValues] = useState(initialForm);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const refresh = useCallback(async () => {
    if (!session) return;
    try {
      setGuides(await getAdminCareGuides(session.token));
      setError("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Konten gagal dimuat.");
    }
  }, [session]);

  useEffect(() => { void refresh(); }, [refresh]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session) return;
    setError("");
    setMessage("");
    try {
      await saveCareGuide(session.token, {
        ...values,
        readMinutes: Number(values.readMinutes)
      });
      setValues(initialForm);
      setMessage("Care guide berhasil dibuat dan dipublikasikan.");
      await refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Care guide gagal disimpan.");
    }
  }

  async function togglePublished(guide: CareGuide) {
    if (!session) return;
    try {
      await setCareGuidePublished(session.token, guide.id, !guide.published);
      await refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Status publikasi gagal diubah.");
    }
  }

  return (
    <div className="admin-grid">
      <section className="admin-panel admin-wide">
        <h2>Tulis care guide</h2>
        <p className="summary-note">Pastikan panduan akurat, menyebut kebutuhan spesifik spesies, dan tidak menggantikan pemeriksaan dokter hewan.</p>
        {error ? <Notice tone="error">{error}</Notice> : null}
        {message ? <Notice tone="success">{message}</Notice> : null}
        <form className="form-stack" onSubmit={submit}>
          <div className="admin-grid" style={{ padding: 0 }}>
            <label className="form-field">Slug<input required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value={values.slug} onChange={(event) => setValues({ ...values, slug: event.target.value })} /></label>
            <label className="form-field">Judul<input required value={values.title} onChange={(event) => setValues({ ...values, title: event.target.value })} /></label>
            <label className="form-field">Kategori<input required value={values.category} onChange={(event) => setValues({ ...values, category: event.target.value })} /></label>
            <label className="form-field">Estimasi baca (menit)<input type="number" min="1" max="60" required value={values.readMinutes} onChange={(event) => setValues({ ...values, readMinutes: event.target.value })} /></label>
            <label className="form-field">Ringkasan<input required value={values.excerpt} onChange={(event) => setValues({ ...values, excerpt: event.target.value })} /></label>
            <label className="form-field">Isi panduan<textarea required minLength={40} value={values.content} onChange={(event) => setValues({ ...values, content: event.target.value })} /></label>
          </div>
          <button className="button button-dark">Terbitkan care guide</button>
        </form>
      </section>
      <section className="admin-panel admin-wide">
        <h2>Semua care guide</h2>
        {guides.map((guide) => (
          <div className="admin-order-row" key={guide.id}>
            <div><strong>{guide.title}</strong><p>{guide.category} · {guide.readMinutes} menit baca</p><p>{guide.excerpt}</p></div>
            <button className="button button-outline button-small" type="button" onClick={() => void togglePublished(guide)}>{guide.published ? "Sembunyikan" : "Publikasikan"}</button>
          </div>
        ))}
      </section>
    </div>
  );
}
