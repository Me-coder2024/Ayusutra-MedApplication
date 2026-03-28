import { getAuthUserId } from "@convex-dev/auth/server";
import { mutation, MutationCtx } from "../_generated/server";
import { v } from "convex/values";

export const ensureUser = mutation({
  args: {},
  returns: v.union(v.null(), v.any()),
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return null;
    }

    const existingUser = await ctx.db.get(userId);
    if (existingUser) {
      return existingUser;
    }

    // Create anonymous user if doesn't exist
    const newUser = {
      isAnonymous: true,
      name: "Anonymous User",
    };

    await ctx.db.patch(userId, newUser);
    return await ctx.db.get(userId);
  },
});