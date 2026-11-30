import { apiRequest } from "./apiClient";
import type { Order } from "@/types/order";

interface OrderResult {
  data: Order;
  message?: string;
}

interface OrdersResult {
  data: Order[];
}

export function createOrder(
  token: string,
  values: {
    items: { type: "REPTILE" | "EQUIPMENT"; id: string; quantity: number }[];
    shippingAddress: string;
    shippingType: "LIVE_ANIMAL" | "STANDARD" | "PICKUP";
    lagAccepted: boolean;
    careSetupConfirmed: boolean;
  }
) {
  return apiRequest<OrderResult>(
    "/orders",
    { method: "POST", body: JSON.stringify(values) },
    token
  );
}

export function getMyOrders(token: string) {
  return apiRequest<OrdersResult>("/orders/mine", {}, token).then((result) => result.data);
}

export function getAdminOrders(token: string) {
  return apiRequest<OrdersResult>("/orders", {}, token).then((result) => result.data);
}

export function updateOrder(
  token: string,
  id: string,
  values: { status?: string; paymentStatus?: string; trackingNumber?: string }
) {
  return apiRequest<OrderResult>(
    `/orders/${encodeURIComponent(id)}`,
    { method: "PATCH", body: JSON.stringify(values) },
    token
  );
}
