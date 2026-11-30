import { prisma } from "../config/database.js";
import { reserveItemsForOrder } from "../services/stockLockService.js";

export async function createOrder(request, response, next) {
  const { items, shippingAddress, shippingType, lagAccepted, careSetupConfirmed } =
    request.body ?? {};
  if (
    !Array.isArray(items) ||
    typeof shippingAddress !== "string" ||
    shippingAddress.trim().length < 10 ||
    !["LIVE_ANIMAL", "STANDARD", "PICKUP"].includes(shippingType)
  ) {
    return response.status(400).json({
      message: "Item pesanan, metode penerimaan, dan alamat lengkap wajib diisi."
    });
  }

  try {
    const order = await reserveItemsForOrder({
      userId: request.user.sub,
      items,
      shippingAddress,
      shippingType,
      lagAccepted,
      careSetupConfirmed
    });
    return response.status(201).json({
      message: "Reservasi dibuat. Silakan lanjutkan pembayaran sesuai instruksi admin.",
      data: order
    });
  } catch (error) {
    return next(error);
  }
}

export async function listMyOrders(request, response, next) {
  try {
    const orders = await prisma.order.findMany({
      where: { userId: request.user.sub },
      include: { items: true, certificates: { include: { reptile: true } } },
      orderBy: { createdAt: "desc" }
    });
    return response.json({ data: orders });
  } catch (error) {
    return next(error);
  }
}

export async function listAllOrders(_request, response, next) {
  try {
    const orders = await prisma.order.findMany({
      include: {
        items: true,
        certificates: { select: { id: true, certificateNumber: true, issuedAt: true } },
        user: { select: { name: true, email: true } }
      },
      orderBy: { createdAt: "desc" }
    });
    return response.json({ data: orders });
  } catch (error) {
    return next(error);
  }
}

export async function updateOrderStatus(request, response, next) {
  const { status, paymentStatus, trackingNumber } = request.body ?? {};
  const allowedStatuses = ["PENDING_PAYMENT", "PROCESSING", "SHIPPED", "COMPLETED", "CANCELLED"];
  const allowedPayments = ["PENDING", "PAID", "FAILED"];
  if (
    (status !== undefined && !allowedStatuses.includes(status)) ||
    (paymentStatus !== undefined && !allowedPayments.includes(paymentStatus)) ||
    (trackingNumber !== undefined &&
      (typeof trackingNumber !== "string" || trackingNumber.trim().length > 80))
  ) {
    return response.status(400).json({ message: "Status pesanan atau pembayaran tidak valid." });
  }

  try {
    const result = await prisma.$transaction(async (transaction) => {
      const order = await transaction.order.findUnique({
        where: { id: request.params.id },
        include: { items: true }
      });
      if (!order) {
        const error = new Error("Pesanan tidak ditemukan.");
        error.status = 404;
        throw error;
      }

      const nextPayment = paymentStatus ?? order.paymentStatus;
      const nextStatus =
        status ?? (paymentStatus === "FAILED" ? "CANCELLED" : order.status);
      const nextTrackingNumber =
        trackingNumber === undefined
          ? order.trackingNumber
          : trackingNumber.trim() || null;
      if (
        (order.paymentStatus === "PAID" && nextPayment !== "PAID") ||
        (["CANCELLED", "EXPIRED"].includes(order.status) && nextPayment === "PAID") ||
        (["CANCELLED", "EXPIRED"].includes(nextStatus) && nextPayment === "PAID") ||
        (["CANCELLED", "EXPIRED"].includes(order.status) && nextStatus !== order.status) ||
        (["PROCESSING", "SHIPPED", "COMPLETED"].includes(nextStatus) && nextPayment !== "PAID") ||
        (nextPayment === "PAID" && nextStatus === "PENDING_PAYMENT") ||
        (nextStatus === "SHIPPED" &&
          order.shippingType !== "PICKUP" &&
          !nextTrackingNumber)
      ) {
        const error = new Error("Status pesanan yang telah dibayar/dibatalkan tidak dapat diubah seperti itu.");
        error.status = 409;
        throw error;
      }
      if (nextPayment === "PAID" && order.paymentStatus !== "PAID") {
        if (!order.reservationExpiresAt || order.reservationExpiresAt <= new Date()) {
          const error = new Error("Masa reservasi pesanan telah berakhir.");
          error.status = 409;
          throw error;
        }
        for (const item of order.items) {
          if (!item.reptileId) continue;
          const reptile = await transaction.reptile.findUnique({
            where: { id: item.reptileId }
          });
          if (
            !reptile ||
            reptile.status !== "RESERVED" ||
            !reptile.reservationExpiresAt ||
            reptile.reservationExpiresAt <= new Date() ||
            reptile.reservationExpiresAt.getTime() !== order.reservationExpiresAt.getTime()
          ) {
            const error = new Error("Masa reservasi berakhir; pesanan tidak dapat ditandai lunas.");
            error.status = 409;
            throw error;
          }
        }
      }
      const updated = await transaction.order.update({
        where: { id: order.id },
        data: {
          status: nextStatus,
          paymentStatus: nextPayment,
          ...(trackingNumber !== undefined ? { trackingNumber: nextTrackingNumber } : {})
        }
      });

      for (const item of order.items) {
        if (item.reptileId && nextPayment === "PAID") {
          await transaction.reptile.update({
            where: { id: item.reptileId },
            data: { status: "SOLD", reservationExpiresAt: null }
          });
          await transaction.certificate.upsert({
            where: { reptileId: item.reptileId },
            update: {},
            create: {
              certificateNumber: `CERT-${order.orderNumber}-${item.reptileId.toUpperCase()}`,
              reptileId: item.reptileId,
              orderId: order.id
            }
          });
        } else if (
          item.reptileId &&
          nextStatus === "CANCELLED" &&
          order.status !== "CANCELLED"
        ) {
          await transaction.reptile.updateMany({
            where: {
              id: item.reptileId,
              status: "RESERVED",
              reservationExpiresAt: order.reservationExpiresAt
            },
            data: { status: "AVAILABLE", reservationExpiresAt: null }
          });
        } else if (
          item.equipmentId &&
          nextStatus === "CANCELLED" &&
          order.status !== "CANCELLED"
        ) {
          await transaction.equipment.update({
            where: { id: item.equipmentId },
            data: { stock: { increment: item.quantity } }
          });
        }
      }
      return updated;
    });

    return response.json({ data: result });
  } catch (error) {
    return next(error);
  }
}
