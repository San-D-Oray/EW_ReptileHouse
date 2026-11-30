import { prisma } from "../config/database.js";

export async function reserveItemsForOrder({
  userId,
  items,
  shippingAddress,
  shippingType,
  lagAccepted,
  careSetupConfirmed
}) {
  const minutes = Number(process.env.RESERVATION_MINUTES || 120);
  const expiresAt = new Date(Date.now() + minutes * 60_000);
  const itemKeys = items
    .filter((item) => typeof item === "object" && item !== null)
    .map((item) => `${item.type}:${item.id}`);
  const hasReptile = items.some((item) => item?.type === "REPTILE");
  const hasEquipment = items.some((item) => item?.type === "EQUIPMENT");

  if (
    items.length < 1 ||
    items.length > 10 ||
    itemKeys.length !== items.length ||
    new Set(itemKeys).size !== items.length ||
    items.some(
      (item) =>
        !["REPTILE", "EQUIPMENT"].includes(item.type) ||
        typeof item.id !== "string" ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 20 ||
        (item.type === "REPTILE" && item.quantity !== 1)
    )
  ) {
    const error = new Error("Item pesanan tidak valid. Maksimal 10 jenis produk per pesanan.");
    error.status = 400;
    throw error;
  }

  if (hasReptile && hasEquipment) {
    const error = new Error("Pisahkan pesanan satwa hidup dan perlengkapan agar metode pengirimannya tepat.");
    error.status = 400;
    throw error;
  }

  if (
    (hasReptile && !["LIVE_ANIMAL", "PICKUP"].includes(shippingType)) ||
    (!hasReptile && !["STANDARD", "PICKUP"].includes(shippingType))
  ) {
    const error = new Error("Metode penerimaan tidak sesuai dengan jenis produk.");
    error.status = 400;
    throw error;
  }

  return prisma.$transaction(async (transaction) => {
    if (hasReptile && careSetupConfirmed !== true) {
      const error = new Error("Konfirmasi kesiapan habitat wajib untuk pesanan satwa.");
      error.status = 400;
      throw error;
    }
    if (shippingType === "LIVE_ANIMAL" && lagAccepted !== true) {
      const error = new Error("Persetujuan Live Arrival Guarantee wajib diberikan.");
      error.status = 400;
      throw error;
    }

    const now = new Date();
    const orderItems = [];
    for (const item of items) {
      if (item.type === "REPTILE") {
        const reptile = await transaction.reptile.findUnique({ where: { id: item.id } });
        if (!reptile) {
          const error = new Error("Salah satu reptil yang dipilih tidak ditemukan.");
          error.status = 404;
          throw error;
        }
        if (!reptile.captiveBred) {
          const error = new Error(`${reptile.name} belum memenuhi persyaratan captive-bred.`);
          error.status = 400;
          throw error;
        }
        if (reptile.status === "SOLD") {
          const error = new Error(`${reptile.name} sudah terjual.`);
          error.status = 409;
          throw error;
        }
        const locked = await transaction.reptile.updateMany({
          where: {
            id: item.id,
            OR: [
              { status: "AVAILABLE" },
              { status: "RESERVED", reservationExpiresAt: { lte: now } }
            ]
          },
          data: { status: "RESERVED", reservationExpiresAt: expiresAt }
        });
        if (locked.count !== 1) {
          const error = new Error(`${reptile.name} sedang direservasi pembeli lain.`);
          error.status = 409;
          throw error;
        }
        orderItems.push({
          reptileId: reptile.id,
          name: reptile.name,
          quantity: 1,
          unitPrice: reptile.price
        });
      } else {
        const equipment = await transaction.equipment.findUnique({ where: { id: item.id } });
        if (!equipment) {
          const error = new Error("Salah satu perlengkapan yang dipilih tidak ditemukan.");
          error.status = 404;
          throw error;
        }
        const reserved = await transaction.equipment.updateMany({
          where: { id: item.id, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } }
        });
        if (reserved.count !== 1) {
          const error = new Error(`Stok ${equipment.name} tidak mencukupi.`);
          error.status = 409;
          throw error;
        }
        orderItems.push({
          equipmentId: equipment.id,
          name: equipment.name,
          quantity: item.quantity,
          unitPrice: equipment.price
        });
      }
    }

    const orderNumber = `RPT-${Date.now().toString(36).toUpperCase()}-${Math.random()
      .toString(36)
      .slice(2, 6)
      .toUpperCase()}`;
    const subtotal = orderItems.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0
    );
    if (!Number.isSafeInteger(subtotal) || subtotal > 2_147_483_647) {
      const error = new Error("Total pesanan melebihi batas transaksi yang didukung.");
      error.status = 400;
      throw error;
    }

    return transaction.order.create({
      data: {
        orderNumber,
        userId,
        shippingType,
        shippingAddress: shippingAddress.trim(),
        lagAccepted: shippingType === "LIVE_ANIMAL" && lagAccepted === true,
        careSetupConfirmed: hasReptile && careSetupConfirmed === true,
        subtotal,
        reservationExpiresAt: expiresAt,
        items: { create: orderItems }
      },
      include: { items: true }
    });
  });
}
