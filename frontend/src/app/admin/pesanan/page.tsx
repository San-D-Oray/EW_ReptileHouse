"use client";

import { useCallback, useEffect, useState } from "react";
import Notice from "@/components/ui/Notice";
import { getAdminOrders, updateOrder } from "@/services/orderService";
import { getCertificatePdfUrl } from "@/services/reptileService";
import { useAuthStore } from "@/store/useAuthStore";
import type { Order } from "@/types/order";
import { formatCurrency } from "@/utils/formatCurrency";

export default function AdminOrdersPage() {
  const { session } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [trackingNumbers, setTrackingNumbers] = useState<Record<string, string>>({});

  const refresh = useCallback(async () => {
    if (!session) return;
    try {
      setOrders(await getAdminOrders(session.token));
      setError("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Pesanan gagal dimuat.");
    }
  }, [session]);

  useEffect(() => { void refresh(); }, [refresh]);

  async function markPaid(order: Order) {
    if (!session) return;
    if (!window.confirm(`Konfirmasi pembayaran ${order.orderNumber} telah diterima secara nyata?`)) return;
    setError("");
    setMessage("");
    try {
      await updateOrder(session.token, order.id, { paymentStatus: "PAID", status: "PROCESSING" });
      setMessage(`${order.orderNumber} ditandai lunas dan sertifikat diterbitkan.`);
      await refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Status pesanan gagal diperbarui.");
    }
  }

  async function cancel(order: Order) {
    if (!session) return;
    try {
      await updateOrder(session.token, order.id, { status: "CANCELLED" });
      await refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Pesanan gagal dibatalkan.");
    }
  }

  async function changeStatus(order: Order, status: string) {
    if (!session) return;
    setError("");
    try {
      await updateOrder(session.token, order.id, {
        status,
        trackingNumber: trackingNumbers[order.id] ?? order.trackingNumber ?? ""
      });
      await refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Status pesanan gagal diperbarui.");
    }
  }

  return (
    <div className="admin-grid">
      <section className="admin-panel admin-wide">
        <h2>Daftar pesanan</h2>
        <Notice>Konfirmasi lunas di panel ini adalah tindakan manual admin, bukan verifikasi otomatis dari payment gateway.</Notice>
        {error ? <Notice tone="error">{error}</Notice> : null}
        {message ? <Notice tone="success">{message}</Notice> : null}
        {!orders.length && !error ? <p className="summary-note">Belum ada pesanan.</p> : null}
        {orders.map((order) => (
          <div className="admin-order-row" key={order.id}>
            <div><strong>{order.orderNumber}</strong><p>{order.items.map((item) => item.name).join(", ")} · {formatCurrency(order.subtotal)}</p><p>{order.status} / {order.paymentStatus}</p></div>
            <div style={{ display: "grid", gap: 7, alignContent: "center" }}>
              {order.certificates?.map((certificate) => (
                <a
                  className="button button-outline button-small"
                  href={getCertificatePdfUrl(certificate.certificateNumber)}
                  key={certificate.id}
                >
                  Unduh sertifikat PDF
                </a>
              ))}
              {order.paymentStatus !== "PAID" && order.status !== "CANCELLED" ? <button className="button button-dark button-small" type="button" onClick={() => void markPaid(order)}>Konfirmasi lunas</button> : null}
              {order.status !== "CANCELLED" && order.paymentStatus !== "PAID" ? <button className="button button-outline button-small" type="button" onClick={() => void cancel(order)}>Batalkan</button> : null}
              {order.paymentStatus === "PAID" && !["CANCELLED", "EXPIRED"].includes(order.status) ? (
                <>
                  {order.shippingType !== "PICKUP" ? <input aria-label={`Nomor resi ${order.orderNumber}`} placeholder="Nomor resi" value={trackingNumbers[order.id] ?? order.trackingNumber ?? ""} onChange={(event) => setTrackingNumbers((current) => ({ ...current, [order.id]: event.target.value }))} /> : null}
                  <select aria-label={`Status ${order.orderNumber}`} value={order.status} onChange={(event) => void changeStatus(order, event.target.value)}>
                    <option value="PROCESSING">Diproses</option>
                    <option value="SHIPPED">Dikirim</option>
                    <option value="COMPLETED">Selesai</option>
                  </select>
                </>
              ) : null}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
