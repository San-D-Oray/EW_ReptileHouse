import { prisma } from "../config/database.js";
import { createCertificatePdf } from "../services/pdfCertificateService.js";

const certificateReptileFields = {
  code: true,
  name: true,
  species: true,
  morph: true,
  sex: true,
  dob: true,
  weightGrams: true,
  feedingStatus: true,
  careLevel: true,
  tempRange: true,
  humidity: true,
  enclosureSize: true,
  captiveBred: true
};

export async function verifyCertificate(request, response, next) {
  try {
    const certificate = await prisma.certificate.findUnique({
      where: { certificateNumber: request.params.number },
      include: {
        reptile: { select: certificateReptileFields }
      }
    });
    if (!certificate) {
      return response.status(404).json({ message: "Sertifikat tidak ditemukan." });
    }
    return response.json({
      data: {
        certificateNumber: certificate.certificateNumber,
        issuedAt: certificate.issuedAt,
        reptile: certificate.reptile
      }
    });
  } catch (error) {
    return next(error);
  }
}

export async function downloadCertificatePdf(request, response, next) {
  try {
    const certificate = await prisma.certificate.findUnique({
      where: { certificateNumber: request.params.number },
      include: {
        reptile: { select: certificateReptileFields }
      }
    });
    if (!certificate) {
      return response.status(404).json({ message: "Sertifikat tidak ditemukan." });
    }

    const pdf = await createCertificatePdf(certificate);
    const safeNumber = certificate.certificateNumber.replace(/[^A-Za-z0-9_-]/g, "");
    return response
      .type("application/pdf")
      .set("Content-Disposition", `attachment; filename="sertifikat-${safeNumber}.pdf"`)
      .set("Cache-Control", "private, no-store")
      .send(pdf);
  } catch (error) {
    return next(error);
  }
}
