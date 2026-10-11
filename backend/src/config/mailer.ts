import nodemailer from 'nodemailer';
import { env } from './env';
import { queueService } from '../shared/services/queue.service';

const cleanUser = env.SMTP_USER?.trim().replace(/^["']|["']$/g, '');
const cleanPass = env.SMTP_PASS?.trim().replace(/\s+/g, '').replace(/^["']|["']$/g, '');

export const mailer = nodemailer.createTransport({
  host: env.SMTP_HOST || 'smtp.gmail.com',
  port: env.SMTP_PORT || 465,
  secure: env.SMTP_SECURE ?? true,
  auth:
    cleanUser && cleanPass
      ? {
          user: cleanUser,
          pass: cleanPass,
        }
      : undefined,
  tls: {
    rejectUnauthorized: false,
  },
});

/**
 * Low-level SMTP email transport execution (called by BullMQ / Queue workers)
 */
export async function deliverEmailDirectly({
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
    if (!cleanUser || !cleanPass) {
      console.log(`\n[SMTP SIMULATION] To: ${to} | Subject: ${subject}`);
      console.log(`[SMTP SIMULATION BODY]: ${text || html}\n`);
      return { messageId: 'simulated-' + Date.now() };
    }

    const info = await mailer.sendMail({
      from: env.SMTP_FROM || `Skyline Student Org <${cleanUser}>`,
      to,
      subject,
      text: text || html.replace(/<[^>]*>?/gm, ''),
      html,
    });
    console.log(`✅ [SMTP Delivered] Email sent to ${to} (MessageId: ${info.messageId})`);
    return info;
  } catch (err: any) {
    console.error(`❌ [SMTP Error] Failed sending email to ${to}:`, err.message);
    if (err.message?.includes('535') || err.message?.includes('BadCredentials')) {
      console.error(
        `⚠️  Google Gmail rejected SMTP login for '${cleanUser}'.\n` +
          `    To fix this in your Google Account:\n` +
          `    1. Go to https://myaccount.google.com/apppasswords\n` +
          `    2. Create a new App Password named "Skyline"\n` +
          `    3. Paste the 16-character code into SMTP_PASS in .env\n`
      );
    }
    throw err;
  }
}

/**
 * Public asynchronous email dispatcher via BullMQ
 */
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
  await queueService.enqueueEmail({ to, subject, html, text });
  return { queued: true };
}
