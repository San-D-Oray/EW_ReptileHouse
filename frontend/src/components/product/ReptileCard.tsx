import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import type { Reptile } from "@/types/reptile";
import { formatCurrency } from "@/utils/formatCurrency";

export default function ReptileCard({ reptile }: { reptile: Reptile }) {
  const available = reptile.status === "AVAILABLE" && reptile.captiveBred;

  return (
    <article className="product-card">
      <Link className="product-image-wrap" href={`/katalog/${reptile.slug}`}>
        <img className="product-image" src={reptile.imageUrl} alt={reptile.name} loading="lazy" onError={(event) => { event.currentTarget.src = "/images/placeholders/reptile.svg"; }} />
        <span className={`stock-pill ${available ? "stock-available" : "stock-unavailable"}`}>
          <span className="status-dot" />
          {available ? "Siap diadopsi" : !reptile.captiveBred ? "Asal-usul belum terverifikasi" : reptile.status === "SOLD" ? "Terjual" : "Direservasi"}
        </span>
        {reptile.featured && <span className="featured-pill"><Sparkles size={12} /> Pilihan keeper</span>}
      </Link>
      <div className="product-content">
        <div className="product-kicker">{reptile.species}<span>•</span>{reptile.sex}</div>
        <Link className="product-name" href={`/katalog/${reptile.slug}`}>{reptile.name}</Link>
        <p className="product-morph">{reptile.morph} morph · {reptile.careLevel}</p>
        <div className="product-bottom">
          <div>
            <small>Harga</small>
            <strong>{formatCurrency(reptile.price)}</strong>
          </div>
          <Link className="round-arrow" href={`/katalog/${reptile.slug}`} aria-label={`Lihat ${reptile.name}`}>
            <ArrowUpRight size={19} />
          </Link>
        </div>
      </div>
    </article>
  );
}
