import nodemailer from 'nodemailer';
import { env } from './env';

export const mailer = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: env.SMTP_SECURE,
  auth:
    env.SMTP_USER && env.SMTP_PASS
      ? {
          user: env.SMTP_USER,
          pass: env.SMTP_PASS,
        }
      : undefined,
  tls: {
    rejectUnauthorized: false,
  },
});

export async function sendEmail({
  to,
  subject,
  html,
  text,
}: {
  to: string;
  subject: string;
  html: string;
  text?: string;
}) {
  try {
    if (!env.SMTP_USER || !env.SMTP_PASS) {
      console.log(`[SMTP DEV SIMULATION] To: ${to} | Subject: ${subject}`);
      console.log(`[SMTP DEV BODY]: ${text || html}`);
      return { messageId: 'simulated-' + Date.now() };
    }

    const info = await mailer.sendMail({
      from: env.SMTP_FROM,
      to,
      subject,
      text: text || html.replace(/<[^>]*>?/gm, ''),
      html,
    });
    console.log(`[SMTP Sent] Message to ${to} id: ${info.messageId}`);
    return info;
  } catch (err: any) {
    console.error(`[SMTP Error] Failed sending email to ${to}:`, err.message);
    // In dev/test don't crash the entire flow if SMTP credentials has app-password issue
    return { error: err.message };
  }
}
