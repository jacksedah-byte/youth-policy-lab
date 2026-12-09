"use node";

import { v } from "convex/values";
import { action } from "./_generated/server";
import { internal } from "./_generated/api";
import { createVlyIntegrations } from "@vly-ai/integrations";

/**
 * Sends the registration acknowledgement.
 *
 * Delivery runs server-side only: the integration key never reaches the
 * browser. If the key is not configured the attempt is recorded as "skipped"
 * so the operations team can see that the message did not go out.
 */
export const sendRegistrationEmail = action({
  args: { reference: v.string() },
  handler: async (ctx, { reference }) => {
    const found = await ctx.runQuery(internal.dialogues.registrationForEmail, { reference });
    if (!found) return { sent: false, reason: "not_found" as const };
    const { registration, edition } = found;

    const subject =
      registration.status === "waitlisted"
        ? `Kenya Policy Dialogues — waitlist confirmation (${registration.reference})`
        : `Kenya Policy Dialogues — registration received (${registration.reference})`;

    const day = edition?.dateLabel ?? "To be confirmed";
    const venue = edition?.venue ?? "Venue to be confirmed";
    const lines = [
      `Dear ${registration.name},`,
      "",
      registration.status === "waitlisted"
        ? "Thank you for registering interest in Kenya Policy Dialogues. The convening has reached its current capacity, so your registration is on the waitlist. We will contact you if a place becomes available."
        : "Thank you for registering interest in Kenya Policy Dialogues. Your registration has been received and is being reviewed by the secretariat.",
      "",
      `Registration reference: ${registration.reference}`,
      `Event: ${edition?.title ?? "Kenya Policy Dialogues 2027"}`,
      `Date: ${day}`,
      `Venue: ${venue}`,
      "",
      "Keep your reference. You can use it to check your registration status on the event website.",
      "",
      "Further attendance information will follow once arrangements are confirmed.",
      "",
      "Kenya Policy & Governance Lab",
      "Conversations That Shape Policy. Ideas That Influence Change.",
    ];

    const html = `<div style="font-family:'Open Sans',Arial,sans-serif;color:#172C42;max-width:560px;margin:0 auto">
      <div style="background:#172C42;color:#fff;padding:24px 28px">
        <p style="margin:0;font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#9fb3c8">Kenya Policy Dialogues</p>
        <h1 style="margin:8px 0 0;font-family:Montserrat,Arial,sans-serif;font-size:22px;line-height:1.25">${edition?.title ?? "Kenya Policy Dialogues 2027"}</h1>
      </div>
      <div style="border:1px solid #e6e0d6;border-top:none;padding:28px;background:#fff">
        <p style="margin:0 0 14px">Dear ${registration.name},</p>
        <p style="margin:0 0 14px;line-height:1.6">${
          registration.status === "waitlisted"
            ? "Thank you for registering interest. The convening has reached its current capacity, so your registration is on the waitlist. We will contact you if a place becomes available."
            : "Thank you for registering interest in Kenya Policy Dialogues. Your registration has been received and is being reviewed by the secretariat."
        }</p>
        <table style="border-collapse:collapse;margin:18px 0;width:100%;font-size:14px">
          <tr><td style="padding:6px 0;color:#5b6b7c">Reference</td><td style="padding:6px 0;font-weight:600">${registration.reference}</td></tr>
          <tr><td style="padding:6px 0;color:#5b6b7c">Date</td><td style="padding:6px 0">${day}</td></tr>
          <tr><td style="padding:6px 0;color:#5b6b7c">Venue</td><td style="padding:6px 0">${venue}</td></tr>
        </table>
        <p style="margin:0 0 14px;line-height:1.6">Further attendance information will follow once arrangements are confirmed.</p>
        <p style="margin:0;color:#5b6b7c;font-size:13px">Kenya Policy &amp; Governance Lab<br/>Conversations That Shape Policy. Ideas That Influence Change.</p>
      </div>
    </div>`;

    const key = process.env.VLY_INTEGRATION_KEY;
    if (!key) {
      await ctx.runMutation(internal.dialogues.recordNotification, {
        editionId: registration.editionId,
        kind: "registration.received",
        recipient: registration.email,
        subject,
        status: "skipped",
        detail: "Email integration key is not configured.",
        registrationId: registration._id,
      });
      return { sent: false, reason: "not_configured" as const };
    }

    try {
      const vly = createVlyIntegrations({ deploymentToken: key });
      const result = await vly.email.send({
        to: registration.email,
        subject,
        html,
        text: lines.join("\n"),
      });
      const sent = (result as { success?: boolean }).success !== false;
      await ctx.runMutation(internal.dialogues.recordNotification, {
        editionId: registration.editionId,
        kind: "registration.received",
        recipient: registration.email,
        subject,
        status: sent ? "sent" : "failed",
        detail: sent ? undefined : String((result as { error?: string }).error ?? "Delivery failed"),
        registrationId: registration._id,
      });
      return { sent, reason: sent ? undefined : ("delivery_failed" as const) };
    } catch (error) {
      await ctx.runMutation(internal.dialogues.recordNotification, {
        editionId: registration.editionId,
        kind: "registration.received",
        recipient: registration.email,
        subject,
        status: "failed",
        detail: error instanceof Error ? error.message : "Unknown delivery error",
        registrationId: registration._id,
      });
      return { sent: false, reason: "delivery_failed" as const };
    }
  },
});
