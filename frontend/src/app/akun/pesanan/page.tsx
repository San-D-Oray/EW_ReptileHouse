"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Notice from "@/components/ui/Notice";
import { getMyOrders } from "@/services/orderService";
import { useAuthStore } from "@/store/useAuthStore";
import type { Order } from "@/types/order";
import { formatCurrency } from "@/utils/formatCurrency";

export default function OrdersPage() {
  const { session, ready } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!session) return;
    getMyOrders(session.token)
      .then(setOrders)
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Pesanan tidak dapat dimuat."));
  }, [session]);

  if (!ready) return <main className="loading-panel page-width" style={{ marginBlock: 60 }}>Memuat akun…</main>;
  if (!session) return <main className="auth-shell"><section className="auth-card"><h1>Masuk untuk melihat pesanan.</h1><Link className="button button-dark" href="/auth/login">Masuk</Link></section></main>;

  return (
    <main>
      <header className="page-width account-header"><div><div className="section-eyebrow">ORDER HISTORY</div><h1>Pesanan saya.</h1></div><Link className="underlined-link" href="/akun">Kembali ke akun</Link></header>
      <section className="page-width" style={{ paddingBlock: 24, minHeight: 300 }}>
        {error ? <Notice tone="error">{error}</Notice> : null}
        {!orders.length && !error ? <div className="empty-state">Belum ada pesanan. <Link href="/katalog">Jelajahi katalog</Link></div> : null}
        {orders.map((order) => (
          <article className="order-card" key={order.id}>
            <div className="order-card-head"><strong>{order.orderNumber}</strong><span className="order-status">{order.status.replaceAll("_", " ")}</span></div>
            <p>{order.items.map((item) => item.name).join(", ")}</p>
            <div className="summary-line"><span>Pembayaran: {order.paymentStatus}</span><strong>{formatCurrency(order.subtotal)}</strong></div>
            {order.trackingNumber ? <p>Nomor resi: <strong>{order.trackingNumber}</strong></p> : null}
            {order.reservationExpiresAt && order.paymentStatus === "PENDING" ? <p>Batas reservasi: {new Date(order.reservationExpiresAt).toLocaleString("id-ID")}</p> : null}
            {order.certificates?.length ? <Notice tone="success">Sertifikat tersedia: {order.certificates.map((certificate) => certificate.certificateNumber).join(", ")}</Notice> : null}
          </article>
        ))}
      </section>
    </main>
  );
}
