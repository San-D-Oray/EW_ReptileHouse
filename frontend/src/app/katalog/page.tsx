"use client";

import { useEffect, useState } from "react";
import FilterSidebar, { type CatalogFilters } from "@/components/product/FilterSidebar";
import ReptileCard from "@/components/product/ReptileCard";
import Notice from "@/components/ui/Notice";
import { getReptiles } from "@/services/reptileService";
import type { Reptile } from "@/types/reptile";

const initialFilters: CatalogFilters = {
  search: "",
  species: "ALL",
  careLevel: "ALL",
  status: "AVAILABLE",
  minPrice: "",
  maxPrice: ""
};

export default function CatalogPage() {
  const [filters, setFilters] = useState(initialFilters);
  const [reptiles, setReptiles] = useState<Reptile[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getReptiles(filters)
      .then((data) => {
        if (active) {
          setReptiles(data);
          setError("");
        }
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Katalog gagal dimuat.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [filters]);

  return (
    <main>
      <section className="page-hero">
        <div className="page-width">
          <div className="section-eyebrow">MEET YOUR NEXT COMPANION</div>
          <h1>Koleksi yang dirawat<br />dengan penuh perhatian.</h1>
          <p>Kenali setiap individu lewat detail spesies, morph, riwayat pakan, dan kebutuhan habitatnya. Pilih dengan tenang, rawat dengan ilmu.</p>
        </div>
      </section>
      <section className="catalog-section page-width">
        <FilterSidebar filters={filters} onChange={setFilters} />
        <p className="catalog-count">{loading ? "Memuat koleksi…" : `${reptiles.length} individu ditemukan`}</p>
        {error ? <Notice tone="error">{error}</Notice> : null}
        {reptiles.length ? (
          <div className="product-grid">
            {reptiles.map((reptile) => <ReptileCard key={reptile.id} reptile={reptile} />)}
          </div>
        ) : !loading && !error ? (
          <div className="empty-state">Belum ada individu yang cocok. Coba ubah filter pencarianmu.</div>
        ) : null}
      </section>
    </main>
  );
}
