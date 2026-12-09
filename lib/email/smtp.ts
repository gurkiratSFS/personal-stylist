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

export async function sendShoppingRecsEmail(input: {
  to: string;
  displayName?: string | null;
  items: Array<{
    title: string;
    priceLabel: string | null;
    url: string;
    reason: string;
  }>;
}) {
  const smtp = getSmtpConfig();
  if (!smtp) {
    console.warn("[email] SMTP is not configured; skipping shopping recs.");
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
  const greeting = input.displayName?.trim() || "there";
  const textItems = input.items
    .map(
      (item, index) =>
        `${index + 1}. ${item.title}${item.priceLabel ? ` — ${item.priceLabel}` : ""}\n${item.reason}\n${item.url}`,
    )
    .join("\n\n");

  const htmlItems = input.items
    .map(
      (item) => `<li style="margin-bottom:12px">
  <strong>${escapeHtml(item.title)}</strong>
  ${item.priceLabel ? ` — ${escapeHtml(item.priceLabel)}` : ""}
  <div style="color:#666;font-size:13px">${escapeHtml(item.reason)}</div>
  <a href="${escapeHtml(item.url)}">View product</a>
  <div style="color:#888;font-size:11px">Affiliate link may apply.</div>
</li>`,
    )
    .join("");

  await transporter.sendMail({
    from: smtp.from,
    to: input.to,
    subject: `Picks for you from ${PRODUCT_NAME}`,
    text: [
      `Hi ${greeting},`,
      "",
      "Here are a few product picks based on your style profile.",
      "",
      textItems,
      "",
      `Open Shopping: ${appUrl}/shopping`,
      "",
      "You opted in to shopping recommendation emails. Manage this in Shopping settings.",
    ].join("\n"),
    html: `<p>Hi ${escapeHtml(greeting)},</p>
<p>Here are a few product picks based on your style profile.</p>
<ul>${htmlItems}</ul>
<p><a href="${escapeHtml(appUrl)}/shopping">Open Shopping</a></p>
<p style="color:#666;font-size:12px">You opted in to shopping recommendation emails.</p>`,
  });

  return { sent: true as const };
}
