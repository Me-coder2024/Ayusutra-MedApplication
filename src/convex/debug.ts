import { query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const checkAuth = query({
  args: {},
  handler: async (ctx) => {
    try {
      const userId = await getAuthUserId(ctx);
      const user = userId ? await ctx.db.get(userId) : null;
      
      return {
        isAuthenticated: !!userId,
        userId: userId,
        userName: user?.name,
        userEmail: user?.email,
        timestamp: Date.now()
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      return {
        isAuthenticated: false,
        error: message,
        timestamp: Date.now()
      };
    }
  },
});
