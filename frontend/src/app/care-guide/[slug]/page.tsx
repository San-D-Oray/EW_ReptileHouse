"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import Notice from "@/components/ui/Notice";
import { getCareGuide } from "@/services/reptileService";
import type { CareGuide } from "@/types/reptile";

export default function CareGuideDetailPage() {
  const params = useParams<{ slug: string }>();
  const [guide, setGuide] = useState<CareGuide | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getCareGuide(params.slug)
      .then(setGuide)
      .catch((reason: unknown) =>
        setError(reason instanceof Error ? reason.message : "Panduan tidak dapat dimuat.")
      );
  }, [params.slug]);

  return (
    <main className="guide-article">
      <Link className="breadcrumbs" href="/care-guide"><ArrowLeft size={14} /> Semua care guide</Link>
      {error ? <Notice tone="error">{error}</Notice> : null}
      {guide ? (
        <>
          <div className="section-eyebrow">{guide.category} · {guide.readMinutes} MENIT BACA</div>
          <h1>{guide.title}</h1>
          <p className="guide-lede">{guide.excerpt}</p>
          <div className="guide-body">{guide.content}</div>
          <Notice tone="info">Informasi ini bersifat edukatif dan bukan pengganti pemeriksaan dokter hewan yang memahami reptil.</Notice>
        </>
      ) : !error ? <div className="loading-panel">Memuat panduan…</div> : null}
    </main>
  );
}
