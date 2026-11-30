import { prisma } from "../config/database.js";

export async function expireReservations() {
  const now = new Date();
  await prisma.$transaction(async (transaction) => {
    const orders = await transaction.order.findMany({
      where: {
        status: "PENDING_PAYMENT",
        paymentStatus: "PENDING",
        reservationExpiresAt: { lte: now }
      },
      include: { items: true }
    });

    for (const order of orders) {
      for (const item of order.items) {
        if (item.equipmentId) {
          await transaction.equipment.update({
            where: { id: item.equipmentId },
            data: { stock: { increment: item.quantity } }
          });
        }
      }
      await transaction.order.update({
        where: { id: order.id },
        data: { status: "EXPIRED" }
      });
    }

    await transaction.reptile.updateMany({
      where: {
        status: "RESERVED",
        reservationExpiresAt: { lte: now }
      },
      data: { status: "AVAILABLE", reservationExpiresAt: null }
    });
  });
}
