"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import HusbandryChecklist from "@/components/checkout/HusbandryChecklist";
import LagAgreementModal from "@/components/checkout/LagAgreementModal";
import ShippingSelector from "@/components/checkout/ShippingSelector";
import Notice from "@/components/ui/Notice";
import { createOrder } from "@/services/orderService";
import { useAuthStore } from "@/store/useAuthStore";
import { useCartStore } from "@/store/useCartStore";
import { formatCurrency } from "@/utils/formatCurrency";
import type { Order } from "@/types/order";

export default function CheckoutPage() {
  const router = useRouter();
  const { session, ready: authReady } = useAuthStore();
  const { items, ready: cartReady, removeMany } = useCartStore();
  const [address, setAddress] = useState("");
  const [shippingType, setShippingType] = useState<"LIVE_ANIMAL" | "STANDARD" | "PICKUP">("LIVE_ANIMAL");
  const [lagAccepted, setLagAccepted] = useState(false);
  const [careSetupConfirmed, setCareSetupConfirmed] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  const [checkoutMode, setCheckoutMode] = useState<"ALL" | "REPTILE" | "EQUIPMENT">("ALL");
  const hasMixedShipment =
    items.some((item) => item.type === "REPTILE") &&
    items.some((item) => item.type === "EQUIPMENT");
  const itemsToCheckout =
    hasMixedShipment && checkoutMode !== "ALL"
      ? items.filter((item) => item.type === checkoutMode)
      : items;
  const hasLiveAnimals = itemsToCheckout.some((item) => item.type === "REPTILE");
  const effectiveShippingType =
    hasLiveAnimals && shippingType === "STANDARD"
      ? "LIVE_ANIMAL"
      : !hasLiveAnimals && shippingType === "LIVE_ANIMAL"
        ? "STANDARD"
        : shippingType;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session) {
      router.push("/auth/login?next=/checkout");
      return;
    }
    if (effectiveShippingType === "LIVE_ANIMAL" && !lagAccepted) {
      setError("Persetujuan Live Arrival Guarantee diperlukan untuk pengiriman satwa hidup.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const result = await createOrder(session.token, {
        items: itemsToCheckout.map((item) => ({
          type: item.type,
          id: item.productId,
          quantity: item.quantity
        })),
        shippingAddress: address,
        shippingType: effectiveShippingType,
        lagAccepted,
        careSetupConfirmed
      });
      setOrder(result.data);
      removeMany(itemsToCheckout);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Pesanan tidak dapat dibuat.");
    } finally {
      setLoading(false);
    }
  }

  if (order) {
    return <main className="auth-shell"><section className="auth-card"><div className="section-eyebrow">RESERVASI BERHASIL</div><h1>Sudah kami catat.</h1><Notice tone="success">Nomor pesanan {order.orderNumber}. Reservasi berlaku sampai {order.reservationExpiresAt ? new Date(order.reservationExpiresAt).toLocaleString("id-ID") : "konfirmasi selanjutnya"}.</Notice><p>Ini belum merupakan pembayaran. Admin akan menghubungi untuk memverifikasi rute, biaya, dan instruksi pembayaran.</p><Link className="button button-dark" href="/akun/pesanan">Lihat pesanan saya</Link></section></main>;
  }

  if (authReady && cartReady && !items.length) {
    return <main className="auth-shell"><section className="auth-card"><h1>Keranjang kosong.</h1><p>Pilih individu yang ingin kamu reservasi dari katalog.</p><Link className="button button-dark" href="/katalog">Jelajahi katalog</Link></section></main>;
  }

  if (hasMixedShipment && checkoutMode === "ALL") {
    return (
      <main className="auth-shell">
        <section className="auth-card">
          <div className="section-eyebrow">PISAHKAN PENGIRIMAN</div>
          <h1>Satwa dan perlengkapan punya jalur berbeda.</h1>
          <p>Untuk menjaga penanganan yang tepat, buat reservasi satwa hidup dan pesanan perlengkapan secara terpisah. Pilihan lainnya tetap tersimpan di keranjang.</p>
          <div className="form-stack">
            <button className="button button-dark" type="button" onClick={() => setCheckoutMode("REPTILE")}>Lanjutkan checkout satwa</button>
            <button className="button button-outline" type="button" onClick={() => setCheckoutMode("EQUIPMENT")}>Lanjutkan checkout perlengkapan</button>
          </div>
        </section>
      </main>
    );
  }

  const total = itemsToCheckout.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return (
    <main>
      <section className="page-hero"><div className="page-width"><div className="section-eyebrow">CHECKOUT</div><h1>Langkah terakhir sebelum reservasi.</h1><p>Tim kami akan mengonfirmasi rute, kesiapan pengiriman, dan detail pembayaran secara langsung.</p></div></section>
      <form className="page-width checkout-layout" onSubmit={submit}>
        <div className="form-stack">
          {error ? <Notice tone="error">{error}</Notice> : null}
          {!session && authReady ? <Notice>Silakan <Link href="/auth/login?next=/checkout">masuk</Link> atau buat akun sebelum checkout.</Notice> : null}
          <label className="form-field">Alamat lengkap / catatan titik temu<textarea required minLength={10} value={address} onChange={(event) => setAddress(event.target.value)} placeholder="Nama penerima, jalan, kota/kabupaten, provinsi, kode pos, dan nomor kontak" /></label>
          <ShippingSelector value={effectiveShippingType} onChange={setShippingType} hasLiveAnimals={hasLiveAnimals} />
          {hasLiveAnimals ? (
            <HusbandryChecklist onReadinessChange={setCareSetupConfirmed} />
          ) : null}
          {hasLiveAnimals ? <LagAgreementModal checked={lagAccepted} onChange={setLagAccepted} required={effectiveShippingType === "LIVE_ANIMAL"} /> : null}
          <Notice>Rute pengiriman harus dikonfirmasi admin dan memenuhi ketentuan yang berlaku. Jangan melakukan pembayaran sebelum menerima instruksi resmi.</Notice>
          <button className="button button-dark" disabled={loading || !cartReady || !items.length || !session || (hasLiveAnimals && !careSetupConfirmed)}>{loading ? "Membuat reservasi…" : "Buat reservasi"}</button>
        </div>
        <aside className="summary-card"><h2>{checkoutMode === "REPTILE" ? "Pesanan satwa" : checkoutMode === "EQUIPMENT" ? "Pesanan perlengkapan" : "Pesanan kamu"}</h2>{itemsToCheckout.map((item) => <div className="summary-line" key={`${item.type}-${item.productId}`}><span>{item.name} × {item.quantity}</span><strong>{formatCurrency(item.price * item.quantity)}</strong></div>)}<div className="summary-line summary-total"><span>Total</span><strong>{formatCurrency(total)}</strong></div><p className="summary-note">Reservasi berlaku 2 jam. Jika belum dibayar/ditindaklanjuti, ketersediaan dapat kembali dibuka. Ongkir belum termasuk.</p></aside>
      </form>
    </main>
  );
}
