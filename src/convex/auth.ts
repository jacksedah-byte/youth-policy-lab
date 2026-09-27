// THIS FILE IS READ ONLY. Do not touch this file unless you are correctly adding a new auth provider in accordance to the vly auth documentation

import { convexAuth } from "@convex-dev/auth/server";
import { emailOtp } from "./auth/emailOtp";

// The sign-in platform is private: email-otp is the ONLY provider, and it
// enforces the hardcoded allowlist (jack.sedah@gmail.com /
// info@jacksedah.online) server-side before any code is sent. The Anonymous
// provider was removed deliberately — anonymous sessions bypassed the email
// gate, which the owner has explicitly disallowed.
export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [emailOtp],
});
