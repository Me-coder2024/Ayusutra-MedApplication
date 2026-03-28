import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { sendPasswordResetEmail } from "../lib/emailService";

// Simple session management
export const signUp = mutation({
  args: {
    email: v.string(),
    password: v.string(),
    name: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Check if user already exists
    const existingUser = await ctx.db
      .query("users")
      .withIndex("email", (q) => q.eq("email", args.email))
      .first();

    if (existingUser) {
      // Instead of throwing error, return existing user info
      console.log(`User with email ${args.email} already exists, signing them in`);
      
      // Create a new session for existing user
      const sessionId = await ctx.db.insert("sessions", {
        userId: existingUser._id,
        createdAt: Date.now(),
        expiresAt: Date.now() + (30 * 24 * 60 * 60 * 1000), // 30 days
      });

      return { 
        userId: existingUser._id, 
        sessionId, 
        email: existingUser.email,
        name: existingUser.name,
        role: existingUser.role
      };
    }

    // Create new user (in production, hash the password!)
    const userId = await ctx.db.insert("users", {
      email: args.email,
      password: args.password, // NOTE: In production, hash this!
      name: args.name || "",
      role: "user",
    });

    // Create session
    const sessionId = await ctx.db.insert("sessions", {
      userId,
      createdAt: Date.now(),
      expiresAt: Date.now() + (30 * 24 * 60 * 60 * 1000), // 30 days
    });

    return { userId, sessionId, email: args.email };
  },
});

export const signIn = mutation({
  args: {
    email: v.string(),
    password: v.string(),
  },
  handler: async (ctx, args) => {
    // Find user by email
    const user = await ctx.db
      .query("users")
      .withIndex("email", (q) => q.eq("email", args.email))
      .first();

    if (!user) {
      throw new Error("No account found with this email address");
    }

    // Check password (in production, compare hashed passwords!)
    if (user.password !== args.password) {
      throw new Error("Incorrect password");
    }

    // Create session
    const sessionId = await ctx.db.insert("sessions", {
      userId: user._id,
      createdAt: Date.now(),
      expiresAt: Date.now() + (30 * 24 * 60 * 60 * 1000), // 30 days
    });

    return { 
      userId: user._id, 
      sessionId, 
      email: user.email,
      name: user.name,
      role: user.role 
    };
  },
});

export const signInAsGuest = mutation({
  args: {},
  handler: async (ctx) => {
    // Create anonymous user
    const userId = await ctx.db.insert("users", {
      email: `guest-${Date.now()}@temp.com`,
      name: "Guest User",
      role: "user",
      isAnonymous: true,
    });

    // Create session
    const sessionId = await ctx.db.insert("sessions", {
      userId,
      createdAt: Date.now(),
      expiresAt: Date.now() + (24 * 60 * 60 * 1000), // 1 day for guests
    });

    return { userId, sessionId, email: "guest", name: "Guest User" };
  },
});

export const signOut = mutation({
  args: { sessionId: v.id("sessions") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.sessionId);
    return { success: true };
  },
});

export const getCurrentUser = query({
  args: { sessionId: v.optional(v.id("sessions")) },
  handler: async (ctx, args) => {
    if (!args.sessionId) {
      return null;
    }

    // Check if session exists and is valid
    const session = await ctx.db.get(args.sessionId);
    if (!session || session.expiresAt < Date.now()) {
      return null;
    }

    // Get user data
    const user = await ctx.db.get(session.userId);
    if (!user) {
      return null;
    }

    return {
      _id: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
      isAnonymous: user.isAnonymous,
    };
  },
});

// Helper to validate session
export const validateSession = query({
  args: { sessionId: v.id("sessions") },
  handler: async (ctx, args) => {
    const session = await ctx.db.get(args.sessionId);
    
    if (!session) {
      return { valid: false, reason: "Session not found" };
    }

    if (session.expiresAt < Date.now()) {
      return { valid: false, reason: "Session expired" };
    }

    return { valid: true, userId: session.userId };
  },
});

// Password reset functionality
export const requestPasswordReset = mutation({
  args: {
    email: v.string(),
  },
  handler: async (ctx, args) => {
    // Find user by email
    const user = await ctx.db
      .query("users")
      .withIndex("email", (q) => q.eq("email", args.email))
      .first();

    if (!user) {
      throw new Error("No account found with this email address");
    }

    // Generate reset token (in production, use crypto.randomUUID() or similar)
    const resetToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    const resetExpires = Date.now() + (60 * 60 * 1000); // 1 hour from now

    // Store reset token
    await ctx.db.insert("password_resets", {
      userId: user._id,
      email: user.email || args.email,
      token: resetToken,
      expiresAt: resetExpires,
      used: false,
    });

    // Send email with reset link
    try {
      await sendPasswordResetEmail(args.email, resetToken, user.name);
      console.log(`Password reset email sent to ${args.email}`);
    } catch (emailError) {
      console.error('Failed to send reset email:', emailError);
      // Continue anyway - token is stored, user can still reset manually
    }
    
    return { success: true, message: "Password reset instructions have been sent to your email" };
  },
});

export const resetPassword = mutation({
  args: {
    token: v.string(),
    newPassword: v.string(),
  },
  handler: async (ctx, args) => {
    // Find valid reset token
    const resetRequest = await ctx.db
      .query("password_resets")
      .withIndex("by_token", (q) => q.eq("token", args.token))
      .first();

    if (!resetRequest) {
      throw new Error("Invalid or expired reset token");
    }

    if (resetRequest.used) {
      throw new Error("This reset token has already been used");
    }

    if (resetRequest.expiresAt < Date.now()) {
      throw new Error("Reset token has expired. Please request a new one");
    }

    // Update user password
    await ctx.db.patch(resetRequest.userId, {
      password: args.newPassword, // In production, hash this!
    });

    // Mark token as used
    await ctx.db.patch(resetRequest._id, {
      used: true,
    });

    return { success: true, message: "Password has been reset successfully" };
  },
});