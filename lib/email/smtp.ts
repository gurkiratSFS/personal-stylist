import nodemailer from "nodemailer";

import { PRODUCT_NAME } from "@/lib/brand";
import { getAppUrl, getSmtpConfig } from "@/lib/env";

export function isSmtpConfigured(
  source: Record<string, string | undefined> = process.env,
) {
  return Boolean(getSmtpConfig(source));
}

export async function sendReminderEmail(input: {
  to: string;
  title: string;
  scheduledAtIso: string;
  reminderType: string;
}) {
  const smtp = getSmtpConfig();
  if (!smtp) {
    console.warn("[email] SMTP is not configured; skipping reminder email.");
    return { sent: false as const, reason: "smtp_unconfigured" as const };
  }

  const transporter = nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.port === 465,
    auth: {
      user: smtp.user,
      pass: smtp.pass,
    },
  });

  const appUrl = getAppUrl();
  const when = new Date(input.scheduledAtIso).toUTCString();

  await transporter.sendMail({
    from: smtp.from,
    to: input.to,
    subject: `Reminder: ${input.title}`,
    text: [
      `Your ${input.reminderType} reminder is due.`,
      "",
      input.title,
      `Scheduled (UTC): ${when}`,
      "",
      `Open Habits: ${appUrl}/habits`,
      "",
      `This is practice guidance from ${PRODUCT_NAME} — not medical advice.`,
    ].join("\n"),
    html: `<p>Your <strong>${escapeHtml(input.reminderType)}</strong> reminder is due.</p>
<p><strong>${escapeHtml(input.title)}</strong></p>
<p>Scheduled (UTC): ${escapeHtml(when)}</p>
<p><a href="${escapeHtml(appUrl)}/habits">Open Habits</a></p>
<p style="color:#666;font-size:12px">Practice guidance only — not medical advice.</p>`,
  });

  return { sent: true as const };
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
