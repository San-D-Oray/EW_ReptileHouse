"use client";

import Link from "next/link";
import { ArrowUpRight, BookOpen } from "lucide-react";
import { useEffect, useState } from "react";
import Notice from "@/components/ui/Notice";
import { getCareGuides } from "@/services/reptileService";
import type { CareGuide } from "@/types/reptile";

export default function CareGuidePage() {
  const [guides, setGuides] = useState<CareGuide[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    getCareGuides()
      .then(setGuides)
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Panduan gagal dimuat."));
  }, []);

  return (
    <main>
      <section className="page-hero">
        <div className="page-width">
          <div className="section-eyebrow">KEEPER NOTES</div>
          <h1>Belajar merawat,<br />satu langkah kecil.</h1>
          <p>Panduan praktis untuk membantu keeper menyiapkan habitat dan memahami kebutuhan reptil. Setiap spesies punya kebutuhan berbeda — selalu cek referensi khusus.</p>
        </div>
      </section>
      <section className="page-width care-guide-grid">
        {error ? <Notice tone="error">{error}</Notice> : null}
        {guides.map((guide) => (
          <article className="guide-card" key={guide.id}>
            <span>{guide.category} · {guide.readMinutes} menit baca</span>
            <h2>{guide.title}</h2>
            <p>{guide.excerpt}</p>
            <Link href={`/care-guide/${guide.slug}`}>Baca panduan <ArrowUpRight size={15} /></Link>
          </article>
        ))}
        {!guides.length && !error ? <div className="empty-state"><BookOpen size={24} /><p>Panduan sedang disiapkan.</p></div> : null}
      </section>
    </main>
  );
}
