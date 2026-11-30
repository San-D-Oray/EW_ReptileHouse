"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Notice from "@/components/ui/Notice";
import { getMyOrders } from "@/services/orderService";
import { getCertificatePdfUrl } from "@/services/reptileService";
import { useAuthStore } from "@/store/useAuthStore";
import type { Order } from "@/types/order";

export default function CertificatesPage() {
  const { session, ready } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!session) return;
    getMyOrders(session.token)
      .then(setOrders)
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Sertifikat tidak dapat dimuat."));
  }, [session]);

  if (!ready) return <main className="loading-panel page-width" style={{ marginBlock: 60 }}>Memuat sertifikat…</main>;
  if (!session) return <main className="auth-shell"><section className="auth-card"><h1>Masuk untuk melihat sertifikat.</h1><Link className="button button-dark" href="/auth/login">Masuk</Link></section></main>;

  const certificates = orders.flatMap((order) =>
    (order.certificates ?? []).map((certificate) => ({
      ...certificate,
      orderNumber: order.orderNumber,
      itemName: certificate.reptile?.name ?? "Reptil"
    }))
  );
  return (
    <main>
      <header className="page-width account-header"><div><div className="section-eyebrow">DIGITAL CERTIFICATES</div><h1>Sertifikat saya.</h1></div><Link className="underlined-link" href="/akun">Kembali ke akun</Link></header>
      <section className="page-width" style={{ paddingBlock: 24, minHeight: 300 }}>
        {error ? <Notice tone="error">{error}</Notice> : null}
        {!certificates.length && !error ? <div className="empty-state">Sertifikat akan diterbitkan setelah pesanan lunas dikonfirmasi.</div> : null}
        {certificates.map((certificate) => (
          <article className="order-card" key={certificate.id}>
            <div className="section-eyebrow">CAPTIVE-BRED CERTIFICATE</div>
            <h2 style={{ fontFamily: "var(--serif)", fontWeight: 500 }}>{certificate.itemName}</h2>
            <p>Nomor sertifikat: <strong>{certificate.certificateNumber}</strong></p>
            <p>Diterbitkan: {new Date(certificate.issuedAt).toLocaleDateString("id-ID")} · Pesanan {certificate.orderNumber}</p>
            <p><Link className="underlined-link" href={`/sertifikat/${encodeURIComponent(certificate.certificateNumber)}`}>Verifikasi sertifikat</Link></p>
            <Notice tone="info">Sertifikat ini berupa rekaman digital internal. Verifikasi dokumen legal sesuai regulasi yang berlaku.</Notice>
            <a className="button button-outline print-button" href={getCertificatePdfUrl(certificate.certificateNumber)}>
              Unduh sertifikat PDF
            </a>
          </article>
        ))}
      </section>
    </main>
  );
}
