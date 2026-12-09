/**
 * Public engagement: event registration, contact enquiries, partnership
 * enquiries, fellowship applications and newsletter subscription.
 *
 * Public mutations validate input on the server, enforce deadline/capacity
 * rules, and never echo back stored personal data. Administrative reads
 * require a role permission.
 */

import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requirePermission, resolveActor } from "./content";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function requireText(value: string, label: string, min = 2, max = 4000) {
  const trimmed = value.trim();
  if (trimmed.length < min) throw new Error(`${label} is required.`);
  if (trimmed.length > max) throw new Error(`${label} is too long.`);
  return trimmed;
}

function requireEmail(value: string) {
  const email = value.trim().toLowerCase();
  if (!EMAIL_RE.test(email)) throw new Error("Enter a valid email address.");
  if (email.length > 254) throw new Error("That email address is too long.");
  return email;
}

/* ------------------------------------------------------------------ */
/* Event registration                                                  */
/* ------------------------------------------------------------------ */

export const registerForEvent = mutation({
  args: {
    eventId: v.id("events"),
    name: v.string(),
    email: v.string(),
    organisation: v.optional(v.string()),
    position: v.optional(v.string()),
    accessibility: v.optional(v.string()),
    consent: v.boolean(),
  },
  handler: async (ctx, args) => {
    if (!args.consent) throw new Error("Consent is required to process a registration.");
    const event = await ctx.db.get(args.eventId);
    if (!event || !event.published) throw new Error("That event is not open for registration.");
    if (event.status !== "confirmed" || !event.registrationOpen) {
      throw new Error("Registration for this event is not open yet.");
    }
    if (event.endsAt && event.endsAt < Date.now()) throw new Error("This event has ended.");
    if (event.startsAt < Date.now()) throw new Error("This event has already taken place.");

    const name = requireText(args.name, "Name", 2, 120);
    const email = requireEmail(args.email);

    const existing = await ctx.db
      .query("eventRegistrations")
      .withIndex("by_event", (q) => q.eq("eventId", args.eventId))
      .collect();
    if (existing.some((r) => r.email === email && r.status !== "cancelled")) {
      throw new Error("This email address is already registered for the event.");
    }
    const active = existing.filter((r) => r.status === "registered" || r.status === "attended");
    const status = event.capacity && active.length >= event.capacity ? "waitlisted" : "registered";

    await ctx.db.insert("eventRegistrations", {
      eventId: args.eventId,
      name,
      email,
      organisation: args.organisation?.trim() || undefined,
      position: args.position?.trim() || undefined,
      accessibility: args.accessibility?.trim() || undefined,
      consent: true,
      status,
      createdAt: Date.now(),
    });

    return { status };
  },
});

/* ------------------------------------------------------------------ */
/* Contact and partnership enquiries                                   */
/* ------------------------------------------------------------------ */

export const submitEnquiry = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    organisation: v.optional(v.string()),
    category: v.string(),
    subject: v.string(),
    message: v.string(),
    consent: v.boolean(),
  },
  handler: async (ctx, args) => {
    if (!args.consent) throw new Error("Consent is required to process an enquiry.");
    await ctx.db.insert("enquiries", {
      name: requireText(args.name, "Name", 2, 120),
      email: requireEmail(args.email),
      organisation: args.organisation?.trim().slice(0, 160) || undefined,
      category: requireText(args.category, "Enquiry category", 2, 60),
      subject: requireText(args.subject, "Subject", 3, 160),
      message: requireText(args.message, "Message", 20, 4000),
      consent: true,
      status: "new",
      createdAt: Date.now(),
    });
    return { received: true };
  },
});

export const submitPartnershipEnquiry = mutation({
  args: {
    organisation: v.string(),
    contactName: v.string(),
    email: v.string(),
    orgType: v.string(),
    country: v.string(),
    collaboration: v.string(),
    researchArea: v.optional(v.string()),
    description: v.string(),
    attachmentName: v.optional(v.string()),
    attachmentId: v.optional(v.id("_storage")),
    consent: v.boolean(),
  },
  handler: async (ctx, args) => {
    if (!args.consent) throw new Error("Consent is required to process an enquiry.");
    await ctx.db.insert("partnershipEnquiries", {
      organisation: requireText(args.organisation, "Organisation name", 2, 160),
      contactName: requireText(args.contactName, "Contact name", 2, 120),
      email: requireEmail(args.email),
      orgType: requireText(args.orgType, "Organisation type", 2, 80),
      country: requireText(args.country, "Country", 2, 80),
      collaboration: requireText(args.collaboration, "Collaboration type", 2, 80),
      researchArea: args.researchArea?.trim().slice(0, 160) || undefined,
      description: requireText(args.description, "Description", 30, 4000),
      attachmentName: args.attachmentName?.slice(0, 160) || undefined,
      attachmentId: args.attachmentId,
      consent: true,
      status: "new",
      createdAt: Date.now(),
    });
    return { received: true };
  },
});

