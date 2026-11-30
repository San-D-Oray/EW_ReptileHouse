"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, ClipboardList, PawPrint } from "lucide-react";

export default function AdminHomePage() {
  return (
    <div className="admin-grid">
      <Link className="summary-card" href="/admin/produk"><PawPrint color="#627650" /><h2>Kelola katalog</h2><p className="summary-note">Tambah data individu, morph, status makan, dan care sheet.</p><span className="underlined-link">Buka produk <ArrowRight size={14} /></span></Link>
      <Link className="summary-card" href="/admin/pesanan"><ClipboardList color="#627650" /><h2>Kelola pesanan</h2><p className="summary-note">Verifikasi reservasi dan perbarui status dengan tindakan manual admin.</p><span className="underlined-link">Buka pesanan <ArrowRight size={14} /></span></Link>
      <Link className="summary-card" href="/admin/edukasi"><BookOpen color="#627650" /><h2>Konten edukasi</h2><p className="summary-note">Lihat care guide yang ditayangkan ke publik.</p><span className="underlined-link">Buka edukasi <ArrowRight size={14} /></span></Link>
    </div>
  );
}
