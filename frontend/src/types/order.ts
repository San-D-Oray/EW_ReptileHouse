export interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface Certificate {
  id: string;
  certificateNumber: string;
  issuedAt: string;
  reptile?: {
    name: string;
    code: string;
    morph: string;
    species: string;
  };
}

export interface Order {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  shippingType: string;
  shippingAddress: string;
  trackingNumber: string | null;
  careSetupConfirmed: boolean;
  subtotal: number;
  reservationExpiresAt: string | null;
  createdAt: string;
  items: OrderItem[];
  certificates?: Certificate[];
}
