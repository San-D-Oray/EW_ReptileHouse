"use client";

import Link from "next/link";
import { ArrowDown, ArrowRight, BadgeCheck, HeartHandshake, Leaf, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import ReptileCard from "@/components/product/ReptileCard";
import Notice from "@/components/ui/Notice";
import { getReptiles } from "@/services/reptileService";
import type { Reptile } from "@/types/reptile";

export default function Home() {
  const [reptiles, setReptiles] = useState<Reptile[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    getReptiles({ status: "AVAILABLE" })
      .then(setReptiles)
      .catch((reason: unknown) =>
        setError(reason instanceof Error ? reason.message : "Katalog belum dapat dimuat.")
      );
  }, []);

  return (
    <main>
      <section className="hero">
        <img
          className="hero-image"
          src="https://images.unsplash.com/photo-1585095595205-e68428a9e205?auto=format&fit=crop&w=2200&q=88"
          alt=""
          aria-hidden="true"
        />
        <div className="hero-shade" />
        <div className="hero-content page-width">
          <div className="hero-copy">
            <div className="hero-kicker"><span /> UNTUK KEEPER YANG PEDULI</div>
            <h1>Rumah baru,<br /><em>hidup yang lebih baik.</em></h1>
            <p>Temukan reptil captive-bred pilihan, pelajari cara merawatnya, dan mulai perjalanan keeper-mu dengan percaya diri.</p>
            <div className="hero-actions">
              <Link className="button button-lime" href="/katalog">Jelajahi koleksi <ArrowRight size={17} /></Link>
              <Link className="hero-text-link" href="/care-guide">Panduan untuk pemula <ArrowDown size={15} /></Link>
            </div>
            <div className="hero-proof">
              <span><BadgeCheck size={17} /> Captive-bred</span>
              <span><HeartHandshake size={17} /> Keeper support</span>
              <span><ShieldCheck size={17} /> Transparan & bertanggung jawab</span>
            </div>
          </div>
          <div className="hero-caption"><span>01 / 03</span><span>Care begins with understanding.</span></div>
        </div>
        <div className="hero-stamp"><Leaf size={17} /><span>KEEPR<br />WITH CARE</span></div>
      </section>

      <section className="intro-strip page-width">
        <p>BUKAN SEKADAR MEMILIH REPTIL.<br /><strong>Kami bantu kamu siap merawatnya.</strong></p>
        <span className="intro-note">Setiap individu punya cerita, kebutuhan, dan karakter unik. Kenali semuanya sebelum memutuskan.</span>
      </section>

      <section className="section-block page-width" id="koleksi">
        <div className="section-heading">
          <div>
            <div className="section-eyebrow">PILIHAN KAMI</div>
            <h2>Kenalan dengan<br /><em>keeper baru kamu.</em></h2>
          </div>
          <Link className="underlined-link" href="/katalog">Lihat semua koleksi <ArrowRight size={16} /></Link>
        </div>
        {error ? <Notice tone="error">{error}</Notice> : null}
        {reptiles.length > 0 ? (
          <div className="product-grid">
            {reptiles.slice(0, 3).map((reptile) =>             <ReptileCard key={reptile.id} reptile={reptile} />)}
          </div>
        ) : !error ? <div className="loading-panel">Menyiapkan koleksi untukmu…</div> : null}
      </section>

      <section className="promise-section" id="tentang">
        <div className="promise-inner page-width">
          <div className="promise-copy">
            <div className="section-eyebrow">THE EW REPTILE HOUSE PROMISE</div>
            <h2>Ilmu dulu.<br /><em>Baru jatuh hati.</em></h2>
            <p>Kami percaya keeper yang baik dimulai dari informasi yang benar. Karena itu setiap reptil hadir dengan detail individu, catatan pakan, dan ringkasan kebutuhan habitat.</p>
            <Link className="button button-dark" href="/care-guide">Belajar bersama kami <ArrowRight size={17} /></Link>
          </div>
          <div className="promise-photo">
            <img src="https://images.unsplash.com/photo-1557431177-36141475c676?auto=format&fit=crop&w=1000&q=85" alt="Reptil dalam habitat yang tertata" loading="lazy" />
            <div className="photo-tag"><span>01</span><p>Healthy habitat,<br />happy little life.</p></div>
          </div>
          <div className="promise-values">
            <div><span>01</span><strong>Asal-usul jelas</strong><p>Fokus pada hewan hasil penangkaran dengan informasi yang transparan.</p></div>
            <div><span>02</span><strong>Perawatan terarah</strong><p>Care sheet ringkas membantu menyiapkan habitat yang lebih sesuai.</p></div>
            <div><span>03</span><strong>Keputusan bertanggung jawab</strong><p>Kami dorong calon keeper memahami komitmen sebelum membawa pulang.</p></div>
          </div>
        </div>
      </section>

      <section className="guide-callout page-width">
        <div className="guide-icon"><Leaf size={24} /></div>
        <div><div className="section-eyebrow">BARU PERTAMA KALI?</div><h2>Mulai dari panduan yang tepat.</h2><p>Habitat, suhu, kelembapan, dan jadwal pakan — bekal kecil untuk langkah yang lebih yakin.</p></div>
        <Link className="button button-outline" href="/care-guide">Buka care guide <ArrowRight size={16} /></Link>
      </section>
    </main>
  );
}
