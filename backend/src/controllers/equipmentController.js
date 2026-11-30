import { prisma } from "../config/database.js";

export async function listEquipment(request, response, next) {
  try {
    const { category, search } = request.query;
    const equipment = await prisma.equipment.findMany({
      where: {
        ...(category && category !== "ALL" ? { category: String(category) } : {}),
        ...(search
          ? {
              OR: [
                { name: { contains: String(search) } },
                { category: { contains: String(search) } }
              ]
            }
          : {})
      },
      orderBy: { createdAt: "desc" }
    });
    return response.json({ data: equipment });
  } catch (error) {
    return next(error);
  }
}

export async function createEquipment(request, response, next) {
  const { slug, name, category, description, price, stock, imageUrl } = request.body ?? {};
  if (
    [slug, name, category, description, imageUrl].some(
      (value) => typeof value !== "string" || !value.trim()
    ) ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ||
    !Number.isInteger(price) ||
    price < 0 ||
    price > 2_147_483_647 ||
    !Number.isInteger(stock) ||
    stock < 0 ||
    stock > 2_147_483_647
  ) {
    return response.status(400).json({ message: "Data perlengkapan tidak lengkap atau tidak valid." });
  }

  try {
    const equipment = await prisma.equipment.create({
      data: { slug, name, category, description, price, stock, imageUrl }
    });
    return response.status(201).json({ data: equipment });
  } catch (error) {
    return next(error);
  }
}

export async function updateEquipment(request, response, next) {
  const { name, category, description, price, stock, imageUrl } = request.body ?? {};
  if (
    [name, category, description, imageUrl].some(
      (value) => value !== undefined && (typeof value !== "string" || !value.trim())
    ) ||
    (price !== undefined &&
      (!Number.isInteger(price) || price < 0 || price > 2_147_483_647)) ||
    (stock !== undefined &&
      (!Number.isInteger(stock) || stock < 0 || stock > 2_147_483_647))
  ) {
    return response.status(400).json({ message: "Perubahan perlengkapan tidak valid." });
  }

  try {
    const equipment = await prisma.equipment.update({
      where: { id: request.params.id },
      data: { name, category, description, price, stock, imageUrl }
    });
    return response.json({ data: equipment });
  } catch (error) {
    return next(error);
  }
}
