"use client";

import Link from "next/link";
import { ArrowRight, Trash2 } from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { formatCurrency } from "@/utils/formatCurrency";

export default function CartPage() {
  const { items, ready, remove } = useCartStore();
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <main>
      <section className="page-hero"><div className="page-width"><div className="section-eyebrow">YOUR SHORTLIST</div><h1>Keranjang pilihanmu.</h1><p>Periksa kembali individu yang kamu pilih. Stok baru dikunci setelah reservasi berhasil dibuat saat checkout.</p></div></section>
      <div className="page-width cart-layout">
        <div className="cart-list">
          {!ready ? <div className="loading-panel">Memuat keranjang…</div> : null}
          {ready && !items.length ? <div className="empty-state">Keranjangmu masih kosong.<br /><Link className="underlined-link" href="/katalog">Lihat katalog <ArrowRight size={14} /></Link></div> : null}
          {items.map((item) => (
            <article className="cart-item" key={`${item.type}-${item.productId}`}>
              {item.type === "REPTILE" ? <Link href={`/katalog/${item.slug}`}><img src={item.imageUrl} alt={item.name} onError={(event) => { event.currentTarget.src = "/images/placeholders/reptile.svg"; }} /></Link> : <img src={item.imageUrl} alt={item.name} onError={(event) => { event.currentTarget.src = "/images/placeholders/reptile.svg"; }} />}
              <div><h2>{item.name}</h2><p>{item.type === "REPTILE" ? "Individu unik · captive-bred" : `Perlengkapan · jumlah ${item.quantity}`}</p><strong>{formatCurrency(item.price * item.quantity)}</strong></div>
              <button className="text-button" type="button" aria-label={`Hapus ${item.name}`} onClick={() => remove(item.type, item.productId)}><Trash2 size={17} /></button>
            </article>
          ))}
        </div>
        {items.length > 0 ? <aside className="summary-card"><h2>Ringkasan pilihan</h2><div className="summary-line"><span>{items.length} jenis produk · {items.reduce((count, item) => count + item.quantity, 0)} unit</span><strong>{formatCurrency(total)}</strong></div><div className="summary-line summary-total"><span>Subtotal</span><strong>{formatCurrency(total)}</strong></div><p className="summary-note">Biaya pengiriman dikonfirmasi admin setelah rute dan kondisi pengiriman diverifikasi.</p><Link className="button button-dark" href="/checkout">Lanjut ke checkout <ArrowRight size={16} /></Link></aside> : null}
      </div>
    </main>
  );
}
