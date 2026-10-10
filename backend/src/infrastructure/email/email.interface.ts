export interface SendEmailPayload {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  from?: string;
  replyTo?: string;
}

export interface IEmailProvider {
  sendEmail(payload: SendEmailPayload): Promise<{ messageId: string }>;
  sendVerificationOtpEmail(
    to: string,
    otp: string,
    expiryMinutes?: number
  ): Promise<{ messageId: string }>;
  sendPasswordResetOtpEmail(
    to: string,
    otp: string,
    expiryMinutes?: number
  ): Promise<{ messageId: string }>;
  isAvailable(): boolean;
  isConfigured(): boolean;
  verifyConnection(): Promise<boolean>;
}
