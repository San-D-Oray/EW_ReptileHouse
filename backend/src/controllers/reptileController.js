import { prisma } from "../config/database.js";

export async function listReptiles(request, response, next) {
  try {
    const { species, careLevel, search, status } = request.query;
    const minPrice =
      request.query.minPrice === undefined ? undefined : Number(request.query.minPrice);
    const maxPrice =
      request.query.maxPrice === undefined ? undefined : Number(request.query.maxPrice);
    if (
      (minPrice !== undefined && (!Number.isSafeInteger(minPrice) || minPrice < 0)) ||
      (maxPrice !== undefined && (!Number.isSafeInteger(maxPrice) || maxPrice < 0)) ||
      (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice)
    ) {
      return response.status(400).json({ message: "Rentang harga tidak valid." });
    }
    const where = {
      ...(species && species !== "ALL" ? { species: String(species) } : {}),
      ...(careLevel && careLevel !== "ALL" ? { careLevel: String(careLevel) } : {}),
      ...(status && status !== "ALL" ? { status: String(status) } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: String(search) } },
              { morph: { contains: String(search) } },
              { species: { contains: String(search) } }
            ]
          }
        : {})
    };

    const reptiles = await prisma.reptile.findMany({
      where: {
        ...where,
        ...(request.query.minPrice !== undefined || request.query.maxPrice !== undefined
          ? {
              price: {
                ...(request.query.minPrice !== undefined
                  ? { gte: minPrice }
                  : {}),
                ...(request.query.maxPrice !== undefined
                  ? { lte: maxPrice }
                  : {})
              }
            }
          : {})
      },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }]
    });
    const publicReptiles = reptiles.map(({ reservationExpiresAt, ...reptile }) => reptile);
    return response.json({ data: publicReptiles });
  } catch (error) {
    return next(error);
  }
}

export async function getReptile(request, response, next) {
  try {
    const reptile = await prisma.reptile.findUnique({
      where: { slug: request.params.slug }
    });
    if (!reptile) return response.status(404).json({ message: "Produk tidak ditemukan." });
    const { reservationExpiresAt, ...publicReptile } = reptile;
    return response.json({ data: publicReptile });
  } catch (error) {
    return next(error);
  }
}

function validateReptile(data, partial = false) {
  const stringFields = [
    "code", "slug", "name", "species", "morph", "imageUrl", "description",
    "feedingStatus", "tempRange", "humidity", "enclosureSize"
  ];
  if (
    (!partial && stringFields.some((field) => typeof data[field] !== "string" || !data[field].trim())) ||
    stringFields.some((field) => data[field] !== undefined && typeof data[field] !== "string") ||
    (data.price !== undefined &&
      (!Number.isInteger(data.price) || data.price < 0 || data.price > 2_147_483_647)) ||
    (data.sex !== undefined && !["Male", "Female", "Unsexed"].includes(data.sex)) ||
    (data.careLevel !== undefined && !["Beginner", "Intermediate", "Advanced"].includes(data.careLevel)) ||
    (data.status !== undefined && !["AVAILABLE", "SOLD"].includes(data.status)) ||
    (data.captiveBred !== undefined && typeof data.captiveBred !== "boolean") ||
    (data.featured !== undefined && typeof data.featured !== "boolean") ||
    (data.dob !== undefined && data.dob !== null && Number.isNaN(Date.parse(data.dob))) ||
    (data.weightGrams !== undefined &&
      data.weightGrams !== null &&
      (!Number.isInteger(data.weightGrams) ||
        data.weightGrams < 0 ||
        data.weightGrams > 2_147_483_647))
  ) {
    return "Data reptil tidak lengkap atau tidak valid.";
  }

  if (data.imageUrl !== undefined) {
    try {
      const url = new URL(data.imageUrl);
      if (!["http:", "https:"].includes(url.protocol)) return "URL gambar harus menggunakan HTTP atau HTTPS.";
    } catch {
      return "URL gambar tidak valid.";
    }
  }
  if (data.slug !== undefined && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.slug)) {
    return "Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung.";
  }
  return null;
}

function pickReptileFields(data) {
  const allowedFields = [
    "code", "slug", "name", "species", "morph", "sex", "dob", "weightGrams",
    "feedingStatus", "careLevel", "price", "status", "imageUrl", "description",
    "tempRange", "humidity", "enclosureSize", "captiveBred", "featured"
  ];
  return Object.fromEntries(
    allowedFields
      .filter((field) => data[field] !== undefined)
      .map((field) => [
        field,
        field === "dob" && data.dob ? new Date(data.dob) : data[field]
      ])
  );
}

export async function createReptile(request, response, next) {
  const invalidMessage = validateReptile(request.body ?? {});
  if (
    invalidMessage ||
    !Number.isInteger(request.body?.price) ||
    request.body?.captiveBred !== true
  ) {
    return response.status(400).json({
      message: invalidMessage ?? "Harga dan konfirmasi captive-bred wajib diisi."
    });
  }

  try {
    const reptile = await prisma.reptile.create({
      data: {
        ...pickReptileFields(request.body),
        sex: request.body.sex ?? "Unsexed",
        careLevel: request.body.careLevel ?? "Beginner",
        captiveBred: true
      }
    });
    return response.status(201).json({ data: reptile });
  } catch (error) {
    return next(error);
  }
}

export async function updateReptile(request, response, next) {
  const invalidMessage = validateReptile(request.body ?? {}, true);
  if (invalidMessage) return response.status(400).json({ message: invalidMessage });

  try {
    const reptile = await prisma.reptile.update({
      where: { id: request.params.id },
      data: pickReptileFields(request.body)
    });
    return response.json({ data: reptile });
  } catch (error) {
    return next(error);
  }
}
