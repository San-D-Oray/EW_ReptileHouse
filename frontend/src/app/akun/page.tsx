"use client";

import Link from "next/link";
import { ArrowRight, Award, ClipboardList, UserRound } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";

export default function AccountPage() {
  const { user, ready } = useAuthStore();
  if (!ready) return <main className="loading-panel page-width" style={{ marginBlock: 60 }}>Memuat akun…</main>;
  if (!user) return <main className="auth-shell"><section className="auth-card"><h1>Masuk ke akunmu.</h1><p>Riwayat pesanan dan sertifikat tersimpan setelah kamu masuk.</p><Link className="button button-dark" href="/auth/login">Masuk</Link></section></main>;

  return (
    <main>
      <header className="page-width account-header"><div><div className="section-eyebrow">MY KEEPER SPACE</div><h1>Halo, {user.name.split(" ")[0]}.</h1><p className="summary-note">{user.email}</p></div><UserRound size={32} color="#627650" /></header>
      <section className="page-width account-layout">
        <div className="summary-card"><h2>Ruang akun</h2><p className="summary-note">Lihat perkembangan pesanan dan dokumen individu reptil milikmu.</p><div className="account-tabs"><Link href="/akun">Profil</Link><Link href="/akun/pesanan">Pesanan</Link><Link href="/akun/sertifikat">Sertifikat</Link></div></div>
        <div className="summary-card"><ClipboardList color="#627650" /><h2>Pesanan kamu</h2><p className="summary-note">Pantau status reservasi, pembayaran, dan pengiriman di satu tempat.</p><Link className="underlined-link" href="/akun/pesanan">Lihat riwayat <ArrowRight size={14} /></Link></div>
        <div className="summary-card"><Award color="#627650" /><h2>Sertifikat digital</h2><p className="summary-note">Sertifikat asal-usul captive-bred muncul setelah pesanan terkonfirmasi lunas.</p><Link className="underlined-link" href="/akun/sertifikat">Buka sertifikat <ArrowRight size={14} /></Link></div>
      </section>
    </main>
  );
}
