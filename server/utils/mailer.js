import nodemailer from 'nodemailer';
import { env, isSmtpConfigured } from '../config/env.js';
import { logger } from './logger.js';

let transporter = null;

const getTransporter = () => {
  if (!isSmtpConfigured()) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      auth: {
        user: env.smtp.user,
        pass: env.smtp.pass,
      },
    });
  }
  return transporter;
};

export const sendEmail = async ({ to, subject, html, text }) => {
  const client = getTransporter();
  if (!client) {
    logger.info(`[MAILER] SMTP not configured — skipped email to ${to} (${subject})`);
    return { skipped: true };
  }
  try {
    const info = await client.sendMail({
      from: env.smtp.from,
      to,
      subject,
      text: text || html?.replace(/<[^>]+>/g, ''),
      html,
    });
    return { sent: true, messageId: info.messageId };
  } catch (err) {
    logger.error(`[MAILER] Failed sending email to ${to}:`, err.message);
    return { sent: false, error: err.message };
  }
};
