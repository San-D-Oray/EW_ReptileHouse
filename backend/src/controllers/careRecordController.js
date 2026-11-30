import { prisma } from "../config/database.js";

const recordTypes = ["FEEDING", "SHEDDING", "HEALTH", "WEIGHT"];

export async function listCareRecords(request, response, next) {
  try {
    const records = await prisma.careRecord.findMany({
      where: { reptileId: request.params.id },
      orderBy: { recordedAt: "desc" }
    });
    return response.json({ data: records });
  } catch (error) {
    return next(error);
  }
}

export async function createCareRecord(request, response, next) {
  const { type, notes, recordedAt } = request.body ?? {};
  if (
    !recordTypes.includes(type) ||
    typeof notes !== "string" ||
    notes.trim().length < 3 ||
    (recordedAt !== undefined && Number.isNaN(Date.parse(recordedAt)))
  ) {
    return response.status(400).json({ message: "Tipe dan catatan perawatan tidak valid." });
  }

  try {
    const reptile = await prisma.reptile.findUnique({
      where: { id: request.params.id },
      select: { id: true }
    });
    if (!reptile) return response.status(404).json({ message: "Individu tidak ditemukan." });
    const record = await prisma.careRecord.create({
      data: {
        reptileId: request.params.id,
        type,
        notes: notes.trim(),
        ...(recordedAt ? { recordedAt: new Date(recordedAt) } : {})
      }
    });
    return response.status(201).json({ data: record });
  } catch (error) {
    return next(error);
  }
}
