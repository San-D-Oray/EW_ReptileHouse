"use client";

import Link from "next/link";
import { useState } from "react";

const essentials = [
  { id: "enclosure", label: "Kandang / enclosure sesuai ukuran minimum spesies." },
  {
    id: "heatingHumidity",
    label: "Termometer / hygrometer dan pengatur suhu atau kelembapan yang sesuai."
  },
  {
    id: "supplement",
    label: "Suplemen dan kalsium sesuai kebutuhan spesies."
  }
] as const;

type EssentialId = (typeof essentials)[number]["id"];

export default function HusbandryChecklist({
  onReadinessChange
}: {
  onReadinessChange: (ready: boolean) => void;
}) {
  const [checked, setChecked] = useState<Record<EssentialId, boolean>>({
    enclosure: false,
    heatingHumidity: false,
    supplement: false
  });

  function updateReadiness(id: EssentialId, value: boolean) {
    const updated = { ...checked, [id]: value };
    setChecked(updated);
    onReadinessChange(essentials.every((item) => updated[item.id]));
  }

  return (
    <fieldset className="readiness-checklist">
      <legend>Kesiapan perlengkapan kandang</legend>
      <p className="summary-note">
        Centang setiap kebutuhan yang sudah tersedia dan siap digunakan sebelum
        reservasi satwa.
      </p>
      {essentials.map((item) => (
        <label className="readiness-item" key={item.id}>
          <input
            type="checkbox"
            checked={checked[item.id]}
            onChange={(event) => updateReadiness(item.id, event.target.checked)}
          />
          <span>{item.label}</span>
        </label>
      ))}
      <p className="summary-note">
        Perlengkapan dapat dilihat di <Link href="/perlengkapan">katalog perlengkapan</Link>.
        Pesanan perlengkapan dibuat terpisah dari pengiriman satwa.
      </p>
    </fieldset>
  );
}
