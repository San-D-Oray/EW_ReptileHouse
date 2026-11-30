"use client";

import Link from "next/link";
import { ArrowLeft, Check, ShoppingBag } from "lucide-react";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import CareSheetBox from "@/components/product/CareSheetBox";
import ReptileSpecsTable from "@/components/product/ReptileSpecsTable";
import Notice from "@/components/ui/Notice";
import { useCartStore } from "@/store/useCartStore";
import { getReptile } from "@/services/reptileService";
import { formatCurrency } from "@/utils/formatCurrency";
import type { Reptile } from "@/types/reptile";

export default function ReptileDetailPage() {
  const params = useParams<{ slug: string }>();
  const [reptile, setReptile] = useState<Reptile | null>(null);
  const [error, setError] = useState("");
  const [added, setAdded] = useState(false);
  const { add } = useCartStore();

  useEffect(() => {
    getReptile(params.slug)
      .then(setReptile)
      .catch((reason: unknown) =>
        setError(reason instanceof Error ? reason.message : "Detail produk gagal dimuat.")
      );
  }, [params.slug]);

  if (error) {
    return <main className="page-width" style={{ paddingBlock: 70 }}><Notice tone="error">{error}</Notice><Link className="underlined-link" href="/katalog"><ArrowLeft size={15} /> Kembali ke katalog</Link></main>;
  }
  if (!reptile) return <main className="page-width loading-panel" style={{ marginBlock: 70 }}>Memuat detail reptil…</main>;

  const available = reptile.status === "AVAILABLE" && reptile.captiveBred;
  function addToCart() {
    add({
      type: "REPTILE",
      productId: reptile!.id,
      quantity: 1,
      slug: reptile!.slug,
      name: reptile!.name,
      imageUrl: reptile!.imageUrl,
      price: reptile!.price
    });
    setAdded(true);
  }

  return (
    <main className="page-width">
      <div className="product-detail">
        <div>
          <img className="detail-image" src={reptile.imageUrl} alt={reptile.name} onError={(event) => { event.currentTarget.src = "/images/placeholders/reptile.svg"; }} />
          <CareSheetBox reptile={reptile} />
        </div>
        <div className="detail-info">
          <div className="breadcrumbs"><Link href="/katalog">Katalog</Link><span>/</span><span>{reptile.species}</span></div>
          <div className="section-eyebrow">{reptile.code} · {reptile.captiveBred ? "CAPTIVE-BRED" : "ORIGIN UNVERIFIED"}</div>
          <h1>{reptile.name}</h1>
          <p>{reptile.description}</p>
          <strong className="detail-price">{formatCurrency(reptile.price)}</strong>
          <div className="stock-pill" style={{ position: "static", width: "fit-content" }}>
            <span className="status-dot" />{available ? "Tersedia untuk reservasi" : !reptile.captiveBred ? "Asal-usul belum diverifikasi" : reptile.status === "SOLD" ? "Sudah terjual" : "Sedang direservasi"}
          </div>
          <ReptileSpecsTable reptile={reptile} />
          <div className="detail-actions">
            <button className="button button-dark" type="button" disabled={!available} onClick={addToCart}>
              {added ? <><Check size={17} /> Ditambahkan</> : <><ShoppingBag size={17} /> Tambah ke keranjang</>}
            </button>
            <Link className="button button-outline" href="/care-guide">Baca care guide</Link>
          </div>
          {added ? <Notice tone="success">Produk ditambahkan. Reservasi belum dibuat sampai checkout selesai.</Notice> : null}
          <p className="summary-note">Stok hewan bersifat individual. Status tersedia dikunci selama 2 jam setelah pesanan dibuat. Kebutuhan perawatan bukan pengganti konsultasi dokter hewan.</p>
        </div>
      </div>
    </main>
  );
}
