"use client";

import { useEffect, useState } from "react";
import EquipmentCard from "@/components/product/EquipmentCard";
import Notice from "@/components/ui/Notice";
import { getEquipment } from "@/services/reptileService";
import type { Equipment } from "@/types/equipment";

export default function EquipmentPage() {
  const [items, setItems] = useState<Equipment[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    getEquipment()
      .then(setItems)
      .catch((reason: unknown) =>
        setError(reason instanceof Error ? reason.message : "Perlengkapan gagal dimuat.")
      );
  }, []);

  return (
    <main>
      <section className="page-hero"><div className="page-width"><div className="section-eyebrow">KEEPER ESSENTIALS</div><h1>Habitat dimulai<br />dari perlengkapan tepat.</h1><p>Peralatan pilihan untuk membantu menyiapkan habitat dan rutinitas perawatan. Selalu pastikan ukuran dan spesifikasinya sesuai spesies reptilmu.</p></div></section>
      <section className="page-width catalog-section">
        {error ? <Notice tone="error">{error}</Notice> : null}
        {items.length ? <div className="product-grid">{items.map((item) => <EquipmentCard key={item.id} equipment={item} />)}</div> : !error ? <div className="loading-panel">Menyiapkan perlengkapan…</div> : null}
      </section>
    </main>
  );
}
