"use client";

import { Search } from "lucide-react";

export interface CatalogFilters {
  search: string;
  species: string;
  careLevel: string;
  status: string;
  minPrice: string;
  maxPrice: string;
}

interface FilterSidebarProps {
  filters: CatalogFilters;
  onChange: (filters: CatalogFilters) => void;
}

const speciesOptions = ["ALL", "Leopard Gecko", "Ball Python", "Bearded Dragon"];

export default function FilterSidebar({ filters, onChange }: FilterSidebarProps) {
  function update(key: keyof CatalogFilters, value: string) {
    onChange({ ...filters, [key]: value });
  }

  return (
    <div className="catalog-toolbar">
      <label className="search-field">
        <Search size={16} />
        <input
          aria-label="Cari nama, spesies, atau morph"
          placeholder="Cari nama, spesies, morph…"
          value={filters.search}
          onChange={(event) => update("search", event.target.value)}
        />
      </label>
      <div className="filter-row">
        {speciesOptions.map((species) => (
          <button
            className={filters.species === species ? "filter-chip filter-chip-active" : "filter-chip"}
            key={species}
            type="button"
            onClick={() => update("species", species)}
          >
            {species === "ALL" ? "Semua spesies" : species}
          </button>
        ))}
        <select
          className="filter-chip"
          aria-label="Tingkat perawatan"
          value={filters.careLevel}
          onChange={(event) => update("careLevel", event.target.value)}
        >
          <option value="ALL">Semua tingkat</option>
          <option value="Beginner">Pemula</option>
          <option value="Intermediate">Menengah</option>
          <option value="Advanced">Lanjutan</option>
        </select>
        <select
          className="filter-chip"
          aria-label="Ketersediaan"
          value={filters.status}
          onChange={(event) => update("status", event.target.value)}
        >
          <option value="ALL">Semua status</option>
          <option value="AVAILABLE">Tersedia</option>
          <option value="RESERVED">Direservasi</option>
          <option value="SOLD">Terjual</option>
        </select>
        <input
          className="filter-chip filter-price"
          aria-label="Harga minimum"
          type="number"
          min="0"
          placeholder="Harga min"
          value={filters.minPrice}
          onChange={(event) => update("minPrice", event.target.value)}
        />
        <input
          className="filter-chip filter-price"
          aria-label="Harga maksimum"
          type="number"
          min="0"
          placeholder="Harga maks"
          value={filters.maxPrice}
          onChange={(event) => update("maxPrice", event.target.value)}
        />
      </div>
    </div>
  );
}
