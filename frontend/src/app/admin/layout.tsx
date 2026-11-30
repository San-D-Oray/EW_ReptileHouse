"use client";

import Link from "next/link";
import { useAuthStore } from "@/store/useAuthStore";
import Notice from "@/components/ui/Notice";
import EwLogo from "@/components/layout/EwLogo";
import type { ReactNode } from "react";

export default function AdminLayout({ children }: Readonly<{ children: ReactNode }>) {
  const { user, ready } = useAuthStore();
  if (!ready) return <main className="loading-panel page-width" style={{ marginBlock: 60 }}>Memverifikasi sesi…</main>;
  if (!user || user.role !== "ADMIN") {
    return <main className="auth-shell"><section className="auth-card"><div className="section-eyebrow">ADMIN ACCESS</div><h1>Akses terbatas.</h1><Notice tone="error">Dashboard hanya tersedia untuk akun dengan peran admin.</Notice><Link className="button button-dark" href="/auth/login">Masuk sebagai admin</Link></section></main>;
  }

  return (
    <main>
      <section className="page-hero">
        <div className="page-width">
          <div className="admin-brand-row">
            <Link className="brand" href="/">
              <EwLogo subtitle="ADMIN PANEL · EW REPTILE HOUSE" />
            </Link>
            <Link className="underlined-link" href="/">← Lihat katalog publik</Link>
          </div>
          <div className="section-eyebrow">EW REPTILE HOUSE MANAGEMENT</div>
          <h1>Dashboard pengelola.</h1>
          <p>Kelola individu reptil, pesanan, dan konten edukasi dengan informasi yang akurat.</p>
          <div className="account-tabs" style={{ marginTop: 22 }}>
            <Link href="/admin">Ringkasan</Link>
            <Link href="/admin/produk">Produk</Link>
            <Link href="/admin/pesanan">Pesanan</Link>
            <Link href="/admin/edukasi">Edukasi</Link>
          </div>
        </div>
      </section>
      <section className="page-width">{children}</section>
    </main>
  );
}
