import { Droplets, Ruler, ThermometerSun } from "lucide-react";
import Link from "next/link";
import type { Reptile } from "@/types/reptile";

export default function CareSheetBox({ reptile }: { reptile: Reptile }) {
  return (
    <section className="care-sheet">
      <div className="section-eyebrow">SEBELUM MEMBAWA PULANG</div>
      <h2>Habitat yang tepat itu penting.</h2>
      <div className="care-sheet-grid">
        <div><ThermometerSun /><span><small>Suhu ideal</small><strong>{reptile.tempRange}</strong></span></div>
        <div><Droplets /><span><small>Kelembapan</small><strong>{reptile.humidity}</strong></span></div>
        <div><Ruler /><span><small>Ukuran kandang</small><strong>{reptile.enclosureSize}</strong></span></div>
      </div>
      <p>Parameter dapat berbeda menurut umur dan kondisi individu. Konsultasikan care guide spesifik sebelum menyiapkan habitat.</p>
      <Link className="underlined-link" href="/perlengkapan">Lihat perlengkapan habitat <span aria-hidden="true">→</span></Link>
    </section>
  );
}
