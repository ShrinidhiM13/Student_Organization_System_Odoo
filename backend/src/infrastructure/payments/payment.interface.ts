export interface CreateOrderParams {
  amountInSmallestUnit: number;
  currency: string;
  receipt: string;
  notes?: Record<string, string>;
}

export interface PaymentOrderResult {
  orderId: string;
  amount: number;
  currency: string;
  status: string;
}

export interface IPaymentGateway {
  createOrder(params: CreateOrderParams): Promise<PaymentOrderResult>;
  verifyPaymentSignature(params: {
    orderId: string;
    paymentId: string;
    signature: string;
  }): boolean;
  verifyWebhookSignature(rawBody: string | Buffer, signature: string): boolean;
  isAvailable(): boolean;
}