/* ------------------------------------------------------------------ */
/* Fellowship / internship applications                                */
/* ------------------------------------------------------------------ */

export const submitApplication = mutation({
  args: {
    opportunityId: v.id("opportunities"),
    name: v.string(),
    email: v.string(),
    phone: v.optional(v.string()),
    organisation: v.optional(v.string()),
    coverNote: v.string(),
    cvName: v.optional(v.string()),
    cvStorageId: v.optional(v.id("_storage")),
    links: v.optional(v.string()),
    consent: v.boolean(),
  },
  handler: async (ctx, args) => {
    if (!args.consent) throw new Error("Consent is required to process an application.");
    const opportunity = await ctx.db.get(args.opportunityId);
    if (!opportunity || !opportunity.published) throw new Error("That opportunity is not open.");
    if (opportunity.status !== "open") throw new Error("Applications are closed for this opportunity.");
    if (opportunity.deadline < Date.now()) {
      throw new Error("The application deadline has passed.");
    }

    const email = requireEmail(args.email);
    const existing = await ctx.db
      .query("applications")
      .withIndex("by_opportunity", (q) => q.eq("opportunityId", args.opportunityId))
      .collect();
    if (existing.some((a) => a.email === email)) {
      throw new Error("An application from this email address is already recorded.");
    }

    await ctx.db.insert("applications", {
      opportunityId: args.opportunityId,
      name: requireText(args.name, "Name", 2, 120),
      email,
      phone: args.phone?.trim().slice(0, 40) || undefined,
      organisation: args.organisation?.trim().slice(0, 160) || undefined,
      coverNote: requireText(args.coverNote, "Cover note", 40, 6000),
      cvName: args.cvName?.slice(0, 160) || undefined,
      cvStorageId: args.cvStorageId,
      links: args.links?.trim().slice(0, 400) || undefined,
      consent: true,
      status: "received",
      createdAt: Date.now(),
    });
    return { received: true };
  },
});

/** Upload URL for applicant CVs. Files are private until an administrator
 *  opens them through a served storage URL. */
export const generateApplicantUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});

/* ------------------------------------------------------------------ */
/* Newsletter                                                          */
/* ------------------------------------------------------------------ */

export const subscribe = mutation({
  args: { email: v.string(), name: v.optional(v.string()), source: v.string() },
  handler: async (ctx, args) => {
    const email = requireEmail(args.email);
    const existing = await ctx.db
      .query("subscribers")
      .withIndex("by_email", (q) => q.eq("email", email))
      .unique();
    if (existing) {
      if (!existing.active) {
        await ctx.db.patch(existing._id, { active: true, consent: true });
        return { status: "resubscribed" as const };
      }
      return { status: "already-subscribed" as const };
    }
    await ctx.db.insert("subscribers", {
      email,
      name: args.name?.trim().slice(0, 120) || undefined,
      consent: true,
      source: args.source.slice(0, 60),
      active: true,
      createdAt: Date.now(),
    });
    return { status: "subscribed" as const };
  },
});

export const unsubscribe = mutation({
  args: { email: v.string() },
  handler: async (ctx, { email }) => {
    const target = email.trim().toLowerCase();
    const existing = await ctx.db
      .query("subscribers")
      .withIndex("by_email", (q) => q.eq("email", target))
      .unique();
    if (existing) await ctx.db.patch(existing._id, { active: false });
    return { status: "unsubscribed" as const };
  },
});

/* ------------------------------------------------------------------ */
/* Administrative reads and status changes                             */
/* ------------------------------------------------------------------ */

export const adminRegistrations = query({
  args: {},
  handler: async (ctx) => {
    await requirePermission(ctx, "events.manage");
    const rows = await ctx.db.query("eventRegistrations").withIndex("by_created").order("desc").collect();
    const events = await ctx.db.query("events").collect();
    const byId = new Map(events.map((e) => [e._id as string, e.title]));
    return rows.map((r) => ({ ...r, eventTitle: byId.get(r.eventId) ?? "Unknown event" }));
  },
});

