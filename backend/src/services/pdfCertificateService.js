import PDFDocument from "pdfkit";

function formatDate(value) {
  return value ? new Date(value).toLocaleDateString("id-ID") : "Tidak dicatat";
}

export function createCertificatePdf(certificate) {
  return new Promise((resolve, reject) => {
    const { reptile } = certificate;
    const document = new PDFDocument({
      size: "A4",
      margin: 48,
      info: {
        Title: `Sertifikat ${certificate.certificateNumber} - EW Reptile House`,
        Author: "EW Reptile House"
      }
    });
    const chunks = [];

    document.on("data", (chunk) => chunks.push(chunk));
    document.on("end", () => resolve(Buffer.concat(chunks)));
    document.on("error", reject);

    document.roundedRect(48, 42, 58, 54, 12).fill("#17452f");
    document
      .fillColor("#ffffff")
      .font("Helvetica-Bold")
      .fontSize(18)
      .text("EW", 48, 59, { width: 58, align: "center" });
    document
      .fillColor("#17452f")
      .fontSize(18)
      .text("EW REPTILE HOUSE", 122, 48);
    document
      .fillColor("#657366")
      .font("Helvetica")
      .fontSize(9)
      .text("CAPTIVE-BRED ORIGIN & GENETIC RECORD", 122, 73);

    document
      .moveTo(48, 116)
      .lineTo(547, 116)
      .lineWidth(1)
      .strokeColor("#b7c1ae")
      .stroke();
    document
      .fillColor("#17452f")
      .font("Helvetica-Bold")
      .fontSize(16)
      .text("SERTIFIKAT REKAM INDIVIDU", 48, 137, { align: "center" });
    document
      .fillColor("#5e685f")
      .font("Helvetica")
      .fontSize(10)
      .text(`Nomor sertifikat: ${certificate.certificateNumber}`, 48, 165, {
        align: "center"
      });

    const rows = [
      ["Kode individu", reptile.code],
      ["Nama", reptile.name],
      ["Spesies", reptile.species],
      ["Morph / genetik", reptile.morph],
      ["Jenis kelamin", reptile.sex],
      ["Tanggal lahir / menetas", formatDate(reptile.dob)],
      ["Berat", reptile.weightGrams ? `${reptile.weightGrams} gram` : "Tidak dicatat"],
      ["Status captive-bred", reptile.captiveBred ? "Tercatat" : "Tidak terverifikasi"],
      ["Status pakan", reptile.feedingStatus],
      ["Tingkat perawatan", reptile.careLevel],
      ["Rentang suhu", reptile.tempRange],
      ["Kelembapan", reptile.humidity],
      ["Ukuran kandang minimum", reptile.enclosureSize],
      ["Tanggal diterbitkan", formatDate(certificate.issuedAt)]
    ];

    let y = 204;
    for (const [label, value] of rows) {
      document
        .fillColor("#657366")
        .font("Helvetica-Bold")
        .fontSize(8)
        .text(label.toUpperCase(), 58, y, { width: 150 });
      document
        .fillColor("#252b26")
        .font("Helvetica")
        .fontSize(10)
        .text(String(value ?? "Tidak dicatat"), 220, y - 1, { width: 318 });
      document
        .moveTo(58, y + 22)
        .lineTo(538, y + 22)
        .lineWidth(0.5)
        .strokeColor("#e4e8df")
        .stroke();
      y += 37;
    }

    document
      .fillColor("#657366")
      .font("Helvetica")
      .fontSize(8)
      .text(
        "Dokumen ini adalah rekaman internal EW Reptile House. Dokumen ini bukan pengganti izin, dokumen legal, atau sertifikat resmi dari otoritas.",
        58,
        744,
        { width: 480, align: "center" }
      );
    document
      .fillColor("#17452f")
      .font("Helvetica-Bold")
      .fontSize(9)
      .text("EW Reptile House — Authorized Breeder & Store Manager", 58, 785, {
        width: 480,
        align: "right"
      });

    document.end();
  });
}
