"use client";

import Link from "next/link";
import { ArrowLeft, BadgeCheck } from "lucide-react";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import Notice from "@/components/ui/Notice";
import { getCertificatePdfUrl, verifyCertificate } from "@/services/reptileService";

interface VerifiedCertificate {
  certificateNumber: string;
  issuedAt: string;
  reptile: {
    code: string;
    name: string;
    species: string;
    morph: string;
    captiveBred: boolean;
  };
}

export default function CertificateVerificationPage() {
  const params = useParams<{ number: string }>();
  const [certificate, setCertificate] = useState<VerifiedCertificate | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    verifyCertificate(params.number)
      .then(setCertificate)
      .catch((reason: unknown) =>
        setError(reason instanceof Error ? reason.message : "Sertifikat tidak dapat diverifikasi.")
      );
  }, [params.number]);

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <Link className="breadcrumbs" href="/"><ArrowLeft size={14} /> Kembali ke beranda</Link>
        <div className="section-eyebrow">CERTIFICATE CHECK</div>
        {error ? <><h1>Tidak ditemukan.</h1><Notice tone="error">{error}</Notice></> : null}
        {!error && !certificate ? <p>Memeriksa nomor sertifikat…</p> : null}
        {certificate ? (
          <>
            <BadgeCheck size={30} color="#627650" />
            <h1>Terverifikasi.</h1>
            <Notice tone="success">Nomor sertifikat ditemukan pada catatan EW Reptile House.</Notice>
            <div className="specs-table">
              <div className="spec-row"><dt>Nomor sertifikat</dt><dd>{certificate.certificateNumber}</dd></div>
              <div className="spec-row"><dt>Kode individu</dt><dd>{certificate.reptile.code}</dd></div>
              <div className="spec-row"><dt>Nama</dt><dd>{certificate.reptile.name}</dd></div>
              <div className="spec-row"><dt>Spesies / morph</dt><dd>{certificate.reptile.species} · {certificate.reptile.morph}</dd></div>
              <div className="spec-row"><dt>Status asal-usul</dt><dd>{certificate.reptile.captiveBred ? "Captive-bred tercatat" : "Tidak terverifikasi"}</dd></div>
              <div className="spec-row"><dt>Diterbitkan</dt><dd>{new Date(certificate.issuedAt).toLocaleDateString("id-ID")}</dd></div>
            </div>
            <p className="summary-note">Catatan verifikasi internal toko; bukan pengganti dokumen izin atau sertifikat resmi dari otoritas.</p>
            <a className="button button-outline" href={getCertificatePdfUrl(certificate.certificateNumber)}>
              Unduh sertifikat PDF
            </a>
          </>
        ) : null}
      </section>
    </main>
  );
}
