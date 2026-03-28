import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// List all sessions assigned to the currently authenticated therapist (by therapistUserId)
export const listForTherapistSelf = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return [];
    }
    const therapistUserId = identity.subject;
    const sessions = await ctx.db
      .query("sessions")
      .withIndex("by_therapistUserId", (q) => q.eq("therapistUserId", therapistUserId))
      .order("asc")
      .collect();
    return sessions;
  },
});

// Simple assign mutation to create a session for a therapist by their auth user id
export const assignToTherapist = mutation({
  args: {
    therapistUserId: v.string(),
    patientId: v.id("patients"),
    sessionDate: v.string(), // YYYY-MM-DD format
    timeSlot: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Unauthorized");
    }
    await ctx.db.insert("sessions", {
      therapistUserId: args.therapistUserId,
      patientId: args.patientId,
      sessionDate: args.sessionDate,
      timeSlot: args.timeSlot,
      status: "assigned",
    });
  },
});

// Mark session status (assigned -> completed/cancelled)
export const updateStatus = mutation({
  args: {
    sessionId: v.id("sessions"),
    status: v.union(
      v.literal("scheduled"),
      v.literal("completed"),
      v.literal("cancelled"),
      v.literal("assigned")
    ),
  },
  handler: async (ctx, { sessionId, status }) => {
    const sess = await ctx.db.get(sessionId);
    if (!sess) throw new Error("Session not found");
    await ctx.db.patch(sessionId, { status });
  },
});
