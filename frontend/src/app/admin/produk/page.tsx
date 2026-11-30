"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Notice from "@/components/ui/Notice";
import CareRecordManager from "@/components/admin/CareRecordManager";
import { apiRequest } from "@/services/apiClient";
import { getEquipment, getReptiles, updateReptile } from "@/services/reptileService";
import { useAuthStore } from "@/store/useAuthStore";
import type { Reptile } from "@/types/reptile";
import type { Equipment } from "@/types/equipment";

const blank = {
  code: "", slug: "", name: "", species: "", morph: "", sex: "Unsexed",
  price: "", imageUrl: "", description: "", feedingStatus: "",
  tempRange: "", humidity: "", enclosureSize: "", careLevel: "Beginner",
  dob: "", weightGrams: ""
};

const blankEquipment = {
  slug: "", name: "", category: "Habitat", description: "",
  price: "", stock: "", imageUrl: ""
};

export default function AdminProductsPage() {
  const { session } = useAuthStore();
  const [values, setValues] = useState(blank);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [reptiles, setReptiles] = useState<Reptile[]>([]);
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [equipmentStock, setEquipmentStock] = useState<Record<string, string>>({});
  const [equipmentValues, setEquipmentValues] = useState(blankEquipment);

  const refresh = useCallback(async () => {
    try {
      const [reptileData, equipmentData] = await Promise.all([getReptiles(), getEquipment()]);
      setReptiles(reptileData);
      setEquipment(equipmentData);
      setEquipmentStock(Object.fromEntries(equipmentData.map((item) => [item.id, String(item.stock)])));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Inventaris gagal dimuat.");
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  function update(key: keyof typeof blank, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session) return;
    setError("");
    setMessage("");
    setLoading(true);
    try {
      await apiRequest("/reptiles", {
        method: "POST",
        body: JSON.stringify({
          ...values,
          price: Number(values.price),
          dob: values.dob || null,
          weightGrams: values.weightGrams ? Number(values.weightGrams) : null,
          captiveBred: true
        })
      }, session.token);
      setMessage("Individu berhasil ditambahkan.");
      setValues(blank);
      await refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Produk gagal disimpan.");
    } finally {
      setLoading(false);
    }
  }

  async function changeStatus(reptile: Reptile, status: string) {
    if (!session) return;
    try {
      await updateReptile(session.token, reptile.id, { status });
      setMessage(`Status ${reptile.name} berhasil diperbarui.`);
      await refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Status produk gagal diperbarui.");
    }
  }

  async function saveEquipmentStock(item: Equipment) {
    if (!session) return;
    const stock = Number(equipmentStock[item.id]);
    if (!Number.isInteger(stock) || stock < 0) {
      setError("Stok perlengkapan harus berupa bilangan bulat nol atau lebih.");
      return;
    }
    try {
      await apiRequest(`/equipment/${encodeURIComponent(item.id)}`, {
        method: "PATCH",
        body: JSON.stringify({ stock })
      }, session.token);
      setMessage(`Stok ${item.name} berhasil diperbarui.`);
      await refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Stok perlengkapan gagal diperbarui.");
    }
  }

  async function createEquipment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session) return;
    setError("");
    setMessage("");
    try {
      await apiRequest("/equipment", {
        method: "POST",
        body: JSON.stringify({
          ...equipmentValues,
          price: Number(equipmentValues.price),
          stock: Number(equipmentValues.stock)
        })
      }, session.token);
      setEquipmentValues(blankEquipment);
      setMessage("Perlengkapan berhasil ditambahkan.");
      await refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Perlengkapan gagal disimpan.");
    }
  }

  return (
    <div className="admin-grid">
      <section className="admin-panel admin-wide">
        <h2>Inventaris individu</h2>
        {error ? <Notice tone="error">{error}</Notice> : null}
        {reptiles.map((reptile) => (
          <div className="admin-order-row" key={reptile.id}>
            <div><strong>{reptile.name}</strong><p>{reptile.code} · {reptile.morph}</p>{session ? <CareRecordManager reptileId={reptile.id} token={session.token} /> : null}</div>
            <select aria-label={`Status ${reptile.name}`} value={reptile.status} onChange={(event) => void changeStatus(reptile, event.target.value)}>
              <option value="AVAILABLE">Tersedia</option>
              {reptile.status === "RESERVED" ? <option value="RESERVED" disabled>Direservasi (otomatis)</option> : null}
              <option value="SOLD">Terjual</option>
            </select>
          </div>
        ))}
      </section>
      <section className="admin-panel admin-wide">
        <h2>Stok perlengkapan</h2>
        {equipment.map((item) => (
          <div className="admin-order-row" key={item.id}>
            <div><strong>{item.name}</strong><p>{item.category} · {item.stock} unit</p></div>
            <div style={{ display: "flex", gap: 8 }}>
              <input aria-label={`Stok ${item.name}`} type="number" min="0" value={equipmentStock[item.id] ?? item.stock} onChange={(event) => setEquipmentStock((current) => ({ ...current, [item.id]: event.target.value }))} style={{ width: 82, border: "1px solid #e5e6dd", padding: 8 }} />
              <button className="button button-outline button-small" type="button" onClick={() => void saveEquipmentStock(item)}>Simpan</button>
            </div>
          </div>
        ))}
      </section>
      <section className="admin-panel admin-wide">
        <h2>Tambah perlengkapan</h2>
        <form className="admin-grid" style={{ padding: 0 }} onSubmit={createEquipment}>
          <label className="form-field">Slug<input required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value={equipmentValues.slug} onChange={(event) => setEquipmentValues({ ...equipmentValues, slug: event.target.value })} /></label>
          <label className="form-field">Nama<input required value={equipmentValues.name} onChange={(event) => setEquipmentValues({ ...equipmentValues, name: event.target.value })} /></label>
          <label className="form-field">Kategori<input required value={equipmentValues.category} onChange={(event) => setEquipmentValues({ ...equipmentValues, category: event.target.value })} /></label>
          <label className="form-field">Harga<input type="number" min="0" required value={equipmentValues.price} onChange={(event) => setEquipmentValues({ ...equipmentValues, price: event.target.value })} /></label>
          <label className="form-field">Stok awal<input type="number" min="0" required value={equipmentValues.stock} onChange={(event) => setEquipmentValues({ ...equipmentValues, stock: event.target.value })} /></label>
          <label className="form-field">URL gambar<input type="url" required value={equipmentValues.imageUrl} onChange={(event) => setEquipmentValues({ ...equipmentValues, imageUrl: event.target.value })} /></label>
          <label className="form-field">Deskripsi<textarea required value={equipmentValues.description} onChange={(event) => setEquipmentValues({ ...equipmentValues, description: event.target.value })} /></label>
          <button className="button button-dark">Simpan perlengkapan</button>
        </form>
      </section>
      <section className="admin-panel admin-wide">
        <h2>Tambah individu reptil</h2>
        <p className="summary-note">Setiap hewan dikelola sebagai individu unik. Gunakan foto asli dan detail perawatan yang sudah diverifikasi.</p>
        {error ? <Notice tone="error">{error}</Notice> : null}
        {message ? <Notice tone="success">{message}</Notice> : null}
        <form className="form-stack" onSubmit={submit}>
          <div className="admin-grid" style={{ padding: 0 }}>
            <label className="form-field">Kode unik<input required value={values.code} onChange={(event) => update("code", event.target.value)} placeholder="REP-GEC-004" /></label>
            <label className="form-field">Slug URL<input required value={values.slug} onChange={(event) => update("slug", event.target.value)} placeholder="leopard-gecko-tangerine" /></label>
            <label className="form-field">Nama<input required value={values.name} onChange={(event) => update("name", event.target.value)} /></label>
            <label className="form-field">Spesies<input required value={values.species} onChange={(event) => update("species", event.target.value)} /></label>
            <label className="form-field">Morph<input required value={values.morph} onChange={(event) => update("morph", event.target.value)} /></label>
            <label className="form-field">Jenis kelamin<select value={values.sex} onChange={(event) => update("sex", event.target.value)}><option>Unsexed</option><option>Male</option><option>Female</option></select></label>
            <label className="form-field">Tanggal lahir / menetas<input type="date" value={values.dob} onChange={(event) => update("dob", event.target.value)} /></label>
            <label className="form-field">Berat (gram)<input type="number" min="0" value={values.weightGrams} onChange={(event) => update("weightGrams", event.target.value)} /></label>
            <label className="form-field">Harga (Rupiah)<input type="number" min="0" required value={values.price} onChange={(event) => update("price", event.target.value)} /></label>
            <label className="form-field">Tingkat perawatan<select value={values.careLevel} onChange={(event) => update("careLevel", event.target.value)}><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></label>
            <label className="form-field">URL gambar<input type="url" required value={values.imageUrl} onChange={(event) => update("imageUrl", event.target.value)} /></label>
            <label className="form-field">Status makan<input required value={values.feedingStatus} onChange={(event) => update("feedingStatus", event.target.value)} /></label>
            <label className="form-field">Suhu ideal<input required value={values.tempRange} onChange={(event) => update("tempRange", event.target.value)} /></label>
            <label className="form-field">Kelembapan<input required value={values.humidity} onChange={(event) => update("humidity", event.target.value)} /></label>
            <label className="form-field">Ukuran kandang<input required value={values.enclosureSize} onChange={(event) => update("enclosureSize", event.target.value)} /></label>
            <label className="form-field">Deskripsi<textarea required value={values.description} onChange={(event) => update("description", event.target.value)} /></label>
            <label className="lag-agreement"><input type="checkbox" required /><span><strong>Saya telah memverifikasi hewan ini captive-bred</strong><small>Pastikan asal-usul dan dokumen terkait diverifikasi sebelum produk dipublikasikan.</small></span></label>
          </div>
          <button className="button button-dark" disabled={loading}>{loading ? "Menyimpan..." : "Simpan individu"}</button>
        </form>
      </section>
    </div>
  );
}