export const adminApplications = query({
  args: {},
  handler: async (ctx) => {
    await requirePermission(ctx, "applications.manage");
    const rows = await ctx.db.query("applications").withIndex("by_created").order("desc").collect();
    const opps = await ctx.db.query("opportunities").collect();
    const byId = new Map(opps.map((o) => [o._id as string, o.title]));
    return rows.map((r) => ({ ...r, opportunityTitle: byId.get(r.opportunityId) ?? "Unknown" }));
  },
});

export const adminEnquiries = query({
  args: {},
  handler: async (ctx) => {
    await requirePermission(ctx, "enquiries.manage");
    return await ctx.db.query("enquiries").withIndex("by_created").order("desc").collect();
  },
});

export const adminPartnershipEnquiries = query({
  args: {},
  handler: async (ctx) => {
    await requirePermission(ctx, "enquiries.manage");
    return await ctx.db
      .query("partnershipEnquiries")
      .withIndex("by_created")
      .order("desc")
      .collect();
  },
});

export const adminSubscribers = query({
  args: {},
  handler: async (ctx) => {
    await requirePermission(ctx, "subscribers.view");
    return await ctx.db.query("subscribers").withIndex("by_email").order("desc").collect();
  },
});

export const setRegistrationStatus = mutation({
  args: { id: v.id("eventRegistrations"), status: v.string() },
  handler: async (ctx, { id, status }) => {
    const actor = await requirePermission(ctx, "events.manage");
    await ctx.db.patch(id, { status });
    await ctx.db.insert("auditLog", {
      actorEmail: actor.email,
      actorRole: actor.role,
      action: "registration.status",
      entity: "eventRegistration",
      entityId: id,
      detail: status,
      at: Date.now(),
    });
  },
});

export const setApplicationStatus = mutation({
  args: { id: v.id("applications"), status: v.string(), reviewerNotes: v.optional(v.string()) },
  handler: async (ctx, { id, status, reviewerNotes }) => {
    const actor = await requirePermission(ctx, "applications.manage");
    await ctx.db.patch(id, {
      status,
      reviewerNotes: reviewerNotes?.trim() || undefined,
    });
    await ctx.db.insert("auditLog", {
      actorEmail: actor.email,
      actorRole: actor.role,
      action: "application.status",
      entity: "application",
      entityId: id,
      detail: status,
      at: Date.now(),
    });
  },
});

export const setEnquiryStatus = mutation({
  args: { id: v.id("enquiries"), status: v.string() },
  handler: async (ctx, { id, status }) => {
    const actor = await requirePermission(ctx, "enquiries.manage");
    await ctx.db.patch(id, { status });
    await ctx.db.insert("auditLog", {
      actorEmail: actor.email,
      actorRole: actor.role,
      action: "enquiry.status",
      entity: "enquiry",
      entityId: id,
      detail: status,
      at: Date.now(),
    });
  },
});

export const setPartnershipEnquiryStatus = mutation({
  args: {
    id: v.id("partnershipEnquiries"),
    status: v.string(),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, { id, status, notes }) => {
    const actor = await requirePermission(ctx, "enquiries.manage");
    await ctx.db.patch(id, { status, notes: notes?.trim() || undefined });
    // Accepting an enquiry still does not publish the organisation as a
    // partner; that is a separate, deliberate action in the partner register.
    await ctx.db.insert("auditLog", {
      actorEmail: actor.email,
      actorRole: actor.role,
      action: "partnership.status",
      entity: "partnershipEnquiry",
      entityId: id,
      detail: status,
      at: Date.now(),
    });
  },
});

export const deactivateSubscriber = mutation({
  args: { id: v.id("subscribers") },
  handler: async (ctx, { id }) => {
    const actor = await requirePermission(ctx, "subscribers.view");
    await ctx.db.patch(id, { active: false });
    await ctx.db.insert("auditLog", {
      actorEmail: actor.email,
      actorRole: actor.role,
      action: "subscriber.deactivate",
      entity: "subscriber",
      entityId: id,
      at: Date.now(),
    });
  },
});

/** Contact details shown on the public contact page, editable in the studio
 *  through the cmsContent keys contact.email / contact.phone / contact.address. */
export const contactChannels = query({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db.query("cmsContent").collect();
    const map: Record<string, string> = {};
    for (const row of rows) map[row.key] = row.value;
    const actor = await resolveActor(ctx);
    return {
      email: map["contact.email"] ?? "",
      phone: map["contact.phone"] ?? "",
      address: map["contact.address"] ?? "",
      signedIn: actor !== null,
    };
  },
});
