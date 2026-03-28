// THIS FILE IS READ ONLY. Do not touch this file unless you are correctly adding a new auth provider in accordance to the vly auth documentation

import { convexAuth } from "@convex-dev/auth/server";
import { Anonymous } from "@convex-dev/auth/providers/Anonymous";
import { emailOtp } from "./auth/emailOtp";


export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [emailOtp, Anonymous],
  session: {
    totalDurationMs: 1000 * 60 * 60 * 24 * 365, // 1 year
    inactiveDurationMs: 1000 * 60 * 60 * 24 * 90, // 90 days of inactivity
  },
});