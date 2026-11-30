import { prisma } from "../config/database.js";

export async function listAdminCareGuides(_request, response, next) {
  try {
    const guides = await prisma.careGuide.findMany({ orderBy: { createdAt: "desc" } });
    return response.json({ data: guides });
  } catch (error) {
    return next(error);
  }
}

export async function listCareGuides(_request, response, next) {
  try {
    const guides = await prisma.careGuide.findMany({
      where: { published: true },
      orderBy: { createdAt: "desc" }
    });
    return response.json({ data: guides });
  } catch (error) {
    return next(error);
  }
}

export async function createCareGuide(request, response, next) {
  const { slug, title, category, excerpt, content, readMinutes } = request.body ?? {};
  if (
    [slug, title, category, excerpt, content].some(
      (value) => typeof value !== "string" || !value.trim()
    ) ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ||
    !Number.isInteger(readMinutes) ||
    readMinutes < 1 ||
    readMinutes > 60
  ) {
    return response.status(400).json({ message: "Data care guide tidak lengkap atau tidak valid." });
  }

  try {
    const guide = await prisma.careGuide.create({
      data: { slug, title, category, excerpt, content, readMinutes }
    });
    return response.status(201).json({ data: guide });
  } catch (error) {
    return next(error);
  }
}

export async function updateCareGuide(request, response, next) {
  const { title, category, excerpt, content, readMinutes, published } = request.body ?? {};
  if (
    [title, category, excerpt, content].some(
      (value) => value !== undefined && (typeof value !== "string" || !value.trim())
    ) ||
    (readMinutes !== undefined &&
      (!Number.isInteger(readMinutes) || readMinutes < 1 || readMinutes > 60)) ||
    (published !== undefined && typeof published !== "boolean")
  ) {
    return response.status(400).json({ message: "Data care guide tidak valid." });
  }

  try {
    const guide = await prisma.careGuide.update({
      where: { id: request.params.id },
      data: { title, category, excerpt, content, readMinutes, published }
    });
    return response.json({ data: guide });
  } catch (error) {
    return next(error);
  }
}

export async function getCareGuide(request, response, next) {
  try {
    const guide = await prisma.careGuide.findUnique({
      where: { slug: request.params.slug, published: true }
    });
    if (!guide) return response.status(404).json({ message: "Panduan tidak ditemukan." });
    return response.json({ data: guide });
  } catch (error) {
    return next(error);
  }
}
